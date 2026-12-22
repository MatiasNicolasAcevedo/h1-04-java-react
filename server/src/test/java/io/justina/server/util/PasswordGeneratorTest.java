package io.justina.server.util;

import io.justina.server.dtos.request.LoginRequestDTO;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.Test;
import org.springframework.web.util.HtmlUtils;

import java.util.List;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

class PasswordGeneratorTest {

    private static final int SAMPLES = 10_000;

    private final List<String> passwords = Stream.generate(PasswordGenerator::generate).limit(SAMPLES).toList();

    @Test
    void generate_isAcceptedByTheLogin() {
        try (ValidatorFactory factory = Validation.buildDefaultValidatorFactory()) {
            Validator validator = factory.getValidator();

            assertThat(passwords).allSatisfy(password ->
                    assertThat(validator.validate(new LoginRequestDTO("new@example.com", password))).isEmpty());
        }
    }

    @Test
    void generate_returns16Characters() {
        assertThat(passwords).allSatisfy(password -> assertThat(password).hasSize(16));
    }

    @Test
    void generate_doesNotRepeat() {
        assertThat(passwords).doesNotHaveDuplicates();
    }

    @Test
    void generate_isReadTheSameInsideAnHtmlEmail() {
        assertThat(passwords).allSatisfy(password -> assertThat(HtmlUtils.htmlEscape(password)).isEqualTo(password));
    }
}
