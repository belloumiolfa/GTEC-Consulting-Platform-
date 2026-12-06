package GETEC.example.GTEC.Validations.Validator;

import GETEC.example.GTEC.Entities.User;
import GETEC.example.GTEC.Repositories.UserRepository;
import GETEC.example.GTEC.Validations.Annotation.CurrentPassword;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CurrentPasswordValidator implements ConstraintValidator<CurrentPassword, String> {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public boolean isValid(String rawCurrentPassword, ConstraintValidatorContext context) {
        if (rawCurrentPassword == null || rawCurrentPassword.isBlank()) {
            // let @NotBlank handle this
            return true;
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            // no authenticated user → fail validation
            return false;
        }

        String usernameOrEmail = auth.getName();
        User user = userRepository.findByEmail(usernameOrEmail)
                .orElse(null);

        if (user == null || user.getPassword() == null) {
            return false;
        }

        return passwordEncoder.matches(rawCurrentPassword, user.getPassword());
    }
}
