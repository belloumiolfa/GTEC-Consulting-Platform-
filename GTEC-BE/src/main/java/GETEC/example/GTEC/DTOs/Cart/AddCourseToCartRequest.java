package GETEC.example.GTEC.DTOs.Cart;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddCourseToCartRequest {
    @NotNull
    private Long courseId;
}