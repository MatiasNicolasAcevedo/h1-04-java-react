package io.justina.server.services;

import io.justina.server.dtos.request.AppointmentRequestDTO;
import io.justina.server.dtos.response.AppointmentResponseDTO;
import java.util.List;

public interface AppointmentService {

    AppointmentResponseDTO createAppointment(AppointmentRequestDTO appointmentRequestDTO);
    AppointmentResponseDTO updateAppointment(Long appointmentId, AppointmentRequestDTO appointmentRequestDTO);
    void deactivateAppointment(Long appointmentId);
    AppointmentResponseDTO attendAppointment(Long appointmentId);
    AppointmentResponseDTO getAppointmentById(Long appointmentId);
    List<AppointmentResponseDTO> getAppointmentsByDoctorId(Long doctorId);
    List<AppointmentResponseDTO> getAppointmentsByPatientId(Long patientId);
    /** The appointments of a patient with one doctor, identified by their user id. */
    List<AppointmentResponseDTO> getAppointmentsByPatientIdAndDoctorUserId(Long patientId, Long doctorUserId);
    List<AppointmentResponseDTO> getAllAppointments();

}
