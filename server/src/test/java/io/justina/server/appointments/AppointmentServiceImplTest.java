package io.justina.server.appointments;

import io.justina.server.dtos.request.AppointmentRequestDTO;
import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.Patient;
import io.justina.server.entities.User;
import io.justina.server.enumerations.AvailableHours;
import io.justina.server.enumerations.Day;
import io.justina.server.enumerations.TypeOfAppointment;
import io.justina.server.exceptions.ConflictException;
import io.justina.server.repositories.AppointmentRepository;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.services.impl.AppointmentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Which dates can be booked, at a fixed moment: Wednesday 23 at 22:30 in Buenos Aires, already Thursday in UTC. */
class AppointmentServiceImplTest {

    private static final Clock LATE_ON_WEDNESDAY =
            Clock.fixed(Instant.parse("2026-12-24T01:30:00Z"), ZoneId.of("America/Argentina/Buenos_Aires"));
    private static final Clock NINE_ON_WEDNESDAY =
            Clock.fixed(Instant.parse("2026-12-23T12:00:00Z"), ZoneId.of("America/Argentina/Buenos_Aires"));

    private final AppointmentRepository appointments = mock(AppointmentRepository.class);
    private final DoctorRepository doctors = mock(DoctorRepository.class);
    private final PatientRepository patients = mock(PatientRepository.class);

    @BeforeEach
    void loadPeople() {
        Doctor doctor = Doctor.builder().id(1L).user(new User())
                .workdays(EnumSet.allOf(Day.class)).schedule(EnumSet.allOf(AvailableHours.class)).build();
        Patient patient = Patient.builder().id(2L).user(new User()).build();
        when(doctors.findById(1L)).thenReturn(Optional.of(doctor));
        when(patients.findById(2L)).thenReturn(Optional.of(patient));
        when(appointments.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @ParameterizedTest
    @CsvSource({
            "2026-12-22, SIX_PM,  The selected time has already passed.",
            "2026-12-23, EIGHT_AM, The selected time has already passed.",
            "2026-12-23, NINE_AM, The selected time has already passed.",
            "2027-12-24, NINE_AM, Appointments can be booked up to a year ahead."})
    void create_rejectsATimeThatPassedOrIsTooFarAway(LocalDate date, AvailableHours hour, String message) {
        assertThatThrownBy(() -> create(NINE_ON_WEDNESDAY, date, hour))
                .isInstanceOf(ConflictException.class)
                .hasMessage(message);
        verify(appointments, never()).save(any(Appointment.class));
    }

    @ParameterizedTest
    @CsvSource({"2026-12-23, TEN_AM", "2026-12-24, SEVEN_AM", "2027-12-23, SIX_PM"})
    void create_acceptsFromTheNextHourToAYearAhead(LocalDate date, AvailableHours hour) {
        assertThat(create(NINE_ON_WEDNESDAY, date, hour)).isEqualTo(date);
    }

    /** In UTC it is already the 24th, and a year ahead would be one day later. */
    @Test
    void create_usesTheDayOfTheTimeZoneOfTheApp() {
        assertThatThrownBy(() -> create(LATE_ON_WEDNESDAY, LocalDate.of(2026, 12, 23), AvailableHours.SIX_PM))
                .hasMessage("The selected time has already passed.");
        assertThat(create(LATE_ON_WEDNESDAY, LocalDate.of(2027, 12, 23), AvailableHours.SEVEN_AM))
                .isEqualTo("2027-12-23");
        assertThatThrownBy(() -> create(LATE_ON_WEDNESDAY, LocalDate.of(2027, 12, 24), AvailableHours.SEVEN_AM))
                .hasMessage("Appointments can be booked up to a year ahead.");
    }

    private LocalDate create(Clock clock, LocalDate date, AvailableHours hour) {
        return new AppointmentServiceImpl(appointments, doctors, patients, clock)
                .createAppointment(AppointmentRequestDTO.builder().doctorId(1L).patientId(2L)
                        .appointmentDate(date).appointmentHour(hour).typeOfAppointment(TypeOfAppointment.LAB).build())
                .getAppointmentDate();
    }
}
