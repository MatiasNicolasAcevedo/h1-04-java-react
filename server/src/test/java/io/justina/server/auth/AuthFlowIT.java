package io.justina.server.auth;

import com.jayway.jsonpath.JsonPath;
import io.justina.server.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.hamcrest.Matchers.blankOrNullString;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItems;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Characterization: how the authentication API answers today, to notice changes nobody intended. */
@IntegrationTest
class AuthFlowIT {

    private static final String PROTECTED = "/v1/api/doctors/getAllDoctors";
    private static final String PATIENT = "juan@patient.com";

    @Autowired
    private MockMvc mockMvc;

    @Value("${SEED_DEFAULT_PASSWORD}")
    private String seedPassword;

    @ParameterizedTest
    @CsvSource({"admin1@admin.com,ADMIN", "doctor1@doctor.com,DOCTOR", "juan@patient.com,PATIENT"})
    void login_returnsTokenAndRole_forEachSeedRole(String email, String role) throws Exception {
        login(email, seedPassword)

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token", not(blankOrNullString())))
                .andExpect(jsonPath("$.data.role").value(role))
                .andExpect(jsonPath("$.data.id").isNumber())
                .andExpect(jsonPath("$.message").value("Welcome to Justina.io"));
    }

    @Test
    void login_returns401_whenPasswordIsWrong() throws Exception {
        login(PATIENT, "WrongPassword1!")

                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message", containsString("Bad credentials")))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void protectedEndpoint_returns401_withoutToken() throws Exception {
        mockMvc.perform(get(PROTECTED))

                .andExpect(status().isUnauthorized());
    }

    @Test
    void protectedEndpoint_returns200_withTheTokenFromTheLogin() throws Exception {
        String response = login(PATIENT, seedPassword).andReturn().getResponse().getContentAsString();
        String token = JsonPath.read(response, "$.data.token");

        mockMvc.perform(get(PROTECTED).header(HttpHeaders.AUTHORIZATION, "Bearer " + token))

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.doctors").isNotEmpty());
    }

    @Test
    void login_returns400_whenBodyIsInvalid() throws Exception {
        login("bad", "x")

                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[*].field", hasItems("email", "password")));
    }

    private ResultActions login(String email, String password) throws Exception {
        String body = """
                {"email": "%s", "password": "%s"}
                """.formatted(email, password);

        return mockMvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body));
    }
}
