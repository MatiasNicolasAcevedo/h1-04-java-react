package io.justina.server.auth;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.User;
import io.justina.server.repositories.FinancierRepository;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** With the logging levels the application ships with, requests leave no credentials or personal data in the logs. */
@IntegrationTest
@Transactional
@ExtendWith(OutputCaptureExtension.class)
class SensitiveDataLoggingIT {

    private static final String ADMIN = "admin1@admin.com";
    private static final String DOCTOR = "doctor1@doctor.com";
    private static final String PASSWORD = "LoggedNever1@";
    private static final String INVALID_PASSWORD = "loggednever";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FinancierRepository financierRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private String bearerToken;

    @BeforeEach
    void createToken() {
        bearerToken = "Bearer " + jwtService.getToken(user(ADMIN), ADMIN);
    }

    @Test
    void login_logsNeitherCredentialsNorToken(CapturedOutput output) throws Exception {
        user(ADMIN).setPassword(passwordEncoder.encode(PASSWORD));
        userRepository.flush();

        login(ADMIN, PASSWORD).andExpect(status().isOk());

        assertThat(output.getAll()).doesNotContain(PASSWORD, ADMIN, "token=");
    }

    @Test
    void loginWithUnknownEmail_logsNoCredentials(CapturedOutput output) throws Exception {
        login("unknown@example.com", PASSWORD).andExpect(status().isUnauthorized());

        assertThat(output.getAll()).doesNotContain(PASSWORD, "unknown@example.com");
    }

    @Test
    void loginWithInvalidFormat_logsNoCredentials(CapturedOutput output) throws Exception {
        login("unknown@example.com", INVALID_PASSWORD);

        assertThat(output.getAll()).doesNotContain(INVALID_PASSWORD, "unknown@example.com");
    }

    /** The error handler cannot write its JSON, so Spring falls back to a resolver that logs the rejected value. */
    @ParameterizedTest
    @ValueSource(strings = {"\"" + INVALID_PASSWORD + "\"", INVALID_PASSWORD}) // Invalid format and malformed JSON
    void rejectedLoginThatDoesNotAcceptJson_logsNoCredentials(String password, CapturedOutput output) throws Exception {
        String body = "{\"email\": \"unknown@example.com\", \"password\": %s}".formatted(password);

        mockMvc.perform(post("/v1/api/auth/login")
                .accept(MediaType.APPLICATION_XML)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));

        assertThat(output.getAll()).doesNotContain(INVALID_PASSWORD, "unknown@example.com");
    }

    @Test
    void updatePassword_doesNotLogIt(CapturedOutput output) throws Exception {
        String path = "/v1/api/users/updateUserPassword/" + user(DOCTOR).getId();

        send(put(path), "{\"newPassword\": \"%s\"}".formatted(PASSWORD)).andExpect(status().isOk());
        send(put(path), "{\"newPassword\": \"%s\"}".formatted(INVALID_PASSWORD));

        assertThat(output.getAll()).doesNotContain(PASSWORD, INVALID_PASSWORD);
    }

    @Test
    void registerAdmin_logsNeitherPasswordNorEmail(CapturedOutput output) throws Exception {
        String body = """
                {
                  "email": "new@example.com", "password": "%s", "firstName": "New", "lastName": "Admin",
                  "documentType": "DNI", "documentNumber": "99999991", "street": "Main", "number": "1", "postalCode": "1000"
                }
                """.formatted(PASSWORD);

        send(post("/v1/api/auth/admin-register"), body).andExpect(status().isOk());

        assertThat(output.getAll()).doesNotContain(PASSWORD, "new@example.com");
    }

    @Test
    void patients_areNotLogged(CapturedOutput output) throws Exception {
        String body = """
                {
                  "medicalHistory": ["Private diagnosis"], "transplanted": false,
                  "email": "new@example.com", "firstName": "New", "lastName": "Patient", "birthDate": "1990-01-01",
                  "documentType": "DNI", "documentNumber": "99999991", "idFinancier": %d
                }
                """.formatted(financierRepository.findAll().get(0).getId());

        send(post("/v1/api/patients/create"), body).andExpect(status().isCreated());
        send(get("/v1/api/patients/getAllPatients"), "").andExpect(status().isOk());

        assertThat(output.getAll()).doesNotContain("Private diagnosis", "new@example.com", "medicalHistory=");
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED) // The database rejects the change on commit
    void updateEmailToOneInUse_doesNotLogIt(CapturedOutput output) throws Exception {
        String path = "/v1/api/users/updateUserEmail/" + user(DOCTOR).getId();

        send(put(path), "{\"newEmail\": \"%s\"}".formatted(ADMIN)).andExpect(status().isInternalServerError());

        assertThat(output.getAll()).contains("duplicate key").doesNotContain(ADMIN);
    }

    private ResultActions login(String email, String password) throws Exception {
        String body = "{\"email\": \"%s\", \"password\": \"%s\"}".formatted(email, password);

        return mockMvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String body) throws Exception {
        return mockMvc.perform(request
                .header(HttpHeaders.AUTHORIZATION, bearerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }
}
