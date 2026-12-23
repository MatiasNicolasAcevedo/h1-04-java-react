package io.justina.server.appointments;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.Patient;
import io.justina.server.entities.User;
import io.justina.server.enumerations.AvailableHours;
import io.justina.server.enumerations.Day;
import io.justina.server.enumerations.TypeOfAppointment;
import io.justina.server.repositories.AppointmentRepository;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;

import static io.justina.server.enumerations.AvailableHours.NINE_AM;
import static io.justina.server.enumerations.AvailableHours.TEN_AM;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Which appointments take an hour, when booking a new one and when moving another. */
@IntegrationTest
@Transactional
class AppointmentHoursIT {

    private static final String DOCTOR_BUSY = "The doctor is not available at the selected time.";
    private static final String DOCTOR_OFF = "The doctor does not work at the selected day and hour.";
    private static final String PATIENT_BUSY = "The patient already has an appointment at the selected time.";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    private Doctor doctor;
    private Doctor otherDoctor;
    private Patient patient;
    private Patient otherPatient;

    @BeforeEach
    void loadPeople() {
        doctor = doctorRepository.findByUser(user("doctor1@doctor.com"));
        otherDoctor = doctorRepository.findByUser(user("doctor2@doctor.com"));
        patient = patientRepository.findByUser(user("juan@patient.com"));
        otherPatient = patientRepository.findByUser(user("maria@patient.com"));
    }

