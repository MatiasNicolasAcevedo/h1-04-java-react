package io.justina.server.config.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.justina.server.entities.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.util.Date;
import java.util.Optional;

@Service
public class JwtService {

    /**
     * When every start recreates the database (ddl-auto=create-drop) a known id may be someone else's afterwards, so
     * tokens issued before it are rejected. When the data survives a restart, so do the sessions.
     */
    private final Date validSince;

    public JwtService(@Value("${spring.jpa.hibernate.ddl-auto}") String ddlAuto) {
        validSince = ddlAuto.startsWith("create") ? new Date() : new Date(0);
    }

    @Value("${SECRET}")
    private String SECRET_KEY;

    /** The token identifies the user by id: unlike the email, it never changes nor moves to another account. */
    public String getToken(User user) {
        return Jwts
                .builder()
                .subject(user.getId().toString())
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis()+1000*60*60*2))
                .signWith(getKey(), Jwts.SIG.HS256)
                .compact();
    }

    /** The id of the user the token was issued to, or empty if the token is not valid. */
    public Optional<Long> getUserId(String token) {
        SecretKey key = getKey();
        try {
            Claims claims = Jwts
                    .parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            if (claims.getIssuedAt() == null || claims.getIssuedAt().before(validSince)) {
                return Optional.empty();
            }
            return Optional.of(Long.valueOf(claims.getSubject()));
        } catch (JwtException | IllegalArgumentException | ClassCastException e) {
            // IllegalArgument: empty token, or a subject that is not an id. ClassCast: the header is not a JSON object
            return Optional.empty();
        }
    }

    private SecretKey getKey() {
        byte[] keyBytes= Decoders.BASE64.decode(SECRET_KEY);
        return Keys.hmacShaKeyFor(keyBytes);
    }

}
