package io.justina.server.data;

import io.justina.server.IntegrationTest;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

@IntegrationTest
@Transactional
class ExampleUsersIT {

    @Autowired
    private UserRepository userRepository;

    @Test
    void exampleUsers_haveADocumentThatTheFormsAccept() {
        assertThat(userRepository.findAll())
                .filteredOn(user -> user.getEmail().matches("(admin|doctor)\\d@.*|(juan|maria|carlos|ana|jose)@patient\\.com"))
                .hasSize(15)
                .allSatisfy(user -> assertThat(user.getDocument().getDocumentNumber()).matches("\\d{8}"));
    }
}
