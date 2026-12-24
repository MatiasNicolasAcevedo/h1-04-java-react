package io.justina.server.services.impl;


import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import java.nio.charset.StandardCharsets;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private static final String TEAM_ADDRESS = "h104.justina@gmail.com";

    @Autowired
    private JavaMailSender javaMailSender;

    @Value("${spring.mail.username:}")
    private String account;

    public void sendHtmlEmail(String toEmail, String emailSubject, String emailBody) throws MessagingException {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setTo(toEmail);
            helper.setSubject(emailSubject);
            helper.setText(emailBody, true);
            // Mail servers reject a sender that is not the account that logs in
            String sender = account != null && account.contains("@") ? account : TEAM_ADDRESS;
            helper.setFrom(sender, "Justina\u2764\uFE0F");

            ClassPathResource logo = new ClassPathResource("images/Justina-logo.png");
            helper.addInline("logo", logo);

            javaMailSender.send(message);
        } catch (Exception e) {
            // Without its message, which can bring the address of the patient
            logger.warn("An email could not be sent: {}", e.getClass().getSimpleName());
        }

    }
}