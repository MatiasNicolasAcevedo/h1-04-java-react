package io.justina.server.config.security;

import io.justina.server.repositories.AppointmentRepository;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.TreatmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

/** Ownership checks for {@code @PreAuthorize("... or @userAccess.isSelf(#id, authentication)")}. */
@Component
@RequiredArgsConstructor
public class UserAccess {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final TreatmentRepository treatmentRepository;

    /** Whether {@code userId} is the account of the authenticated user, whose name is their id. */
    public boolean isSelf(Long userId, Authentication authentication) {
        return authentication.getName().equals(String.valueOf(userId));
    }

    public boolean isAdmin(Authentication authentication) {
        return hasRole("ADMIN", authentication);
    }

    public boolean isDoctor(Authentication authentication) {
        return hasRole("DOCTOR", authentication);
    }

    /** Whether the patient record is the authenticated user's own. */
    public boolean isPatient(Long patientId, Authentication authentication) {
        return patientRepository.existsByIdAndUserId(patientId, userId(authentication));
    }

    /** Whether the doctor record is the authenticated user's own. */
    public boolean isDoctor(Long doctorId, Authentication authentication) {
        return doctorRepository.existsByIdAndUserId(doctorId, userId(authentication));
    }

    public boolean isPatientOfAppointment(Long appointmentId, Authentication authentication) {
        return appointmentRepository.existsByIdAndPatientUserId(appointmentId, userId(authentication));
    }

    public boolean isDoctorOfAppointment(Long appointmentId, Authentication authentication) {
        return appointmentRepository.existsByIdAndDoctorUserId(appointmentId, userId(authentication));
    }

    public boolean isPatientOfTreatment(Long treatmentId, Authentication authentication) {
        return treatmentRepository.existsByIdAndPatientUserId(treatmentId, userId(authentication));
    }

    /** Prescriptions belong to a patient only through a treatment. */
    public boolean isPatientOfPrescription(Long prescriptionId, Authentication authentication) {
        return treatmentRepository.existsByMedicalPrescriptionsIdAndPatientUserId(prescriptionId, userId(authentication));
    }

    private static boolean hasRole(String role, Authentication authentication) {
        return authentication.getAuthorities().stream().anyMatch(authority -> authority.getAuthority().equals("ROLE_" + role));
    }

    /** The id in the token: the user's, not the one of their patient or doctor record. */
    public static Long userId(Authentication authentication) {
        return Long.valueOf(authentication.getName());
    }
}
