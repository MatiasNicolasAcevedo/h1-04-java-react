package io.justina.server.repositories;

import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.Patient;
import io.justina.server.enumerations.AvailableHours;
import io.justina.server.enumerations.Day;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByDoctorId(Long doctorId);
    List<Appointment> findByPatientId(Long patientId);
    List<Appointment> findByPatientIdAndDoctorUserId(Long patientId, Long userId);
    boolean existsByIdAndPatientUserId(Long id, Long userId);
    boolean existsByIdAndDoctorUserId(Long id, Long userId);

    // Only active appointments take an hour: a cancelled one leaves it free
    boolean existsByDoctorAndAppointmentDayAndAppointmentHourAndIsActiveTrue(Doctor doctor, Day appointmentDay, AvailableHours appointmentHour);
    boolean existsByPatientAndAppointmentDayAndAppointmentHourAndIsActiveTrue(Patient patient, Day appointmentDay, AvailableHours appointmentHour);
    boolean existsByDoctorAndAppointmentDayAndAppointmentHourAndIsActiveTrueAndIdNot(Doctor doctor, Day appointmentDay, AvailableHours appointmentHour, Long id);
    boolean existsByPatientAndAppointmentDayAndAppointmentHourAndIsActiveTrueAndIdNot(Patient patient, Day appointmentDay, AvailableHours appointmentHour, Long id);

}
