package io.justina.server.config.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.justina.server.entities.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.security.Key;
import java.util.Date;
import java.util.Optional;

@Service
public class JwtService {

    /**
     * Every start recreates the database (ddl-auto=create-drop) and may give a known id to someone else, so
     * tokens issued before it are rejected. Remove this check once the data survives a restart.
     */
    private final Date startedAt = new Date();

    @Value("${SECRET}")
    private String SECRET_KEY;

    /** The token identifies the user by id: unlike the email, it never changes nor moves to another account. */
    public String getToken(User user) {
        return Jwts
                .builder()
                .setSubject(user.getId().toString())
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis()+1000*60*60*2))
                .signWith(getKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /** The id of the user the token was issued to, or empty if the token is not valid. */
    public Optional<Long> getUserId(String token) {
        Key key = getKey();
        try {
            Claims claims = Jwts
                    .parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
            if (claims.getIssuedAt() == null || claims.getIssuedAt().before(startedAt)) {
                return Optional.empty();
            }
            return Optional.of(Long.valueOf(claims.getSubject()));
        } catch (JwtException | IllegalArgumentException | ClassCastException e) {
            // IllegalArgument: empty token, or a subject that is not an id. ClassCast: the header is not a JSON object
            return Optional.empty();
        }
    }

    private Key getKey() {
        byte[] keyBytes= Decoders.BASE64.decode(SECRET_KEY);
        return Keys.hmacShaKeyFor(keyBytes);
    }

}
