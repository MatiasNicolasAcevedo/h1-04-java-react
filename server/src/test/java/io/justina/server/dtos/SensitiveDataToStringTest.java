package io.justina.server.dtos;

import io.justina.server.dtos.request.LoginRequestDTO;
import io.justina.server.dtos.request.RegisterRequestDTO;
import io.justina.server.dtos.request.UpdatePasswordRequestDTO;
import io.justina.server.dtos.response.LoginResponseDTO;
import io.justina.server.entities.User;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

/** Anything that logs these objects (Spring does, in DEBUG) must not reveal credentials. */
class SensitiveDataToStringTest {

    private static final String SECRET = "Secret2026@";

    static Stream<Object> objectsWithASecret() {
        return Stream.of(
                LoginRequestDTO.builder().password(SECRET).build(),
                RegisterRequestDTO.builder().password(SECRET).build(),
                new UpdatePasswordRequestDTO(SECRET),
                LoginResponseDTO.builder().token(SECRET).build(),
                User.builder().password(SECRET).build());
    }

    @ParameterizedTest
    @MethodSource("objectsWithASecret")
    void toString_doesNotRevealTheSecret(Object object) {
        assertThat(object.toString()).doesNotContain(SECRET);
    }
}
