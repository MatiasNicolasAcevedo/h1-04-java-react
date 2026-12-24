package io.justina.server.config.jwt;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;

/** Whether a session survives a restart depends on whether the data does. */
class JwtServiceTest {

    private static final String SECRET = "dGVzdC1vbmx5LXNpZ25pbmcta2V5LW5ldmVyLXVzZS1pdC1hbnl3aGVyZQ==";

    @Test
    void tokenFromBeforeTheStart_isValid_whenTheDataIsKept() {
        assertThat(service("update").getUserId(tokenIssuedAMinuteAgo())).contains(7L);
    }

    @Test
    void tokenFromBeforeTheStart_isRejected_whenTheDatabaseIsRecreated() {
        assertThat(service("create-drop").getUserId(tokenIssuedAMinuteAgo())).isEmpty();
    }

    private static JwtService service(String ddlAuto) {
        JwtService service = new JwtService(ddlAuto);
        ReflectionTestUtils.setField(service, "SECRET_KEY", SECRET);
        return service;
    }

    private static String tokenIssuedAMinuteAgo() {
        Instant now = Instant.now();
        return Jwts.builder().subject("7")
                .issuedAt(Date.from(now.minusSeconds(60)))
                .expiration(Date.from(now.plusSeconds(3600)))
                .signWith(Keys.hmacShaKeyFor(Decoders.BASE64.decode(SECRET)))
                .compact();
    }
}
