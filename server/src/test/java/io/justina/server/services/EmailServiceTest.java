package io.justina.server.services;

import io.justina.server.services.impl.EmailService;
import jakarta.mail.Part;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeMultipart;
import org.junit.jupiter.api.Test;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class EmailServiceTest {

    private final JavaMailSender sender = mock(JavaMailSender.class);
    private final EmailService emailService = new EmailService();

    @Test
    void sendHtmlEmail_saysItIsUtf8_soAccentsArriveWell() throws Exception {
        ReflectionTestUtils.setField(emailService, "javaMailSender", sender);
        MimeMessage message = new MimeMessage((Session) null);
        when(sender.createMimeMessage()).thenReturn(message);

        emailService.sendHtmlEmail("ana@example.com", "Contraseña de Núñez", "<p>Tu contraseña está lista, Núñez</p>");

        verify(sender).send(message);
        MimeMessage received = asReceived(message);
        Part html = htmlPart(received);
        assertThat(received.getHeader("Subject", null)).startsWithIgnoringCase("=?UTF-8?");
        assertThat(received.getSubject()).isEqualTo("Contraseña de Núñez");
        assertThat(html.getContentType()).containsIgnoringCase("charset=UTF-8");
        assertThat(html.getContent()).isEqualTo("<p>Tu contraseña está lista, Núñez</p>");
    }

    /** Written and read again, as it travels. */
    private static MimeMessage asReceived(MimeMessage message) throws Exception {
        message.saveChanges();
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        message.writeTo(bytes);
        return new MimeMessage(null, new ByteArrayInputStream(bytes.toByteArray()));
    }

    /** The first part at every level; the logo comes after. */
    private static Part htmlPart(Part part) throws Exception {
        return part.getContent() instanceof MimeMultipart parts ? htmlPart(parts.getBodyPart(0)) : part;
    }
}
