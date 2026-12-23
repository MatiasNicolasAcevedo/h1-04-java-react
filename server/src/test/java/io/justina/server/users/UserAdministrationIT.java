package io.justina.server.users;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.Address;
import io.justina.server.entities.Appointment;
import io.justina.server.entities.Doctor;
import io.justina.server.entities.Document;
import io.justina.server.entities.MedicalPrescription;
import io.justina.server.entities.Patient;
import io.justina.server.entities.PatientFile;
import io.justina.server.entities.Treatment;
import io.justina.server.entities.User;
import io.justina.server.enumerations.AppointmentStatus;
import io.justina.server.enumerations.AvailableHours;
import io.justina.server.enumerations.DocumentType;
import io.justina.server.enumerations.TypeOfAppointment;
import io.justina.server.enumerations.FileType;
import io.justina.server.enumerations.StudyType;
import io.justina.server.repositories.AppointmentRepository;
import io.justina.server.repositories.DoctorRepository;
import io.justina.server.repositories.DocumentRepository;
import io.justina.server.repositories.MedicalPrescriptionRepository;
import io.justina.server.repositories.MedicationRepository;
import io.justina.server.repositories.PatientFileRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.TreatmentRepository;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * What an admin does with the accounts. Without a test transaction, which would hide the errors that the
 * database gives on commit: each test deletes only the people it creates, never those in the seed.
 */
@IntegrationTest
class UserAdministrationIT {

    private static final String ADMIN = "admin1@admin.com";
    private static final long MISSING_ID = 999_999L;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private PatientFileRepository patientFileRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private TreatmentRepository treatmentRepository;

    @Autowired
    private MedicalPrescriptionRepository medicalPrescriptionRepository;

    @Autowired
    private MedicationRepository medicationRepository;

    @Autowired
    private JwtService jwtService;

    @Test
    void deleteUser_returns200AndDeletesThePatientWithTheirRecord() throws Exception {
        long documentsBefore = documentRepository.count();
        long prescriptionsBefore = medicalPrescriptionRepository.count();
        Patient patient = newPatient("deleted.patient@example.com", "70000001");
        Appointment appointment = book(doctorRepository.findByUser(user("doctor1@doctor.com")), patient);
        PatientFile file = patientFileRepository.save(PatientFile.builder()
                .patient(patient).name("Análisis").date(LocalDate.of(2026, 1, 1))
                .type(StudyType.LABORATORY).fileType(FileType.PDF).content("%PDF-1.7".getBytes()).build());

        call(HttpMethod.DELETE, "/deleteUser/" + patient.getUser().getId(), "").andExpect(status().isOk());

        assertThat(userRepository.findByEmail("deleted.patient@example.com")).isEmpty();
        assertThat(patientRepository.existsById(patient.getId())).isFalse();
        assertThat(appointmentRepository.existsById(appointment.getId())).isFalse();
        assertThat(patientFileRepository.existsById(file.getId())).isFalse();
        assertThat(treatmentRepository.existsById(patient.getTreatments().get(0).getId())).isFalse();
        assertThat(medicalPrescriptionRepository.count()).isEqualTo(prescriptionsBefore);
        assertThat(documentRepository.count()).isEqualTo(documentsBefore);
        assertThat(userRepository.findByEmail("doctor1@doctor.com")).isPresent();
    }

