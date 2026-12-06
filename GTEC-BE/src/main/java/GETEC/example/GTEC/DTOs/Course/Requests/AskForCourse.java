package GETEC.example.GTEC.DTOs.Course.Requests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class AskForCourse {
    @NotBlank(message = "Le nom est obligatoire")
    private String name;

    @NotBlank(message = "L’email est obligatoire")
    @Email(message = "Format d’email invalide")
    private String email;

    @NotBlank(message = "Le numéro de téléphone est obligatoire")
    @Size(min = 8, max = 20, message = "Le numéro de téléphone doit contenir entre 8 et 20 caractères")
    private String phone;

    @NotBlank(message = "La description est obligatoire")
    private String description;

}
