package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.Configuration.Utils.JwtUtil;
import GETEC.example.GTEC.Entities.Account;
import GETEC.example.GTEC.Entities.User;
import GETEC.example.GTEC.Repositories.EmailRepository;
import GETEC.example.GTEC.Services.EmailServices;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.MessageSource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.util.Base64;
import java.util.Locale;

@Service @RequiredArgsConstructor
public class EmailImplementation implements EmailServices {
    @Autowired
    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final EmailRepository emailRepository;
    private final JwtUtil jwtUtil;
    private final MessageSource messageSource;

    @Value("${spring.mail.username}")
    @Autowired
    private String username;

    @Value("${spring.domain.link.backend}")
    @Autowired
    private String backendUrl;

    @Value("${spring.domain.link.frontend}")
    @Autowired
    private String link;

    @Override
    public void sendVerificationEmail(User user, String code, Locale locale) throws IOException {

        // Prepare Thymeleaf context
        Context context = new Context();
        context.setVariable("code", code );
        // String base64Logo = convertImageToBase64("images/logo.png");  // Provide the correct path
        context.setVariable("logoBase64", "http://localhost:8081/images/logo.png");

        // Process the HTML template with the context
        String body = templateEngine.process("verify-email-" + locale.getLanguage(), context); // Make sure this template exists

        try {

            // Create MIME email
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom("notification@artemico.com");
            helper.setTo(user.getEmail());
            helper.setSubject(messageSource.getMessage("email.validation.subject", null, locale));
            helper.setText(body, true);

            // Send the email
            mailSender.send(mimeMessage);

        } catch (MessagingException e) {
            throw new RuntimeException(messageSource.getMessage("email.validation.failed", null, locale), e);
        }

    }

    @Override
    public void sendResetPasswordEmail(String fullName, String email, Locale locale, String jwt) throws IOException {
        // Generate reset link
        String resetLink = link +"reset-password/"+ jwt;  // Make sure 'link' is properly injected

        // Prepare Thymeleaf context
        Context context = new Context();
        context.setVariable("name", fullName);
        context.setVariable("resetLink", resetLink);

        // Process the HTML template with the context
        String body = templateEngine.process("reset-password-" + locale.getLanguage(), context);

        try {

            // Create MIME email
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom(username);
            helper.setTo(email);
            helper.setSubject(messageSource.getMessage("email.reset.password.subject", null, locale));
            helper.setText(body, true);

            // Send the email
            mailSender.send(mimeMessage);

        } catch (MessagingException e) {
            throw new RuntimeException(messageSource.getMessage("email.reset.password.failed", null, locale), e);
        }

    }

    private String convertImageToBase64(String imagePath) throws IOException {
        try {
            // Load image file
            File file = new ClassPathResource(imagePath).getFile();
            byte[] fileContent = Files.readAllBytes(file.toPath());
            return Base64.getEncoder().encodeToString(fileContent);  // Return Base64-encoded image
        } catch (IOException e) {
            e.printStackTrace();
            return null;
        }
    }

}
