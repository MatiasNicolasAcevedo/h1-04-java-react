package io.justina.server.patients;

import com.jayway.jsonpath.JsonPath;
import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.Patient;
import io.justina.server.entities.User;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.support.TransactionTemplate;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * What a doctor writes in the patient record is what the record shows later.
 * Without a test transaction, so each GET reads what was saved and not what is in memory; the patient is restored after each test.
 */
@IntegrationTest
class PatientRecordIT {

    private static final String HISTORY = "$.patient.medicalHistory";
    private static final String PATHOLOGIES = "$.patient.pathologies";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private TransactionTemplate transaction;

    private Long patientId;
    private List<String> originalHistory;
    private List<String> originalPathologies;

    @BeforeEach
    void givePatientAKnownRecord() {
        patientId = patientRepository.findByUser(user("juan@patient.com")).getId();
        transaction.executeWithoutResult(status -> {
            Patient patient = patientRepository.findById(patientId).orElseThrow();
            originalHistory = new ArrayList<>(patient.getMedicalHistory());
            originalPathologies = new ArrayList<>(patient.getPathologies());
        });
        saveRecord(List.of("Trasplante renal en 2020", "Control anual"), List.of("Hipertensión", "Asma"));
    }

    @AfterEach
    void restorePatient() {
        saveRecord(originalHistory, originalPathologies);
    }

    @Test
    void addMedicalHistory_keepsThePreviousEntries() throws Exception {
        put("addMedicalHistory", patientId, """
                {"medicalHistoryEntry": "Biopsia sin rechazo"}
                """).andExpect(status().isOk());

        assertThat(record(HISTORY))
                .containsExactlyInAnyOrder("Trasplante renal en 2020", "Control anual", "Biopsia sin rechazo");
        assertThat(record(PATHOLOGIES)).containsExactlyInAnyOrder("Hipertensión", "Asma");
    }

    @Test
    void updateMedicalHistory_replacesTheWholeHistory() throws Exception {
        put("updateMedicalHistory", patientId, """
                {"medicalHistory": ["Control anual", "Alta médica"]}
                """).andExpect(status().isOk());

        assertThat(record(HISTORY)).containsExactlyInAnyOrder("Control anual", "Alta médica");
        assertThat(record(PATHOLOGIES)).containsExactlyInAnyOrder("Hipertensión", "Asma");
    }

    @Test
    void addPathology_keepsThePreviousOnes() throws Exception {
        put("addPathology", patientId, """
                {"pathology": "Anemia crónica"}
                """).andExpect(status().isOk());

        assertThat(record(PATHOLOGIES)).containsExactlyInAnyOrder("Hipertensión", "Asma", "Anemia crónica");
        assertThat(record(HISTORY)).containsExactlyInAnyOrder("Trasplante renal en 2020", "Control anual");
    }

    @Test
    void updatePathologies_replacesAllOfThem() throws Exception {
        put("updatePathologies", patientId, """
                {"pathologies": ["Asma", "Celiaquía"]}
                """).andExpect(status().isOk());

        assertThat(record(PATHOLOGIES)).containsExactlyInAnyOrder("Asma", "Celiaquía");
        assertThat(record(HISTORY)).containsExactlyInAnyOrder("Trasplante renal en 2020", "Control anual");
    }

    /** The limit is for each entry, as when one is added, and not for how many there are. */
    @ParameterizedTest
    @CsvSource({"updateMedicalHistory, medicalHistory", "updatePathologies, pathologies"})
    void replacingTheRecord_allows5000CharactersPerEntry(String path, String field) throws Exception {
        String longest = "a".repeat(5000);
        String body = "{\"%s\": [\"Asma\", \"%s\"]}";

        put(path, patientId, body.formatted(field, longest)).andExpect(status().isOk());
        put(path, patientId, body.formatted(field, longest + "a"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value(field + "[1]"));

        assertThat(record("$.patient." + field)).containsExactlyInAnyOrder("Asma", longest);
    }

    @ParameterizedTest
    @CsvSource({"medicalHistory, Each medical history entry", "pathologies, Each pathology"})
    void createPatient_rejectsAnEntryOver5000Characters(String field, String messageStart) throws Exception {
        mockMvc.perform(request(HttpMethod.POST, "/v1/api/patients/create")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(user("admin1@admin.com")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"%s\": [\"%s\"]}".formatted(field, "a".repeat(5001))))

                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString(messageStart + " must not exceed 5000 characters.")));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', value = {
            "GET | getPatientById       | {}",
            "PUT | addMedicalHistory    | {\"medicalHistoryEntry\": \"Control anual\"}",
            "PUT | updateMedicalHistory | {\"medicalHistory\": [\"Control anual\"]}",
            "PUT | addPathology         | {\"pathology\": \"Asma\"}",
            "PUT | updatePathologies    | {\"pathologies\": [\"Asma\"]}"
    })
    void returns404_whenThePatientDoesNotExist(String method, String path, String body) throws Exception {
        call(HttpMethod.valueOf(method), path, 999_999L, body)

                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Patient not found"));
    }

    private List<String> record(String path) throws Exception {
        String json = call(HttpMethod.GET, "getPatientById", patientId, "")
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        return JsonPath.read(json, path);
    }

    private ResultActions put(String path, Long id, String body) throws Exception {
        return call(HttpMethod.PUT, path, id, body);
    }

    private ResultActions call(HttpMethod method, String path, Long id, String body) throws Exception {
        return mockMvc.perform(request(method, "/v1/api/patients/" + path + "/" + id)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(user("doctor1@doctor.com")))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private void saveRecord(List<String> history, List<String> pathologies) {
        transaction.executeWithoutResult(status -> {
            Patient patient = patientRepository.findById(patientId).orElseThrow();
            patient.setMedicalHistory(new ArrayList<>(history));
            patient.setPathologies(new ArrayList<>(pathologies));
        });
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }
}
