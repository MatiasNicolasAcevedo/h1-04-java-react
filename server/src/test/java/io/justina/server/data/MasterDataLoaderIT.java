package io.justina.server.data;

import io.justina.server.IntegrationTest;
import io.justina.server.entities.User;
import io.justina.server.repositories.AppointmentRepository;
import io.justina.server.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

/** With ddl-auto=update the data survives a restart, and the examples must not come back over it. */
@IntegrationTest
@Transactional
class MasterDataLoaderIT {

    @Autowired
    private MasterDataLoader loader;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Test
    void aRestart_doesNotUndoWhatPeopleChanged() throws Exception {
        long users = userRepository.count();
        User juan = userRepository.findByEmail("juan@patient.com").orElseThrow();
        juan.setEmail("juan.new@example.com");
        userRepository.saveAndFlush(juan);
        appointmentRepository.deleteAllInBatch();

        loader.run();

        assertThat(users).isPositive();
        assertThat(userRepository.count()).isEqualTo(users);
        assertThat(userRepository.existsByEmail("juan@patient.com")).isFalse();
        assertThat(appointmentRepository.count()).isZero();
    }
}
