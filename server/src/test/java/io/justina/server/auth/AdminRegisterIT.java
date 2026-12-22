package io.justina.server.auth;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.User;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@IntegrationTest
@Transactional
class AdminRegisterIT {

    private static final String NEW_ADMIN = "new.admin@example.com";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Value("${SEED_DEFAULT_PASSWORD}")
    private String seedPassword;

    @Test
    void register_returns403AndCreatesNobody_withoutToken() throws Exception {
        mockMvc.perform(registerRequest())
                .andExpect(status().isForbidden());

        assertThat(userRepository.findByEmail(NEW_ADMIN)).isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"juan@patient.com", "doctor1@doctor.com"})
    void register_returns403AndCreatesNobody_forOtherRoles(String email) throws Exception {
        mockMvc.perform(registerRequest().header(HttpHeaders.AUTHORIZATION, bearerTokenOf(email)))
                .andExpect(status().isForbidden());

        assertThat(userRepository.findByEmail(NEW_ADMIN)).isEmpty();
    }

    @Test
    void register_createsAnAdmin_whenCallerIsAdmin() throws Exception {
        mockMvc.perform(registerRequest().header(HttpHeaders.AUTHORIZATION, bearerTokenOf("admin1@admin.com")))
                .andExpect(status().isOk());

        assertThat(userRepository.findByEmail(NEW_ADMIN))
                .hasValueSatisfying(user -> assertThat(user.getRole().getName()).isEqualTo("ADMIN"));
    }

    @ParameterizedTest
    @CsvSource({"admin1@admin.com,ADMIN", "doctor1@doctor.com,DOCTOR", "juan@patient.com,PATIENT"})
    void seedUsers_logInWithTheConfiguredPassword(String email, String role) throws Exception {
        String body = """
                {"email": "%s", "password": "%s"}
                """.formatted(email, seedPassword);

        mockMvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value(role));
    }

    private String bearerTokenOf(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return "Bearer " + jwtService.getToken(user, email);
    }

    private static MockHttpServletRequestBuilder registerRequest() {
        return post("/v1/api/auth/admin-register").contentType(MediaType.APPLICATION_JSON).content("""
                {
                  "email": "%s", "password": "TestOnly1!",
                  "firstName": "New", "lastName": "Admin", "birthDate": "1990-01-01", "phone": "1100000000",
                  "documentType": "DNI", "documentNumber": "99999999",
                  "street": "Calle", "number": "1", "district": "Centro", "city": "CABA", "province": "CABA", "postalCode": "1000"
                }
                """.formatted(NEW_ADMIN));
    }
}
