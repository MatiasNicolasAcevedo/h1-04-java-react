package io.justina.server.treatments;

import com.jayway.jsonpath.JsonPath;
import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.MedicalPrescription;
import io.justina.server.entities.Medication;
import io.justina.server.entities.Patient;
import io.justina.server.entities.Treatment;
import io.justina.server.entities.User;
import io.justina.server.repositories.MedicalPrescriptionRepository;
import io.justina.server.repositories.MedicationRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.TreatmentRepository;
import io.justina.server.repositories.UserRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** How a doctor gives a patient a treatment and its prescriptions. */
@IntegrationTest
@Transactional
class TreatmentFlowIT {

    private static final long MISSING_ID = 999_999L;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TreatmentRepository treatmentRepository;

    @Autowired
    private MedicalPrescriptionRepository medicalPrescriptionRepository;

    @Autowired
    private MedicationRepository medicationRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private EntityManager entityManager;

    @Test
    void addTreatmentToPatient_returns201AndLinksItToThePatient() throws Exception {
        User patientUser = user("juan@patient.com");
        Patient patient = patientRepository.findByUser(patientUser);

        ResultActions response = addTreatment(patient.getId());

        response.andExpect(status().isCreated())
                .andExpect(jsonPath("$.treatment.treatmentName").value("Control renal"))
                .andExpect(jsonPath("$.treatment.indications").value("Reposo y dieta"))
                .andExpect(jsonPath("$.treatment.active").value(true));
        assertThat(treatmentRepository.existsByIdAndPatientUserId(id(response, "$.treatment.id"), patientUser.getId())).isTrue();
    }

    /** Without a test transaction, which would hide whether the service rolls back. */
    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void addTreatmentToPatient_returns404AndSavesNothing_whenThePatientDoesNotExist() throws Exception {
        long treatmentsBefore = treatmentRepository.count();

        addTreatment(MISSING_ID)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Patient not found"));

        assertThat(treatmentRepository.count()).isEqualTo(treatmentsBefore);
    }

    @Test
    void createMedicalPrescription_returns201WithTheMedication() throws Exception {
        Medication medication = anyMedication();
        String body = """
                {"doseSize": "Dos comprimidos", "doseFrequency": "Cada ocho horas", "indications": "Con las comidas", "medicationId": %d}
                """.formatted(medication.getId());

        ResultActions response = call(HttpMethod.POST, "/medical-prescriptions/createMedicalPrescription", body);

        response.andExpect(status().isCreated())
                .andExpect(jsonPath("$.doseSize").value("Dos comprimidos"))
                .andExpect(jsonPath("$.doseFrequency").value("Cada ocho horas"))
                .andExpect(jsonPath("$.indications").value("Con las comidas"))
                .andExpect(jsonPath("$.active").value(true))
                .andExpect(jsonPath("$.medication.id").value(medication.getId()));
        entityManager.flush();
        entityManager.clear();
        MedicalPrescription saved = medicalPrescriptionRepository.findById(id(response, "$.id")).orElseThrow();
        assertThat(saved.getDoseSize()).isEqualTo("Dos comprimidos");
        assertThat(saved.getMedication().getId()).isEqualTo(medication.getId());
    }

    @Test
    void addMedicalPrescription_returns200AndLinksItToTheTreatment() throws Exception {
        Treatment treatment = seedTreatment();
        MedicalPrescription prescription = unassignedPrescription();

        addPrescription(treatment.getId(), prescription.getId())

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.treatment.id").value(treatment.getId()))
                .andExpect(jsonPath("$.treatment.medicalPrescriptions[*].id", hasItem(prescription.getId().intValue())));
        assertThat(medicalPrescriptionRepository.isMedicalPrescriptionAssignedToAnyTreatment(prescription.getId())).isTrue();
    }

    @Test
    void addMedicalPrescription_returns409_whenItAlreadyBelongsToATreatment() throws Exception {
        Treatment treatment = seedTreatment();
        MedicalPrescription prescription = unassignedPrescription();
        addPrescription(treatment.getId(), prescription.getId()).andExpect(status().isOk());

        addPrescription(treatment.getId(), prescription.getId())

                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Medical prescription already assigned to a treatment."));
    }

