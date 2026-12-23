package io.justina.server.data;

import io.justina.server.IntegrationTest;
import io.justina.server.entities.Appointment;
import io.justina.server.enumerations.AppointmentStatus;
import io.justina.server.enumerations.Day;
import io.justina.server.repositories.AppointmentRepository;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.function.Function;

import static io.justina.server.enumerations.AppointmentStatus.ATTENDED;
import static io.justina.server.enumerations.AppointmentStatus.SCHEDULED;
import static org.assertj.core.api.Assertions.assertThat;

/** The example appointments follow the same rules as those booked in the app, whatever day the server starts. */
@IntegrationTest
@Transactional
class DataLoaderAppointmentIT {

    @Autowired
    private DataLoaderAppointment loader;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private UserRepository userRepository;

    @ParameterizedTest
    @ValueSource(strings = {"2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"})
    void everyAppointment_isPossible_andEverybodyHasPreviousOrNextOnes(LocalDate today) {
        List<Appointment> appointments = loadOn(today);

        assertThat(appointments).allSatisfy(appointment -> {
            assertThat(appointment.getDoctor().getWorkdays())
                    .contains(Day.valueOf(appointment.getAppointmentDate().getDayOfWeek().name()));
            assertThat(appointment.getDoctor().getSchedule()).contains(appointment.getAppointmentHour());
            if (appointment.getStatus() == ATTENDED) {
                assertThat(appointment.getAppointmentDate()).isBefore(today);
            }
        });
        assertNobodyIsTwiceAtOnce(appointments, appointment -> "doctor " + appointment.getDoctor().getId());
        assertNobodyIsTwiceAtOnce(appointments, appointment -> "patient " + appointment.getPatient().getId());

        List<Appointment> next = appointments.stream()
                .filter(appointment -> isScheduledFrom(today, appointment)).toList();
        assertThat(next).extracting(appointment -> appointment.getDoctor().getId()).containsAll(
                doctorRepository.findAll().stream().map(doctor -> doctor.getId()).toList());
        assertThat(next).extracting(appointment -> appointment.getPatient().getId()).containsAll(
                patientRepository.findAll().stream().map(patient -> patient.getId()).toList());
        assertThat(appointments).extracting(Appointment::getStatus).contains(ATTENDED);
        assertThat(appointments).anyMatch(appointment -> // Shown as not attended
                appointment.getStatus() == SCHEDULED && appointment.getAppointmentDate().isBefore(today));
    }

    @Test
    void theDoctorHasAppointmentsToday_whenTheyWorkToday() {
        LocalDate wednesday = LocalDate.of(2026, 12, 23);

        assertThat(loadOn(wednesday))
                .filteredOn(appointment -> appointment.getDoctor().getUser().getEmail().equals("doctor1@doctor.com"))
                .filteredOn(appointment -> appointment.getAppointmentDate().equals(wednesday))
                .hasSize(3);
    }

    @Test
    void theServer_startsWithThem_andDoesNotRepeatThem() {
        long loaded = appointmentRepository.count();

        loader.run();

        assertThat(loaded).isPositive();
        assertThat(appointmentRepository.count()).isEqualTo(loaded);
    }

    private List<Appointment> loadOn(LocalDate today) {
        appointmentRepository.deleteAllInBatch();
        Clock clock = Clock.fixed(today.atTime(LocalTime.NOON).toInstant(ZoneOffset.UTC), ZoneOffset.UTC);
        new DataLoaderAppointment(appointmentRepository, doctorRepository, patientRepository, userRepository, clock).run();
        return appointmentRepository.findAll();
    }

    private static boolean isScheduledFrom(LocalDate today, Appointment appointment) {
        return appointment.getStatus() == AppointmentStatus.SCHEDULED && !appointment.getAppointmentDate().isBefore(today);
    }

    private static void assertNobodyIsTwiceAtOnce(List<Appointment> appointments, Function<Appointment, String> person) {
        assertThat(appointments)
                .extracting(appointment -> person.apply(appointment) + " " + appointment.getAppointmentDate()
                        + " " + appointment.getAppointmentHour())
                .doesNotHaveDuplicates();
    }

}
