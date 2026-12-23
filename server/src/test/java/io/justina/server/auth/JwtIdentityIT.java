package io.justina.server.auth;

import com.jayway.jsonpath.JsonPath;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.justina.server.IntegrationTest;
import io.justina.server.entities.User;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationContext;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import java.security.Key;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** A token is valid only for the account that logged in, no matter who changes their email. */
@IntegrationTest
@Transactional
class JwtIdentityIT {

    private static final String USERS = "/v1/api/users";
    private static final String ADMIN = "admin1@admin.com";
    private static final String PATIENT = "juan@patient.com";
    private static final String NEW_EMAIL = "juan.new@example.com";
    private static final Duration TWO_HOURS = Duration.ofHours(2);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ApplicationContext applicationContext;

    @Value("${SEED_DEFAULT_PASSWORD}")
    private String seedPassword;

    @Value("${SECRET}")
    private String secret;

    @Test
    void token_keepsWorkingForItsOwner_afterAnEmailChange() throws Exception {
        Long patientId = user(PATIENT).getId();
        String token = logIn(PATIENT);

        changeOwnEmail(token, patientId);

        getWith(token, "/getUserById/" + patientId)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email").value(NEW_EMAIL));
    }

    @Test
    void token_neverOpensTheAccountThatTakesItsFormerEmail() throws Exception {
        Long patientId = user(PATIENT).getId();
        User admin = user(ADMIN);
        String patientToken = logIn(PATIENT);
        changeOwnEmail(patientToken, patientId);

        admin.setEmail(PATIENT);
        userRepository.saveAndFlush(admin);

        getWith(patientToken, "/getUserById/" + admin.getId()).andExpect(status().isForbidden());
        getWith(patientToken, "/getAllUsers").andExpect(status().isForbidden());
        getWith(patientToken, "/getUserById/" + patientId).andExpect(status().isOk());
    }

    @Test
    void tokenBuiltByHand_isAccepted_whenEverythingIsRight() throws Exception { // The rejections below rely on it
        getWith(sign(tokenOf(user(ADMIN).getId())), "/getAllUsers").andExpect(status().isOk());
    }

    @Test
    void tokenInTheFormerFormat_returns401() throws Exception {
        String token = sign(tokenOf(user(ADMIN).getId()).setSubject(ADMIN).claim("email", ADMIN));

        getWith(token, "/getAllUsers").andExpect(status().isUnauthorized());
    }

    @Test
    void expiredToken_returns401() throws Exception {
        String token = sign(tokenOf(user(ADMIN).getId()).setExpiration(Date.from(Instant.now().minusSeconds(1))));

        getWith(token, "/getAllUsers").andExpect(status().isUnauthorized());
    }

    @Test
    void tokenSignedWithAnotherKey_returns401() throws Exception {
        Key anotherKey = Keys.secretKeyFor(SignatureAlgorithm.HS256);
        String token = tokenOf(user(ADMIN).getId()).signWith(anotherKey).compact();

        getWith(token, "/getAllUsers").andExpect(status().isUnauthorized());
    }

    @Test
    void unsignedToken_returns401() throws Exception {
        getWith(tokenOf(user(ADMIN).getId()).compact(), "/getAllUsers").andExpect(status().isUnauthorized());
    }

    @Test
    void tokenOfADeletedUser_returns401() throws Exception {
        String token = logIn(ADMIN);
        userRepository.delete(user(ADMIN));
        userRepository.flush();

        getWith(token, "/getAllUsers").andExpect(status().isUnauthorized());
    }

    @Test
    void tokenOfADeactivatedUser_returns401() throws Exception {
        String token = logIn(ADMIN);
        deactivate(ADMIN);

        getWith(token, "/getAllUsers").andExpect(status().isUnauthorized());
    }

    /** The same answer as a wrong password: it does not tell who has an account. */
    @Test
    void login_returns401_whenTheUserIsDeactivated() throws Exception {
        deactivate(PATIENT);

        mockMvc.perform(loginRequest(PATIENT))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Error al iniciar sesión: Bad credentials"))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    /** Every start recreates the database (ddl-auto=create-drop), so the same id may be someone else afterwards. */
    @Test
    void tokenIssuedBeforeTheApplicationStarted_returns401() throws Exception {
        Instant beforeStart = Instant.ofEpochMilli(applicationContext.getStartupDate()).minusSeconds(1);
        String token = sign(tokenOf(user(ADMIN).getId()).setIssuedAt(Date.from(beforeStart)));

        getWith(token, "/getAllUsers").andExpect(status().isUnauthorized());
    }

    @Test
    void tokenWithoutIssueDate_returns401() throws Exception {
        getWith(sign(tokenOf(user(ADMIN).getId()).setIssuedAt(null)), "/getAllUsers").andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @ValueSource(strings = {"garbage", "a.b.c", " ", "WzFd.e30.eA"})
    void malformedToken_returns401(String token) throws Exception {
        getWith(token, "/getAllUsers").andExpect(status().isUnauthorized());
    }

    @Test
    void login_worksEvenWithAnInvalidToken() throws Exception {
        mockMvc.perform(loginRequest(PATIENT).header(HttpHeaders.AUTHORIZATION, "Bearer garbage"))
                .andExpect(status().isOk());
    }

    private void deactivate(String email) {
        User user = user(email);
        user.setIsActive(false);
        userRepository.saveAndFlush(user);
    }

    private String logIn(String email) throws Exception {
        String response = mockMvc.perform(loginRequest(email))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(response, "$.data.token");
    }

    private MockHttpServletRequestBuilder loginRequest(String email) {
        return post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
                {"email": "%s", "password": "%s"}
                """.formatted(email, seedPassword));
    }

    private void changeOwnEmail(String token, Long id) throws Exception {
        mockMvc.perform(put(USERS + "/updateUserEmail/" + id)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"newEmail\": \"%s\"}".formatted(NEW_EMAIL)))
                .andExpect(status().isOk());
        userRepository.flush();
    }

    private ResultActions getWith(String token, String path) throws Exception {
        return mockMvc.perform(get(USERS + path).header(HttpHeaders.AUTHORIZATION, "Bearer " + token));
    }

    /** An unsigned token like the ones the application issues. */
    private static JwtBuilder tokenOf(Long userId) {
        return Jwts.builder()
                .setSubject(userId.toString())
                .setIssuedAt(new Date())
                .setExpiration(Date.from(Instant.now().plus(TWO_HOURS)));
    }

    private String sign(JwtBuilder token) {
        return token.signWith(Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret)), SignatureAlgorithm.HS256).compact();
    }

    private User user(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }
}
