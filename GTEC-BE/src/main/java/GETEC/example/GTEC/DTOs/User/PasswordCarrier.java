package GETEC.example.GTEC.DTOs.User;

import GETEC.example.GTEC.Validations.Annotation.PasswordMatches;
import GETEC.example.GTEC.Validations.Annotation.ValidPassword;
import GETEC.example.GTEC.Validations.SequenceValidation;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@PasswordMatches( groups = SequenceValidation.Advanced.class)

public interface PasswordCarrier {
    String getPassword();
    String getConfirmPassword();



}
