package io.justina.server;

import io.justina.server.entities.User;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.blankOrNullString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Reference integration test: copy its style (docs/TESTING.md). Each test rolls back its changes. */
@IntegrationTest
@Transactional
class HealthCheckIT {

    private static final String SEED_ADMIN = "admin1@admin.com";
    private static final String TEST_PASSWORD = "TestOnly1!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void giveSeedAdminAKnownPassword() {
        User admin = userRepository.findByEmail(SEED_ADMIN).orElseThrow();
        admin.setPassword(passwordEncoder.encode(TEST_PASSWORD));
        userRepository.saveAndFlush(admin);
    }

    @Test
    void health_returns200_withoutToken() throws Exception {
        mockMvc.perform(get("/v1/api/render/health"))

                .andExpect(status().isOk())
                .andExpect(content().string("Server is awake and running!"));
    }

    @Test
    void login_returnsTokenAndRole_forSeedAdmin() throws Exception {
        login(SEED_ADMIN, TEST_PASSWORD)

                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token", not(blankOrNullString())))
                .andExpect(jsonPath("$.data.role").value("BROKEN"));
    }

    @Test
    void login_returns401_whenPasswordIsWrong() throws Exception {
        login(SEED_ADMIN, "WrongPassword1!")

                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    private ResultActions login(String email, String password) throws Exception {
        String body = """
                {"email": "%s", "password": "%s"}
                """.formatted(email, password);

        return mockMvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body));
    }
}