    @Test
    void deleteUser_returns200AndDeletesTheDoctorButNotTheirPatients() throws Exception {
        Doctor model = doctorRepository.findByUser(user("doctor1@doctor.com"));
        Doctor doctor = doctorRepository.save(Doctor.builder()
                .licenceNumber("TEST70000002").financier(model.getFinancier())
                .user(newUser("deleted.doctor@example.com", "70000002", model.getUser())).build());
        Patient patient = patientRepository.findByUser(user("juan@patient.com"));
        Appointment appointment = book(doctor, patient);

        call(HttpMethod.DELETE, "/deleteUser/" + doctor.getUser().getId(), "").andExpect(status().isOk());

        assertThat(userRepository.findByEmail("deleted.doctor@example.com")).isEmpty();
        assertThat(doctorRepository.existsById(doctor.getId())).isFalse();
        assertThat(appointmentRepository.existsById(appointment.getId())).isFalse();
        assertThat(patientRepository.existsById(patient.getId())).isTrue();
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', value = {
            "GET    | getUserById        | {}",
            "PUT    | updateUser         | {\"firstName\": \"Changed\"}",
            "PUT    | updateUserPassword | {\"newPassword\": \"TestOnly1!\"}",
            "PUT    | updateUserEmail    | {\"newEmail\": \"changed@example.com\"}",
            "PUT    | updateUserDocument | {\"documentType\": \"DNI\", \"documentNumber\": \"99999999\"}",
            "DELETE | deleteUser         | {}",
            "DELETE | deactivateUser     | {}"
    })
    void returns404_whenTheUserDoesNotExist(String method, String path, String body) throws Exception {
        call(HttpMethod.valueOf(method), "/" + path + "/" + MISSING_ID, body)

                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("User not found"));
    }

    @Test
    void addDocumentImages_returns404_whenTheUserDoesNotExist() throws Exception {
        upload(MISSING_ID).andExpect(status().isNotFound()).andExpect(jsonPath("$.message").value("User not found"));
    }

    /** The file fails before it reaches Cloudinary, so the test does not use the network. */
    @Test
    void addDocumentImages_returns400WithoutTheInternalError_whenTheUploadFails() throws Exception {
        upload(user(ADMIN).getId())

                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("The images could not be uploaded"));
    }

    private Patient newPatient(String email, String documentNumber) {
        Patient model = patientRepository.findByUser(user("juan@patient.com"));
        Patient patient = Patient.builder()
                .user(newUser(email, documentNumber, model.getUser()))
                .financier(model.getFinancier())
                .medicalHistory(List.of("Trasplante renal")).pathologies(List.of("Hipertensión"))
                .build();
        MedicalPrescription prescription = MedicalPrescription.builder()
                .doseSize("500mg").doseFrequency("Cada 8 horas").indications("En ayunas")
                .medication(medicationRepository.findAll().get(0)).active(true).build();
        patient.setTreatments(List.of(Treatment.builder()
                .treatmentName("Control renal").indications("Reposo").active(true)
                .medicalPrescriptions(List.of(prescription)).patient(patient).build()));
        return patientRepository.save(patient);
    }

    private static User newUser(String email, String documentNumber, User model) {
        return User.builder()
                .firstName("Test").lastName("Only").email(email).password("not-a-hash").isActive(true)
                .role(model.getRole()).institution(model.getInstitution())
                .document(Document.builder().documentType(DocumentType.DNI).documentNumber(documentNumber).build())
                .address(Address.builder().street("Test").build())
                .build();
    }

    private Appointment book(Doctor doctor, Patient patient) {
        return appointmentRepository.save(Appointment.builder()
                .doctor(doctor).patient(patient).appointmentDate(LocalDate.of(2026, 1, 4)).appointmentHour(AvailableHours.SEVEN_AM)
                .typeOfAppointment(TypeOfAppointment.OFFICE_VISIT).status(AppointmentStatus.SCHEDULED).build());
    }

    private ResultActions call(HttpMethod method, String path, String body) throws Exception {
        return mockMvc.perform(request(method, "/v1/api/users" + path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(user(ADMIN)))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private ResultActions upload(Long userId) throws Exception {
        MockMultipartFile unreadable = new MockMultipartFile("images", "dni.png", "image/png", new byte[]{1}) {
            @Override
            public InputStream getInputStream() throws IOException {
                throw new IOException("/internal/path");
            }
        };
        return mockMvc.perform(multipart("/v1/api/users/addDocumentImages/" + userId)
                .file(unreadable)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(user(ADMIN))));
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }
}