    @Test
    void create_returns409_whenTheDoctorIsBusy() throws Exception {
        book(doctor, otherPatient, NINE_AM);

        create(doctor, patient, NINE_AM)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(DOCTOR_BUSY));
    }

    @Test
    void create_returns409_whenThePatientIsBusy() throws Exception {
        book(otherDoctor, patient, NINE_AM);

        create(doctor, patient, NINE_AM)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(PATIENT_BUSY));
    }

    @Test
    void create_returns201_whenTheAppointmentAtThatHourWasCancelled() throws Exception {
        Appointment cancelled = book(doctor, patient, NINE_AM);
        call(HttpMethod.DELETE, "/deactivateAppointment/" + cancelled.getId(), "").andExpect(status().isOk());

        create(doctor, patient, NINE_AM).andExpect(status().isCreated());
    }

    @Test
    void update_returns409AndKeepsTheHour_whenTheDoctorIsBusy() throws Exception {
        book(doctor, otherPatient, NINE_AM);
        Appointment moved = book(doctor, patient, TEN_AM);

        update(moved, doctor, patient, NINE_AM)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(DOCTOR_BUSY));
        assertThat(moved.getAppointmentHour()).isEqualTo(TEN_AM);
    }

    @Test
    void update_returns409_whenThePatientIsBusy() throws Exception {
        book(otherDoctor, patient, NINE_AM);
        Appointment moved = book(doctor, patient, TEN_AM);

        update(moved, doctor, patient, NINE_AM)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(PATIENT_BUSY));
    }

    @Test
    void update_returns200_whenTheAppointmentAtThatHourWasCancelled() throws Exception {
        book(doctor, patient, NINE_AM).setIsActive(false);
        Appointment moved = book(doctor, patient, TEN_AM);

        update(moved, doctor, patient, NINE_AM)

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.appointmentHour").value("NINE_AM"));
    }

    @Test
    void update_returns200_whenTheAppointmentKeepsItsOwnHour() throws Exception {
        Appointment appointment = book(doctor, patient, NINE_AM);

        update(appointment, doctor, patient, NINE_AM)

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.typeOfAppointment").value("FOLLOW_UP"));
    }

    @Test
    void update_returns200_whenTheAppointmentIsCancelled_becauseItTakesNoHour() throws Exception {
        book(doctor, otherPatient, NINE_AM);
        Appointment cancelled = book(doctor, patient, NINE_AM);
        cancelled.setIsActive(false);

        update(cancelled, doctor, patient, NINE_AM)

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isActive").value(false));
    }

    @Test
    void create_returns409AndSavesNothing_onADayTheDoctorDoesNotWork() throws Exception {
        long appointmentsBefore = appointmentRepository.count();

        call(HttpMethod.POST, "/createAppointment", body(doctor, patient, Day.TUESDAY, NINE_AM))

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(DOCTOR_OFF));
        assertThat(appointmentRepository.count()).isEqualTo(appointmentsBefore);
    }

    @Test
    void create_returns409_atAnHourTheDoctorDoesNotWork() throws Exception {
        doctor.setSchedule(EnumSet.of(TEN_AM));

        create(doctor, patient, NINE_AM)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(DOCTOR_OFF));
        create(doctor, patient, TEN_AM).andExpect(status().isCreated());
    }

    @Test
    void update_returns409AndKeepsTheDay_whenTheDoctorDoesNotWorkOnTheNewOne() throws Exception {
        Appointment moved = book(doctor, patient, TEN_AM);

        call(HttpMethod.PUT, "/updateAppointment/" + moved.getId(), body(doctor, patient, Day.TUESDAY, TEN_AM))

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(DOCTOR_OFF));
        assertThat(moved.getAppointmentDay()).isEqualTo(Day.MONDAY);
    }

    @Test
    void update_returns409_atAnHourTheDoctorDoesNotWork() throws Exception {
        doctor.setSchedule(EnumSet.of(TEN_AM));
        Appointment moved = book(doctor, patient, TEN_AM);

        update(moved, doctor, patient, NINE_AM)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(DOCTOR_OFF));
    }

    @Test
    void update_returns409_whenTheNewDoctorDoesNotWorkThatDay() throws Exception {
        otherDoctor.setWorkdays(EnumSet.of(Day.TUESDAY));
        Appointment moved = book(doctor, patient, TEN_AM);

        update(moved, otherDoctor, patient, TEN_AM)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(DOCTOR_OFF));
    }

    /** Otherwise nobody could correct the rest of an appointment booked before the doctor changed their days. */
    @Test
    void update_returns200_whenItStaysWhereItWasAndTheDoctorNoLongerWorksThatDay() throws Exception {
        Appointment booked = book(doctor, patient, TEN_AM);
        doctor.setWorkdays(EnumSet.of(Day.TUESDAY));

        update(booked, doctor, patient, TEN_AM)

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.typeOfAppointment").value("FOLLOW_UP"));
    }

    private Appointment book(Doctor doctor, Patient patient, AvailableHours hour) {
        return appointmentRepository.save(Appointment.builder()
                .doctor(doctor).patient(patient).appointmentDay(Day.MONDAY).appointmentHour(hour)
                .typeOfAppointment(TypeOfAppointment.OFFICE_VISIT).isActive(true).build());
    }

    private ResultActions create(Doctor doctor, Patient patient, AvailableHours hour) throws Exception {
        return call(HttpMethod.POST, "/createAppointment", body(doctor, patient, hour));
    }

    private ResultActions update(Appointment appointment, Doctor doctor, Patient patient, AvailableHours hour) throws Exception {
        return call(HttpMethod.PUT, "/updateAppointment/" + appointment.getId(), body(doctor, patient, hour));
    }

    private static String body(Doctor doctor, Patient patient, AvailableHours hour) {
        return body(doctor, patient, Day.MONDAY, hour);
    }

    private static String body(Doctor doctor, Patient patient, Day day, AvailableHours hour) {
        return """
                {"doctorId": %d, "patientId": %d, "appointmentDay": "%s", "appointmentHour": "%s", "typeOfAppointment": "FOLLOW_UP"}
                """.formatted(doctor.getId(), patient.getId(), day.name(), hour.name());
    }

    private ResultActions call(HttpMethod method, String path, String body) throws Exception {
        return mockMvc.perform(request(method, "/v1/api/appointments" + path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(user("admin1@admin.com")))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }
}
