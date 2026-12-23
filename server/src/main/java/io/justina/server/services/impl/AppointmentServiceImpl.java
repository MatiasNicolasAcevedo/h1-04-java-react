package io.justina.server.services.impl;

import io.justina.server.dtos.request.AppointmentRequestDTO;
import io.justina.server.dtos.response.AppointmentResponseDTO;
import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.Patient;
import io.justina.server.enumerations.Day;
import io.justina.server.exceptions.ConflictException;
import io.justina.server.exceptions.DoctorNotAvailableException;
import io.justina.server.exceptions.PatientNotAvailableException;
import io.justina.server.exceptions.ResourceNotFoundException;
import io.justina.server.repositories.AppointmentRepository;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.services.AppointmentService;
import org.springframework.stereotype.Service;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import static io.justina.server.enumerations.AppointmentStatus.ATTENDED;
import static io.justina.server.enumerations.AppointmentStatus.CANCELLED;
import static io.justina.server.enumerations.AppointmentStatus.SCHEDULED;

@Service
public class AppointmentServiceImpl implements AppointmentService {

    private static final int MAX_MONTHS_AHEAD = 12;

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final Clock clock;

    public AppointmentServiceImpl(AppointmentRepository appointmentRepository, DoctorRepository doctorRepository,
                                  PatientRepository patientRepository, Clock clock) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.clock = clock;
    }

    @Override
    public AppointmentResponseDTO createAppointment(AppointmentRequestDTO request) {
        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with the specified ID"));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with the specified ID"));

        requireBookableDate(request);
        requireWorkingHour(doctor, request);
        requireFreeHour(
                appointmentRepository.existsByDoctorAndAppointmentDateAndAppointmentHourAndStatusNot(doctor, request.getAppointmentDate(), request.getAppointmentHour(), CANCELLED),
                appointmentRepository.existsByPatientAndAppointmentDateAndAppointmentHourAndStatusNot(patient, request.getAppointmentDate(), request.getAppointmentHour(), CANCELLED));

        Appointment appointment = Appointment.builder()
                .doctor(doctor)
                .patient(patient)
                .appointmentDate(request.getAppointmentDate())
                .appointmentHour(request.getAppointmentHour())
                .typeOfAppointment(request.getTypeOfAppointment())
                .appointmentDescription(request.getAppointmentDescription())
                .createdAt(LocalDate.now(clock))
                .updatedAt(LocalDate.now(clock))
                .status(SCHEDULED)
                .build();

        appointment = appointmentRepository.save(appointment);
        return new AppointmentResponseDTO(appointment);
    }

    @Override
    public AppointmentResponseDTO updateAppointment(Long appointmentId, AppointmentRequestDTO request) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        if (appointment.getStatus() == ATTENDED && !isSameVisit(appointment, request)) {
            throw new ConflictException("An attended appointment cannot be moved.");
        }

        // A cancelled appointment takes no hour, so editing it cannot double-book
        if (appointment.getStatus() == SCHEDULED) {
            // One that stays where it was can be edited even if the doctor has changed their schedule since
            if (!isSameSlot(appointment, request)) {
                requireBookableDate(request);
                requireWorkingHour(doctor, request);
            }
            requireFreeHour(
                    appointmentRepository.existsByDoctorAndAppointmentDateAndAppointmentHourAndStatusNotAndIdNot(doctor, request.getAppointmentDate(), request.getAppointmentHour(), CANCELLED, appointmentId),
                    appointmentRepository.existsByPatientAndAppointmentDateAndAppointmentHourAndStatusNotAndIdNot(patient, request.getAppointmentDate(), request.getAppointmentHour(), CANCELLED, appointmentId));
        }

        appointment.setDoctor(doctor);
        appointment.setPatient(patient);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentHour(request.getAppointmentHour());
        appointment.setTypeOfAppointment(request.getTypeOfAppointment());
        appointment.setAppointmentDescription(request.getAppointmentDescription());
        appointment.setUpdatedAt(LocalDate.now(clock));

        appointment = appointmentRepository.save(appointment);
        return new AppointmentResponseDTO(appointment);
    }

    @Override
    public void deactivateAppointment(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        if (appointment.getStatus() == ATTENDED) {
            throw new ConflictException("An attended appointment cannot be cancelled.");
        }
        appointment.setStatus(CANCELLED);
        appointmentRepository.save(appointment);
    }

    /** Asking for it again changes nothing, so a lost answer can be retried. */
    @Override
    public AppointmentResponseDTO attendAppointment(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        if (appointment.getStatus() == CANCELLED) {
            throw new ConflictException("A cancelled appointment cannot be attended.");
        }
        if (appointment.getAppointmentDate().isAfter(LocalDate.now(clock))) {
            throw new ConflictException("An appointment cannot be attended before its date.");
        }
        appointment.setStatus(ATTENDED);
        return new AppointmentResponseDTO(appointmentRepository.save(appointment));
    }

    @Override
    public AppointmentResponseDTO getAppointmentById(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        return new AppointmentResponseDTO(appointment);
    }

    @Override
    public List<AppointmentResponseDTO> getAppointmentsByDoctorId(Long doctorId) {
        List<Appointment> appointments = appointmentRepository.findByDoctorId(doctorId);
        return appointments.stream().map(AppointmentResponseDTO::new).collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponseDTO> getAppointmentsByPatientId(Long patientId) {
        List<Appointment> appointments = appointmentRepository.findByPatientId(patientId);
        return appointments.stream().map(AppointmentResponseDTO::new).collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponseDTO> getAppointmentsByPatientIdAndDoctorUserId(Long patientId, Long doctorUserId) {
        List<Appointment> appointments = appointmentRepository.findByPatientIdAndDoctorUserId(patientId, doctorUserId);
        return appointments.stream().map(AppointmentResponseDTO::new).collect(Collectors.toList());
    }

    @Override
    public List<AppointmentResponseDTO> getAllAppointments() {
        List<Appointment> appointments = appointmentRepository.findAll();
        return appointments.stream()
                .map(AppointmentResponseDTO::new)
                .collect(Collectors.toList());
    }

    private static boolean isSameSlot(Appointment appointment, AppointmentRequestDTO request) {
        return appointment.getDoctor().getId().equals(request.getDoctorId())
                && appointment.getAppointmentDate().equals(request.getAppointmentDate())
                && appointment.getAppointmentHour() == request.getAppointmentHour();
    }

    private static boolean isSameVisit(Appointment appointment, AppointmentRequestDTO request) {
        return isSameSlot(appointment, request) && appointment.getPatient().getId().equals(request.getPatientId());
    }

    private void requireBookableDate(AppointmentRequestDTO request) {
        LocalDateTime now = LocalDateTime.now(clock);
        if (!request.getAppointmentDate().atTime(request.getAppointmentHour().getTime()).isAfter(now)) {
            throw new ConflictException("The selected time has already passed.");
        }
        if (request.getAppointmentDate().isAfter(now.toLocalDate().plusMonths(MAX_MONTHS_AHEAD))) {
            throw new ConflictException("Appointments can be booked up to a year ahead.");
        }
    }

    private static void requireWorkingHour(Doctor doctor, AppointmentRequestDTO request) {
        if (!doctor.getWorkdays().contains(Day.valueOf(request.getAppointmentDate().getDayOfWeek().name()))
                || !doctor.getSchedule().contains(request.getAppointmentHour())) {
            throw new DoctorNotAvailableException("The doctor does not work at the selected day and hour.");
        }
    }

    private static void requireFreeHour(boolean doctorBusy, boolean patientBusy) {
        if (doctorBusy) {
            throw new DoctorNotAvailableException("The doctor is not available at the selected time.");
        }
        if (patientBusy) {
            throw new PatientNotAvailableException("The patient already has an appointment at the selected time.");
        }
    }

}
