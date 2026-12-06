package GETEC.example.GTEC.Validations.Annotation;

import GETEC.example.GTEC.Validations.Validator.UserCredentialsValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = UserCredentialsValidator.class)
@Target({ ElementType.TYPE })
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidUserCredentials {
    String message() default "Invalid email or password";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
