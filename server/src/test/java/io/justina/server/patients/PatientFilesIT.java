package io.justina.server.patients;

import com.jayway.jsonpath.JsonPath;
import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.User;
import io.justina.server.repositories.PatientFileRepository;
import io.justina.server.repositories.PatientRepository;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The studies a doctor uploads to a patient. Without a test transaction, so each GET reads what was saved. */
@IntegrationTest
class PatientFilesIT {

    private static final byte[] PDF = "%PDF-1.7 study".getBytes(StandardCharsets.UTF_8);
    private static final String TODAY = LocalDate.now().toString();

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private PatientFileRepository patientFileRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    private Long juan;
    private Long maria;

    @BeforeEach
    void findPatients() {
        juan = patientRepository.findByUser(user("juan@patient.com")).getId();
        maria = patientRepository.findByUser(user("maria@patient.com")).getId();
    }

    /** The example data has none. */
    @AfterEach
    void deleteFiles() {
        patientFileRepository.deleteAll();
    }

    @Test
    void upload_savesTheStudyWithItsNameDateAndType() throws Exception {
        upload(juan, PDF, " Análisis de sangre ", "2026-03-10", "LABORATORY")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.file.name").value("Análisis de sangre"));

        list(juan)
                .andExpect(jsonPath("$.files.length()").value(1))
                .andExpect(jsonPath("$.files[0].id").isNumber())
                .andExpect(jsonPath("$.files[0].name").value("Análisis de sangre"))
                .andExpect(jsonPath("$.files[0].date").value("2026-03-10"))
                .andExpect(jsonPath("$.files[0].type").value("LABORATORY"))
                .andExpect(jsonPath("$.files[0].fileType").value("PDF"))
                .andExpect(jsonPath("$.files[0].content").doesNotExist());
        list(maria).andExpect(jsonPath("$.files", empty()));
    }

    @Test
    void list_showsTheNewestStudyFirst() throws Exception {
        upload(juan, PDF, "Del medio", "2026-03-10", "OTHER");
        upload(juan, PDF, "Nuevo", "2026-05-01", "OTHER");
        upload(juan, PDF, "Viejo", "2020-01-01", "OTHER");
        upload(juan, PDF, "Del medio, después", "2026-03-10", "OTHER");

        list(juan).andExpect(jsonPath("$.files[*].name", contains("Nuevo", "Del medio, después", "Del medio", "Viejo")));
    }

