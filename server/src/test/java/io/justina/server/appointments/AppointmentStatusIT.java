package io.justina.server.appointments;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.Patient;
import io.justina.server.entities.User;
import io.justina.server.enumerations.AppointmentStatus;
import io.justina.server.enumerations.AvailableHours;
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

import java.time.Clock;
import java.time.LocalDate;

import static io.justina.server.enumerations.AppointmentStatus.ATTENDED;
import static io.justina.server.enumerations.AppointmentStatus.CANCELLED;
import static io.justina.server.enumerations.AppointmentStatus.SCHEDULED;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** What each status of an appointment allows. Who may ask for it: AuthorizationMatrixIT. */
@IntegrationTest
@Transactional
class AppointmentStatusIT {

    private static final String DOCTOR = "doctor1@doctor.com";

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

    @Autowired
    private Clock clock;

    private LocalDate today;
    private Doctor doctor;
    private Patient patient;

    @BeforeEach
    void loadPeople() {
        appointmentRepository.deleteAllInBatch(); // Those of the seed take hours too
        today = LocalDate.now(clock);
        doctor = doctorRepository.findByUser(user(DOCTOR));
        patient = patientRepository.findByUser(user("juan@patient.com"));
    }

    @Test
    void attend_marksAnAppointmentOfTodayOrEarlier_andCanBeRepeated() throws Exception {
        for (LocalDate date : new LocalDate[]{today, today.minusDays(3)}) {
            Appointment appointment = book(date, SCHEDULED);

            attend(appointment).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ATTENDED"));
            attend(appointment).andExpect(status().isOk());

            assertThat(appointment.getStatus()).isEqualTo(ATTENDED);
        }
    }

    @Test
    void attend_returns409_beforeTheDateOfTheAppointment() throws Exception {
        Appointment appointment = book(today.plusDays(1), SCHEDULED);

        attend(appointment)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("An appointment cannot be attended before its date."));
        assertThat(appointment.getStatus()).isEqualTo(SCHEDULED);
    }

    @Test
    void attend_returns409_whenTheAppointmentWasCancelled() throws Exception {
        Appointment appointment = book(today, CANCELLED);

        attend(appointment)

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("A cancelled appointment cannot be attended."));
        assertThat(appointment.getStatus()).isEqualTo(CANCELLED);
    }

    @Test
    void attend_returns404_whenTheAppointmentDoesNotExist() throws Exception {
        call("admin1@admin.com", HttpMethod.PUT, "/attendAppointment/999999", "").andExpect(status().isNotFound());
    }

    @Test
    void cancel_returns409_whenTheAppointmentWasAttended() throws Exception {
        Appointment appointment = book(today, ATTENDED);

        call(DOCTOR, HttpMethod.DELETE, "/deactivateAppointment/" + appointment.getId(), "")

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("An attended appointment cannot be cancelled."));
        assertThat(appointment.getStatus()).isEqualTo(ATTENDED);
    }

    @Test
    void update_ofAnAttendedAppointment_correctsItsDetailsButDoesNotMoveIt() throws Exception {
        Appointment appointment = book(today, ATTENDED);

        update(appointment, today).andExpect(status().isOk()).andExpect(jsonPath("$.typeOfAppointment").value("FOLLOW_UP"));
        update(appointment, today.plusWeeks(1))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("An attended appointment cannot be moved."));

        assertThat(appointment.getAppointmentDate()).isEqualTo(today);
    }

    private Appointment book(LocalDate date, AppointmentStatus status) {
        return appointmentRepository.save(Appointment.builder()
                .doctor(doctor).patient(patient).appointmentDate(date).appointmentHour(AvailableHours.NINE_AM)
                .typeOfAppointment(TypeOfAppointment.OFFICE_VISIT).status(status).build());
    }

    private ResultActions attend(Appointment appointment) throws Exception {
        return call(DOCTOR, HttpMethod.PUT, "/attendAppointment/" + appointment.getId(), "");
    }

    private ResultActions update(Appointment appointment, LocalDate date) throws Exception {
        return call(DOCTOR, HttpMethod.PUT, "/updateAppointment/" + appointment.getId(), """
                {"doctorId": %d, "patientId": %d, "appointmentDate": "%s", "appointmentHour": "NINE_AM", "typeOfAppointment": "FOLLOW_UP"}
                """.formatted(doctor.getId(), patient.getId(), date));
    }

    private ResultActions call(String email, HttpMethod method, String path, String body) throws Exception {
        return mockMvc.perform(request(method, "/v1/api/appointments" + path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(user(email)))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }
}
