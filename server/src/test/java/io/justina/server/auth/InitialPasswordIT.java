package io.justina.server.auth;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.User;
import io.justina.server.repositories.FinancierRepository;
import io.justina.server.repositories.UserRepository;
import io.justina.server.services.impl.EmailService;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.HtmlUtils;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** New doctors and patients get their own password, and it travels only in the welcome email. */
@IntegrationTest
@Transactional
@ExtendWith(OutputCaptureExtension.class)
class InitialPasswordIT {

    private static final String ADMIN = "admin1@admin.com";
    private static final String FORMER_DEFAULT_PASSWORD = "12345Aa*"; // Public: it was in the source code
    private static final Pattern PASSWORD_IN_EMAIL = Pattern.compile("Contraseña:</strong> (.+?)</p>");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EmailService emailService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FinancierRepository financierRepository;

    @Autowired
    private JwtService jwtService;

    @ParameterizedTest
    @ValueSource(strings = {"doctor", "patient"})
    void emailedPassword_logsIn(String role) throws Exception {
        String email = "new@example.com";
        create(role, email, 1);

        login(email, emailedPassword(email))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value(role.toUpperCase()));
    }

    @ParameterizedTest
    @CsvSource({"doctor, Hacer recetas", "patient, Pedir", "doctor, New Account", "patient, New Account"})
    void welcomeEmail_talksToThePersonAboutTheirRole(String role, String text) throws Exception {
        create(role, "new@example.com", 1);

        ArgumentCaptor<String> html = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendHtmlEmail(eq("new@example.com"), eq("Tu cuenta de Justina.io"), html.capture());
        assertThat(html.getValue()).contains(text);
    }

    @ParameterizedTest
    @ValueSource(strings = {"doctor", "patient"})
    void formerDefaultPassword_returns401(String role) throws Exception {
        String email = "new@example.com";
        create(role, email, 1);

        login(email, FORMER_DEFAULT_PASSWORD).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @ValueSource(strings = {"doctor", "patient"})
    void twoAccounts_getDifferentPasswords(String role) throws Exception {
        create(role, "first@example.com", 1);
        create(role, "second@example.com", 2);

        assertThat(emailedPassword("first@example.com")).isNotEqualTo(emailedPassword("second@example.com"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"doctor", "patient"})
    void password_isNotInTheResponseNorInTheLogs(String role, CapturedOutput output) throws Exception {
        String email = "new@example.com";

        String response = create(role, email, 1);

        assertThat(response).doesNotContain(emailedPassword(email));
        assertThat(output.getAll()).doesNotContain(emailedPassword(email));
    }

    /** Creates the account as an admin and returns the response body. */
    private String create(String role, String email, int number) throws Exception {
        String ownFields = role.equals("doctor")
                ? "\"specialties\": [\"CARDIOLOGY\"], \"workdays\": [\"MONDAY\"], \"licenceNumber\": \"TEST%d\",".formatted(number)
                : "\"transplanted\": false,";
        String body = """
                {
                  %s
                  "email": "%s", "firstName": "New", "lastName": "Account", "birthDate": "1990-01-01", "phone": "1100000000",
                  "documentType": "DNI", "documentNumber": "9999999%d", "idFinancier": %d
                }
                """.formatted(ownFields, email, number, financierRepository.findAll().get(0).getId());

        return mockMvc.perform(post("/v1/api/" + role + "s/create")
                        .header(HttpHeaders.AUTHORIZATION, bearerTokenOf(ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
    }

    /** The password as the person reads it in the welcome email. */
    private String emailedPassword(String email) throws Exception {
        ArgumentCaptor<String> html = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendHtmlEmail(eq(email), anyString(), html.capture());
        assertThat(html.getValue()).contains("href=\"http://client.test/login\"");
        Matcher matcher = PASSWORD_IN_EMAIL.matcher(html.getValue());
        assertThat(matcher.find()).as("password in the welcome email").isTrue();
        return HtmlUtils.htmlUnescape(matcher.group(1));
    }

    private ResultActions login(String email, String password) throws Exception {
        String body = """
                {"email": "%s", "password": "%s"}
                """.formatted(email, password);

        return mockMvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private String bearerTokenOf(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return "Bearer " + jwtService.getToken(user);
    }
}
