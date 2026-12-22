package io.justina.server;

import io.justina.server.services.impl.EmailService;
import io.justina.server.util.ServerWakeUpScheduler;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Full application with its seed data against a real PostgreSQL, called through MockMvc.
 * Use it on every *IT class: sharing the same configuration lets Spring reuse the context and the container.
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
@MockBean(ServerWakeUpScheduler.class) // It calls the production server on startup (T-013)
@MockBean(EmailService.class) // No real emails: autowire it to check what was sent
public @interface IntegrationTest {
}
