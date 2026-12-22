package io.justina.server.auth;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.User;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.params.provider.Arguments.arguments;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@IntegrationTest
@Transactional
class UserAccessIT {

    private static final String USERS = "/v1/api/users";
    private static final String ADMIN = "admin1@admin.com";
    private static final String DOCTOR = "doctor1@doctor.com";
    private static final String PATIENT = "juan@patient.com";
    private static final String OTHER_PATIENT = "maria@patient.com";
    private static final String NEW_PASSWORD = "{\"newPassword\": \"TestOnly1!\"}";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /** Endpoints a user may call only with their own id. */
    static Stream<Arguments> ownAccountEndpoints() {
        return Stream.of(
                arguments(HttpMethod.GET, "/getUserById/", ""),
                arguments(HttpMethod.PUT, "/updateUser/", "{\"firstName\": \"Changed\"}"),
                arguments(HttpMethod.PUT, "/updateUserPassword/", NEW_PASSWORD),
                arguments(HttpMethod.PUT, "/updateUserEmail/", "{\"newEmail\": \"changed@example.com\"}"),
                arguments(HttpMethod.PUT, "/updateUserDocument/", "{\"documentType\": \"DNI\", \"documentNumber\": \"99999999\"}"));
    }

    @ParameterizedTest
    @MethodSource("ownAccountEndpoints")
    void ownAccountEndpoints_return403_forSomeoneElsesAccount(HttpMethod method, String path, String body) throws Exception {
        call(PATIENT, method, path + idOf(ADMIN), body).andExpect(status().isForbidden());
        call(PATIENT, method, path + idOf(OTHER_PATIENT), body).andExpect(status().isForbidden());
        call(DOCTOR, method, path + idOf(PATIENT), body).andExpect(status().isForbidden());
    }

    @ParameterizedTest
    @MethodSource("ownAccountEndpoints")
    void ownAccountEndpoints_return200_forTheOwner(HttpMethod method, String path, String body) throws Exception {
        call(PATIENT, method, path + idOf(PATIENT), body).andExpect(status().isOk());
    }

    @ParameterizedTest
    @MethodSource("ownAccountEndpoints")
    void ownAccountEndpoints_return200_forAnAdmin(HttpMethod method, String path, String body) throws Exception {
        call(ADMIN, method, path + idOf(PATIENT), body).andExpect(status().isOk());
    }

    @Test
    void addDocumentImages_returns403_forSomeoneElsesAccount() throws Exception {
        mockMvc.perform(multipart(USERS + "/addDocumentImages/" + idOf(ADMIN))
                        .file("images", new byte[]{1})
                        .header(HttpHeaders.AUTHORIZATION, bearerTokenOf(PATIENT)))
                .andExpect(status().isForbidden());
    }

    @Test
    void updatePassword_keepsTheCurrentPassword_whenForbidden() throws Exception {
        String before = userRepository.findByEmail(ADMIN).orElseThrow().getPassword();

        call(PATIENT, HttpMethod.PUT, "/updateUserPassword/" + idOf(ADMIN), NEW_PASSWORD)
                .andExpect(status().isForbidden());

        String after = userRepository.findByEmail(ADMIN).orElseThrow().getPassword();
        assertThat(after).isEqualTo(before);
        assertThat(passwordEncoder.matches("TestOnly1!", after)).isFalse();
    }

    @Test
    void getAllUsers_isOnlyForAdmins() throws Exception {
        call(PATIENT, HttpMethod.GET, "/getAllUsers", "").andExpect(status().isForbidden());
        call(DOCTOR, HttpMethod.GET, "/getAllUsers", "").andExpect(status().isForbidden());
        call(ADMIN, HttpMethod.GET, "/getAllUsers", "").andExpect(status().isOk());
    }

    @ParameterizedTest
    @ValueSource(strings = {"/deleteUser/", "/deactivateUser/"})
    void removingUsers_isOnlyForAdmins_evenOnTheOwnAccount(String path) throws Exception {
        call(PATIENT, HttpMethod.DELETE, path + idOf(PATIENT), "").andExpect(status().isForbidden());
        call(DOCTOR, HttpMethod.DELETE, path + idOf(PATIENT), "").andExpect(status().isForbidden());

        assertThat(userRepository.findByEmail(PATIENT)).hasValueSatisfying(user -> assertThat(user.getIsActive()).isTrue());
    }

    @Test
    void deactivateUser_returns200_forAnAdmin() throws Exception {
        call(ADMIN, HttpMethod.DELETE, "/deactivateUser/" + idOf(PATIENT), "").andExpect(status().isOk());

        assertThat(userRepository.findByEmail(PATIENT)).hasValueSatisfying(user -> assertThat(user.getIsActive()).isFalse());
    }

    private ResultActions call(String email, HttpMethod method, String path, String body) throws Exception {
        return mockMvc.perform(request(method, USERS + path)
                .header(HttpHeaders.AUTHORIZATION, bearerTokenOf(email))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private Long idOf(String email) {
        return userRepository.findByEmail(email).orElseThrow().getId();
    }

    private String bearerTokenOf(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return "Bearer " + jwtService.getToken(user, email);
    }
}
