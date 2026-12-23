package io.justina.server.handler;

import io.justina.server.IntegrationTest;
import io.justina.server.config.jwt.JwtService;
import io.justina.server.entities.User;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.junit.jupiter.params.provider.Arguments.arguments;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Requests the API cannot serve answer 4xx, and never repeat what was sent nor show internals. */
@IntegrationTest
@ExtendWith(OutputCaptureExtension.class)
class GlobalExceptionHandlerIT {

    private static final String LOGIN = "/v1/api/auth/login";
    private static final String REJECTED = "rejectedvalue";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Test
    void invalidBody_returns400WithTheFieldsAndTheirMessages() throws Exception {
        send("POST", LOGIN, "{\"email\": \"bad\", \"password\": \"Valid2026@\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors[*].field", hasItem("email")))
                .andExpect(jsonPath("$.errors[*].message", hasItem("Invalid email address.")))
                .andExpect(jsonPath("$.details").doesNotExist());
    }

    static Stream<Arguments> bodiesWithARejectedValue() {
        String password = "\"" + REJECTED + "\"";
        return Stream.of(
                arguments("POST", LOGIN, "{\"email\": \"a@example.com\", \"password\": %s}".formatted(password)),
                arguments("POST", LOGIN, "{\"email\": \"a@example.com\", \"password\": %s}".formatted(REJECTED)), // Malformed
                arguments("PUT", "/v1/api/users/updateUserPassword/1", "{\"newPassword\": %s}".formatted(password)),
                arguments("POST", "/v1/api/auth/admin-register", "{\"email\": \"a@example.com\", \"password\": %s}".formatted(password)),
                arguments("POST", "/v1/api/appointments/createAppointment", "{\"appointmentDate\": \"%s\"}".formatted(REJECTED)));
    }

    @ParameterizedTest
    @MethodSource("bodiesWithARejectedValue")
    void rejectedBody_returns400_withoutRepeatingItAnywhere(String method, String path, String body, CapturedOutput output) throws Exception {
        String response = send(method, path, body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details").doesNotExist())
                .andReturn().getResponse().getContentAsString();

        assertThat(response).doesNotContain(REJECTED, "Exception", "io.justina", "JSON parse error");
        assertThat(output.getAll()).doesNotContain(REJECTED);
    }

    @ParameterizedTest
    @CsvSource({
            "GET,    /v1/api/doctors,                       404",
            "GET,    /v1/api/doctors/getDoctorById/notAnId, 400",
            "DELETE, /v1/api/doctors/getAllDoctors,         405",
            "POST,   /v1/api/images/upload,                 400"})
    void requestThatNoEndpointCanServe_returnsItsOwnStatus(String method, String path, int status) throws Exception {
        send(method, path, "")
                .andExpect(status().is(status))
                .andExpect(jsonPath("$.status").value(status))
                .andExpect(jsonPath("$.details").doesNotExist());
    }

    @Test
    void methodNotAllowed_saysWhichOnesAre() throws Exception {
        String allow = send("DELETE", "/v1/api/doctors/getAllDoctors", "").andReturn().getResponse().getHeader(HttpHeaders.ALLOW);

        assertThat(allow).contains("GET");
    }

    /** The error is JSON even if the client asks for something else, so there is always an answer to read. */
    @Test
    void unsupportedAccept_returns406_withoutAStackTrace(CapturedOutput output) throws Exception {
        mockMvc.perform(authenticated("GET", "/v1/api/doctors/getAllDoctors").accept(MediaType.APPLICATION_XML))
                .andExpect(status().isNotAcceptable())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON));

        assertThat(output.getAll()).doesNotContain("Failure in @ExceptionHandler", "\tat ");
    }

    private ResultActions send(String method, String path, String body) throws Exception {
        return mockMvc.perform(authenticated(method, path).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private MockHttpServletRequestBuilder authenticated(String method, String path) {
        User admin = userRepository.findByEmail("admin1@admin.com").orElseThrow();
        return request(HttpMethod.valueOf(method), path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.getToken(admin));
    }
}
