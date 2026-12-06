package GETEC.example.GTEC.Validations.Validator;

import GETEC.example.GTEC.DTOs.Auth.Credentials;
import GETEC.example.GTEC.Entities.User;
import GETEC.example.GTEC.Repositories.UserRepository;
import GETEC.example.GTEC.Validations.Annotation.ValidUserCredentials;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Optional;

@Component
public class UserCredentialsValidator implements ConstraintValidator<ValidUserCredentials, Credentials> {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private MessageSource messageSource;

    @Override
    public boolean isValid(Credentials credentials, ConstraintValidatorContext context) {
        boolean isValid = true;

        context.disableDefaultConstraintViolation(); // We'll add custom errors

        Locale locale = LocaleContextHolder.getLocale();

        Optional<User> optionalUser = userRepository.findByEmail(credentials.getEmail());
        if (optionalUser.isEmpty()) {
            context.buildConstraintViolationWithTemplate(
                    messageSource.getMessage("auth.email.notfound", null, locale)
            ).addPropertyNode("email").addConstraintViolation();
            isValid = false;
        } else {
            User user = optionalUser.get();
            if (!passwordEncoder.matches(credentials.getPassword(), user.getPassword())) {
                context.buildConstraintViolationWithTemplate(
                        messageSource.getMessage("auth.password.invalid", null, locale)
                ).addPropertyNode("password").addConstraintViolation();
                isValid = false;
            }
        }

        return isValid;
    }
}