    @Test
    void addMedicalPrescription_returns404_whenThePrescriptionDoesNotExist() throws Exception {
        addPrescription(seedTreatment().getId(), MISSING_ID)

                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Medical prescription not found with id: " + MISSING_ID));
    }

    @Test
    void addMedicalPrescription_returns404_whenTheTreatmentDoesNotExist() throws Exception {
        addPrescription(MISSING_ID, unassignedPrescription().getId())

                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Treatment not found with id: " + MISSING_ID));
    }

    /** Without a test transaction, which would hide a failure to load the prescriptions while writing the answer. */
    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void getTreatmentById_returns200WithItsPrescriptions() throws Exception {
        Treatment treatment = seedTreatment();

        call(HttpMethod.GET, "/treatments/getTreatmentById/" + treatment.getId(), "")

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.treatment.id").value(treatment.getId()))
                .andExpect(jsonPath("$.treatment.treatmentName").value(treatment.getTreatmentName()))
                .andExpect(jsonPath("$.treatment.medicalPrescriptions[*].id", not(empty())));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', value = {
            "GET    | getTreatmentById    | {}",
            "PUT    | updateTreatment     | {\"treatmentName\": \"Control renal\", \"indications\": \"Reposo y dieta\"}",
            "DELETE | deactivateTreatment | {}"
    })
    void returns404_whenTheTreatmentDoesNotExist(String method, String path, String body) throws Exception {
        call(HttpMethod.valueOf(method), "/treatments/" + path + "/" + MISSING_ID, body)

                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Treatment not found"));
    }

    @ParameterizedTest
    @CsvSource({"GET, getMedicalPrescriptionById", "PUT, updateMedicalPrescription", "DELETE, deactivateMedicalPrescription"})
    void returns404_whenThePrescriptionDoesNotExist(String method, String path) throws Exception {
        call(HttpMethod.valueOf(method), "/medical-prescriptions/" + path + "/" + MISSING_ID, prescriptionBody("500mg", anyMedication().getId()))

                .andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @ValueSource(strings = {"POST", "PUT"})
    void savePrescription_returns404_whenTheMedicationDoesNotExist(String method) throws Exception {
        savePrescription(method, unassignedPrescription(), prescriptionBody("500mg", MISSING_ID))

                .andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', value = {
            "POST | doseSize      | {\"doseSize\": \" \", \"doseFrequency\": \"Cada 8 horas\", \"indications\": \"En ayunas\", \"medicationId\": 1}",
            "POST | doseFrequency | {\"doseSize\": \"500mg\", \"doseFrequency\": \"\", \"indications\": \"En ayunas\", \"medicationId\": 1}",
            "POST | indications   | {\"doseSize\": \"500mg\", \"doseFrequency\": \"Cada 8 horas\", \"medicationId\": 1}",
            "POST | medicationId  | {\"doseSize\": \"500mg\", \"doseFrequency\": \"Cada 8 horas\", \"indications\": \"En ayunas\"}",
            "PUT  | doseSize      | {\"doseSize\": \" \", \"doseFrequency\": \"Cada 8 horas\", \"indications\": \"En ayunas\", \"medicationId\": 1}"
    })
    void savePrescription_returns400AndSavesNothing_whenAFieldIsEmpty(String method, String field, String body) throws Exception {
        MedicalPrescription prescription = unassignedPrescription();
        long prescriptionsBefore = medicalPrescriptionRepository.count();

        savePrescription(method, prescription, body)

                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", hasItem(field)));
        assertThat(medicalPrescriptionRepository.count()).isEqualTo(prescriptionsBefore);
        assertThat(prescription.getDoseSize()).isEqualTo("Un comprimido");
    }

    /** Doses as doctors write them, the ones in the seed included. */
    @ParameterizedTest
    @ValueSource(strings = {"500mg", "1.2g", "1/2 comprimido", "0,9 %", "2 comprimidos (1 g)"})
    void savePrescription_acceptsDosesWithNumbers(String doseSize) throws Exception {
        String body = prescriptionBody(doseSize, anyMedication().getId());

        savePrescription("POST", null, body).andExpect(status().isCreated()).andExpect(jsonPath("$.doseSize").value(doseSize));
        savePrescription("PUT", unassignedPrescription(), body).andExpect(status().isOk()).andExpect(jsonPath("$.doseSize").value(doseSize));
    }

    /** Indications are free text, as in a treatment. */
    @ParameterizedTest
    @ValueSource(strings = {"POST", "PUT"})
    void savePrescription_acceptsAnySymbolInTheIndications(String method) throws Exception {
        String indications = "Si la fiebre es > 38°: 1 más; si no, «reposo» + agua";
        String body = prescriptionBody("500mg", anyMedication().getId()).replace("Con las comidas", indications);

        savePrescription(method, unassignedPrescription(), body)

                .andExpect(status().is2xxSuccessful())
                .andExpect(jsonPath("$.indications").value(indications));
    }

    /** What can be written when creating a treatment can also be edited later. */
    @ParameterizedTest
    @CsvSource({"POST, addTreatmentToPatient", "PUT, updateTreatment"})
    void saveTreatment_acceptsNumbersAndSymbols(String method, String path) throws Exception {
        String name = "Vitamina B12 (2.ª etapa)";
        String indications = "500mg cada 8 horas; si la fiebre es > 38°: consultar";
        Long patientId = patientRepository.findByUser(user("juan@patient.com")).getId();
        String target = method.equals("POST") ? "" : "/" + seedTreatment().getId();

        call(HttpMethod.valueOf(method), "/treatments/" + path + target, """
                {"treatmentName": "%s", "indications": "%s", "patientId": %d}
                """.formatted(name, indications, patientId))

                .andExpect(status().is2xxSuccessful())
                .andExpect(jsonPath("$.treatment.treatmentName").value(name))
                .andExpect(jsonPath("$.treatment.indications").value(indications));
    }

    private ResultActions addTreatment(Long patientId) throws Exception {
        return call(HttpMethod.POST, "/treatments/addTreatmentToPatient", """
                {"treatmentName": "Control renal", "indications": "Reposo y dieta", "patientId": %d}
                """.formatted(patientId));
    }

    private ResultActions addPrescription(Long treatmentId, Long prescriptionId) throws Exception {
        return call(HttpMethod.PUT, "/treatments/addMedicalPrescription/" + treatmentId, """
                {"medicalPrescriptionId": %d}
                """.formatted(prescriptionId));
    }

    private ResultActions savePrescription(String method, MedicalPrescription existing, String body) throws Exception {
        return method.equals("POST")
                ? call(HttpMethod.POST, "/medical-prescriptions/createMedicalPrescription", body)
                : call(HttpMethod.PUT, "/medical-prescriptions/updateMedicalPrescription/" + existing.getId(), body);
    }

    private static String prescriptionBody(String doseSize, Long medicationId) {
        return """
                {"doseSize": "%s", "doseFrequency": "Cada 8 horas", "indications": "Con las comidas", "medicationId": %d}
                """.formatted(doseSize, medicationId);
    }

    private ResultActions call(HttpMethod method, String path, String body) throws Exception {
        return mockMvc.perform(request(method, "/v1/api" + path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(user("doctor1@doctor.com")))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    /** From the seed: one saved in the same transaction would keep a null list of prescriptions in memory. */
    private Treatment seedTreatment() {
        return treatmentRepository.findAll().get(0);
    }

    /** Created here because every prescription of the seed already belongs to a treatment. */
    private MedicalPrescription unassignedPrescription() {
        return medicalPrescriptionRepository.save(MedicalPrescription.builder()
                .doseSize("Un comprimido").doseFrequency("Cada doce horas").indications("En ayunas")
                .medication(anyMedication()).active(true).build());
    }

    private Medication anyMedication() {
        return medicationRepository.findAll().get(0);
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }

    private static long id(ResultActions response, String path) throws Exception {
        Number id = JsonPath.read(response.andReturn().getResponse().getContentAsString(), path);
        return id.longValue();
    }
}
