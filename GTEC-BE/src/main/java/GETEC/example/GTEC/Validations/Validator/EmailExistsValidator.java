package GETEC.example.GTEC.Validations.Validator;

import GETEC.example.GTEC.Repositories.UserRepository;
import GETEC.example.GTEC.Validations.Annotation.EmailExists;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.stereotype.Component;

@Component
public class EmailExistsValidator implements ConstraintValidator<EmailExists, String> {
    private final UserRepository userRepository;
    public EmailExistsValidator(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    @Override
    public boolean isValid(String email, ConstraintValidatorContext context) {
        return !userRepository.existsByEmail(email);

    }
}