    @ParameterizedTest
    @CsvSource({
            "255044462D312E37,         PDF,  application/pdf",
            "89504E470D0A1A0A00000001, PNG,  image/png",
            "FFD8FFE000104A46,         JPEG, image/jpeg"
    })
    void download_returnsTheSameContent_asAnAttachment(String hex, String fileType, String mediaType) throws Exception {
        byte[] file = HexFormat.of().parseHex(hex);
        Long fileId = idOf(upload(juan, file, "Estudio", TODAY, "IMAGING")
                .andExpect(jsonPath("$.file.fileType").value(fileType)));

        for (String email : new String[]{"doctor1@doctor.com", "juan@patient.com"}) {
            download(email, juan, fileId)
                    .andExpect(status().isOk())
                    .andExpect(content().bytes(file))
                    .andExpect(content().contentType(mediaType))
                    .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, "attachment"))
                    .andExpect(header().string("X-Content-Type-Options", "nosniff"));
        }
    }

    /** Juan may read his own files, so his id in the address must not open those of Maria. */
    @Test
    void download_returns404_whenTheFileBelongsToAnotherPatient() throws Exception {
        Long fileOfMaria = idOf(upload(maria, PDF, "Privado", TODAY, "OTHER"));

        download("juan@patient.com", juan, fileOfMaria)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("File not found"));
        download("juan@patient.com", maria, fileOfMaria).andExpect(status().isForbidden());
    }

    /** What the person who sends the file says about it does not matter, only its content. */
    @ParameterizedTest
    @CsvSource({"<script>alert(1)</script>", "%PDF", "''"})
    void upload_returns415_whenTheContentIsNotAPdfOrImage(String text) throws Exception {
        upload(juan, text.getBytes(StandardCharsets.UTF_8), "Estudio", TODAY, "OTHER")
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.message").value("The file must be a PDF, PNG or JPEG"));

        list(juan).andExpect(jsonPath("$.files", empty()));
    }

    @ParameterizedTest
    @CsvSource({
            "'  ',    2026-03-10, OTHER,   name",
            "Estudio, '',         OTHER,   date",
            "Estudio, 9999-01-01, OTHER,   date",
            "Estudio, not-a-date, OTHER,   date",
            "Estudio, 2026-03-10, '',      type",
            "Estudio, 2026-03-10, UNKNOWN, type"
    })
    void upload_returns400WithoutRepeatingTheValue_whenAFieldIsInvalid(String name, String date, String type, String field) throws Exception {
        upload(juan, PDF, name, date, type)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", contains(field)))
                .andExpect(content().string(not(containsString("not-a-date"))))
                .andExpect(content().string(not(containsString("UNKNOWN"))));

        list(juan).andExpect(jsonPath("$.files", empty()));
    }

    @Test
    void upload_allows100CharactersInTheName() throws Exception {
        upload(juan, PDF, "a".repeat(100), TODAY, "OTHER").andExpect(status().isOk());
        upload(juan, PDF, "a".repeat(101), TODAY, "OTHER")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", contains("name")));
    }

    @Test
    void upload_returns400_whenThereIsNoFile() throws Exception {
        mockMvc.perform(multipart("/v1/api/patients/uploadFile/" + juan)
                        .param("name", "Estudio").param("date", TODAY).param("type", "OTHER")
                        .header(HttpHeaders.AUTHORIZATION, tokenOf("doctor1@doctor.com")))

                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", contains("file")));
    }

    @Test
    void returns404_whenThePatientDoesNotExist() throws Exception {
        long missing = 999_999L;

        upload(missing, PDF, "Estudio", TODAY, "OTHER")
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.message").value("Patient not found"));
        change(get("/v1/api/patients/getRemovedFiles/" + missing)).andExpect(status().isNotFound());
        list(missing).andExpect(status().isNotFound()).andExpect(jsonPath("$.message").value("Patient not found"));
    }

    @Test
    void update_changesTheDetailsAndKeepsTheContent() throws Exception {
        Long fileId = idOf(upload(juan, PDF, "Analisis", "2026-03-10", "OTHER"));

        update(juan, fileId, " Análisis de sangre ", "2026-03-11", "LABORATORY")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.file.name").value("Análisis de sangre"));

        list(juan)
                .andExpect(jsonPath("$.files[*].name", contains("Análisis de sangre")))
                .andExpect(jsonPath("$.files[0].date").value("2026-03-11"))
                .andExpect(jsonPath("$.files[0].type").value("LABORATORY"));
        download("juan@patient.com", juan, fileId).andExpect(content().bytes(PDF));
    }

    @ParameterizedTest
    @CsvSource({"'  ', 2026-03-10, name", "Estudio, 9999-01-01, date"})
    void update_returns400_whenAFieldIsInvalid(String name, String date, String field) throws Exception {
        Long fileId = idOf(upload(juan, PDF, "Original", TODAY, "OTHER"));

        update(juan, fileId, name, date, "OTHER")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", contains(field)));

        list(juan).andExpect(jsonPath("$.files[*].name", contains("Original")));
    }

    @Test
    void remove_hidesTheStudyFromEveryone_andKeepsWhoAndWhen() throws Exception {
        Long fileId = idOf(upload(juan, PDF, "De otra persona", TODAY, "OTHER"));
        upload(juan, PDF, "Propio", TODAY, "OTHER");
        Instant before = Instant.now().truncatedTo(ChronoUnit.MILLIS);

        change(delete(fileUrl("removeFile", juan, fileId))).andExpect(status().isOk());

        list(juan).andExpect(jsonPath("$.files[*].name", contains("Propio")));
        for (String email : new String[]{"doctor1@doctor.com", "juan@patient.com"}) {
            download(email, juan, fileId).andExpect(status().isNotFound());
        }
        User doctor = user("doctor1@doctor.com");
        String json = change(get("/v1/api/patients/getRemovedFiles/" + juan))
                .andExpect(jsonPath("$.files[*].name", contains("De otra persona")))
                .andExpect(jsonPath("$.files[0].removedBy").value(doctor.getFirstName() + " " + doctor.getLastName()))
                .andReturn().getResponse().getContentAsString();
        assertThat(Instant.parse(JsonPath.read(json, "$.files[0].removedAt"))).isBetween(before, Instant.now());
    }

    @Test
    void restore_putsTheStudyBackWithItsContent() throws Exception {
        Long fileId = idOf(upload(juan, PDF, "Análisis", TODAY, "OTHER"));
        change(delete(fileUrl("removeFile", juan, fileId)));

        change(put(fileUrl("restoreFile", juan, fileId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.file.name").value("Análisis"));

        list(juan).andExpect(jsonPath("$.files[*].name", contains("Análisis")));
        change(get("/v1/api/patients/getRemovedFiles/" + juan)).andExpect(jsonPath("$.files", empty()));
        download("juan@patient.com", juan, fileId).andExpect(content().bytes(PDF));
    }

    @Test
    void changes_return404_whenTheStudyIsNotInThatState() throws Exception {
        Long fileId = idOf(upload(juan, PDF, "Análisis", TODAY, "OTHER"));

        change(put(fileUrl("restoreFile", juan, fileId))).andExpect(status().isNotFound());
        change(delete(fileUrl("removeFile", juan, fileId))).andExpect(status().isOk());

        change(delete(fileUrl("removeFile", juan, fileId))).andExpect(status().isNotFound());
        update(juan, fileId, "Otro", TODAY, "OTHER").andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("File not found"));
    }

    @Test
    void changes_return404_whenTheFileBelongsToAnotherPatient() throws Exception {
        Long fileOfMaria = idOf(upload(maria, PDF, "De María", TODAY, "OTHER"));
        Long removedOfMaria = idOf(upload(maria, PDF, "Quitado", TODAY, "OTHER"));
        change(delete(fileUrl("removeFile", maria, removedOfMaria)));

        update(juan, fileOfMaria, "Otro", TODAY, "OTHER").andExpect(status().isNotFound());
        change(delete(fileUrl("removeFile", juan, fileOfMaria))).andExpect(status().isNotFound());
        change(put(fileUrl("restoreFile", juan, removedOfMaria))).andExpect(status().isNotFound());

        change(get("/v1/api/patients/getRemovedFiles/" + juan)).andExpect(jsonPath("$.files", empty()));
        list(maria).andExpect(jsonPath("$.files[*].name", contains("De María")));
    }

    private ResultActions update(Long patientId, Long fileId, String name, String date, String type) throws Exception {
        return change(put(fileUrl("updateFile", patientId, fileId)).contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\": \"%s\", \"date\": \"%s\", \"type\": \"%s\"}".formatted(name, date, type)));
    }

    private static String fileUrl(String action, Long patientId, Long fileId) {
        return "/v1/api/patients/" + action + "/" + patientId + "/" + fileId;
    }

    private ResultActions change(MockHttpServletRequestBuilder request) throws Exception {
        return mockMvc.perform(request.header(HttpHeaders.AUTHORIZATION, tokenOf("doctor1@doctor.com")));
    }

    private ResultActions upload(Long patientId, byte[] file, String name, String date, String type) throws Exception {
        return mockMvc.perform(multipart("/v1/api/patients/uploadFile/" + patientId)
                .file("file", file).param("name", name).param("date", date).param("type", type)
                .header(HttpHeaders.AUTHORIZATION, tokenOf("doctor1@doctor.com")));
    }

    private ResultActions list(Long patientId) throws Exception {
        return mockMvc.perform(get("/v1/api/patients/getPatientFiles/" + patientId)
                .header(HttpHeaders.AUTHORIZATION, tokenOf("doctor1@doctor.com")));
    }

    private ResultActions download(String email, Long patientId, Long fileId) throws Exception {
        return mockMvc.perform(get("/v1/api/patients/downloadFile/" + patientId + "/" + fileId)
                .header(HttpHeaders.AUTHORIZATION, tokenOf(email)));
    }

    private static Long idOf(ResultActions upload) throws Exception {
        String json = upload.andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.<Integer>read(json, "$.file.id").longValue();
    }

    private String tokenOf(String email) {
        return "Bearer " + jwtService.getToken(user(email));
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }
}
