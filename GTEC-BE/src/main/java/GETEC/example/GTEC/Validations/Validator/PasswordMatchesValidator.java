package GETEC.example.GTEC.Validations.Validator;

import GETEC.example.GTEC.DTOs.User.PasswordCarrier;
import GETEC.example.GTEC.Validations.Annotation.PasswordMatches;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class PasswordMatchesValidator implements ConstraintValidator<PasswordMatches, PasswordCarrier> {
    @Override
    public boolean isValid(PasswordCarrier dto, ConstraintValidatorContext context) {
        return dto.getPassword().equals(dto.getConfirmPassword());
    }
}
