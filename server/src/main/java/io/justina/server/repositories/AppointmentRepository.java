package io.justina.server.repositories;

import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.Patient;
import io.justina.server.enumerations.AppointmentStatus;
import io.justina.server.enumerations.AvailableHours;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByDoctorId(Long doctorId);
    List<Appointment> findByPatientId(Long patientId);
    List<Appointment> findByPatientIdAndDoctorUserId(Long patientId, Long userId);
    boolean existsByIdAndPatientUserId(Long id, Long userId);
    boolean existsByIdAndDoctorUserId(Long id, Long userId);

    // A cancelled appointment leaves its hour free
    boolean existsByDoctorAndAppointmentDateAndAppointmentHourAndStatusNot(Doctor doctor, LocalDate appointmentDate, AvailableHours appointmentHour, AppointmentStatus status);
    boolean existsByPatientAndAppointmentDateAndAppointmentHourAndStatusNot(Patient patient, LocalDate appointmentDate, AvailableHours appointmentHour, AppointmentStatus status);
    boolean existsByDoctorAndAppointmentDateAndAppointmentHourAndStatusNotAndIdNot(Doctor doctor, LocalDate appointmentDate, AvailableHours appointmentHour, AppointmentStatus status, Long id);
    boolean existsByPatientAndAppointmentDateAndAppointmentHourAndStatusNotAndIdNot(Patient patient, LocalDate appointmentDate, AvailableHours appointmentHour, AppointmentStatus status, Long id);

}
