package io.justina.server.data;

import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.User;
import io.justina.server.enumerations.AppointmentStatus;
import io.justina.server.enumerations.AvailableHours;
import io.justina.server.enumerations.Day;
import io.justina.server.enumerations.TypeOfAppointment;
import io.justina.server.repositories.AppointmentRepository;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import static io.justina.server.enumerations.AppointmentStatus.ATTENDED;
import static io.justina.server.enumerations.AppointmentStatus.SCHEDULED;
import static io.justina.server.enumerations.AvailableHours.*;
import static io.justina.server.enumerations.TypeOfAppointment.*;

/** Example appointments around the day the server starts, so every agenda has previous and next ones. */
@Component
@Order(11)
public class DataLoaderAppointment implements CommandLineRunner {

    /**
     * The day counts the workdays of the doctor: 0 is the first one from today on, and -1 the last one before today.
     * Each patient sees each doctor always at the same hour, different from their other doctors' and from the doctor's
     * other patients': that way nobody has two appointments at once, whatever day the server starts.
     */
    private record Example(String doctor, String patient, int day, AvailableHours hour, TypeOfAppointment type,
                           AppointmentStatus status, String description) {
    }

    private static final List<Example> EXAMPLES = List.of(
            new Example("doctor1", "juan", -3, NINE_AM, OFFICE_VISIT, ATTENDED, "Primera consulta por presión alta"),
            new Example("doctor1", "jose", -2, EIGHT_AM, FOLLOW_UP, SCHEDULED, "Control de rutina"), // Nobody attended it
            new Example("doctor1", "ana", -1, TWO_PM, SPECIALIST_CONSULTATION, ATTENDED, "Palpitaciones"),
            new Example("doctor1", "juan", 0, NINE_AM, FOLLOW_UP, SCHEDULED, "Control de la presión"),
            new Example("doctor1", "maria", 0, ELEVEN_AM, OFFICE_VISIT, SCHEDULED, "Dolores de cabeza frecuentes"),
            new Example("doctor1", "carlos", 0, FOUR_PM, TELEMEDICINE, SCHEDULED, "Resultados del electrocardiograma"),
            new Example("doctor1", "jose", 1, EIGHT_AM, LAB, SCHEDULED, "Análisis de sangre en ayunas"),
            new Example("doctor1", "ana", 1, TWO_PM, FOLLOW_UP, SCHEDULED, "Seguimiento de las palpitaciones"),
            new Example("doctor1", "juan", 4, NINE_AM, FOLLOW_UP, SCHEDULED, "Ajuste de la medicación"),

            new Example("doctor2", "maria", -1, NINE_AM, OFFICE_VISIT, ATTENDED, "Revisión de lunares"),
            new Example("doctor2", "maria", 0, NINE_AM, FOLLOW_UP, SCHEDULED, "Resultado de la biopsia"),
            new Example("doctor2", "ana", 0, FOUR_PM, PREVENTIVE_CARE, SCHEDULED, "Control ginecológico anual"),
            new Example("doctor2", "juan", 1, ELEVEN_AM, OFFICE_VISIT, SCHEDULED, "Alergia en la piel"),

            new Example("doctor3", "carlos", -1, ELEVEN_AM, IMAGING, ATTENDED, "Radiografía de rodilla"),
            new Example("doctor3", "carlos", 0, ELEVEN_AM, FOLLOW_UP, SCHEDULED, "Dolor de rodilla"),
            new Example("doctor3", "juan", 1, TWO_PM, PHYSICAL_THERAPY, SCHEDULED, "Dolor lumbar"),

            new Example("doctor4", "ana", -1, ELEVEN_AM, SPECIALIST_CONSULTATION, ATTENDED, "Artritis: dolor en las manos"),
            new Example("doctor4", "jose", 0, TWO_PM, OFFICE_VISIT, SCHEDULED, "Acidez después de comer"),
            new Example("doctor4", "ana", 1, ELEVEN_AM, FOLLOW_UP, SCHEDULED, "Seguimiento de la artritis"),
            new Example("doctor4", "maria", 2, FOUR_PM, OFFICE_VISIT, SCHEDULED, "Dolor abdominal"),

            new Example("doctor5", "jose", -1, FOUR_PM, PSYCHOTHERAPY, ATTENDED, "Primera entrevista"),
            new Example("doctor5", "carlos", 0, NINE_AM, PSYCHOTHERAPY, SCHEDULED, "Dificultad para dormir"),
            new Example("doctor5", "jose", 1, FOUR_PM, PSYCHOTHERAPY, SCHEDULED, "Sesión de seguimiento"));

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final Clock clock;

    public DataLoaderAppointment(AppointmentRepository appointmentRepository, DoctorRepository doctorRepository,
                                 PatientRepository patientRepository, UserRepository userRepository, Clock clock) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (appointmentRepository.count() > 0) {
            return;
        }
        LocalDate today = LocalDate.now(clock);
        for (Example example : EXAMPLES) {
            Doctor doctor = doctorRepository.findByUser(user(example.doctor() + "@doctor.com"));
            appointmentRepository.save(Appointment.builder()
                    .doctor(doctor)
                    .patient(patientRepository.findByUser(user(example.patient() + "@patient.com")))
                    .appointmentDate(workday(doctor.getWorkdays(), today, example.day()))
                    .appointmentHour(example.hour())
                    .typeOfAppointment(example.type())
                    .appointmentDescription(example.description())
                    .status(example.status())
                    .build());
        }
    }

    static LocalDate workday(Set<Day> workdays, LocalDate today, int number) {
        int step = number < 0 ? -1 : 1;
        int left = number < 0 ? -number : number + 1;
        LocalDate date = number < 0 ? today.minusDays(1) : today;
        while (true) {
            if (workdays.contains(Day.valueOf(date.getDayOfWeek().name())) && --left == 0) {
                return date;
            }
            date = date.plusDays(step);
        }
    }

    private User user(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Example user not found: " + email));
    }

}
