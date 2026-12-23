package io.justina.server.config;

import io.justina.server.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Browsers may call the API only from the configured client (application-test.properties). */
@IntegrationTest
class ClientUrlIT {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void cors_acceptsTheConfiguredClient() throws Exception {
        mockMvc.perform(options("/v1/api/auth/login")
                        .header(HttpHeaders.ORIGIN, "http://client.test")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://client.test"));
    }

    @Test
    void cors_rejectsAnyOtherOrigin() throws Exception {
        mockMvc.perform(options("/v1/api/auth/login")
                        .header(HttpHeaders.ORIGIN, "https://hackathon-por-justina.web.app")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    /** The browser sends the preflight without the token, so CORS has to answer before security does. */
    @Test
    void cors_acceptsThePreflightOfAProtectedEndpoint() throws Exception {
        mockMvc.perform(options("/v1/api/doctors/getAllDoctors")
                        .header(HttpHeaders.ORIGIN, "http://client.test")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://client.test"));
    }

    /** Without the header, the browser hides the 401 and the client cannot tell that the session expired. */
    @Test
    void cors_letsTheClientReadA401() throws Exception {
        mockMvc.perform(get("/v1/api/doctors/getAllDoctors").header(HttpHeaders.ORIGIN, "http://client.test"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://client.test"));
    }
}
