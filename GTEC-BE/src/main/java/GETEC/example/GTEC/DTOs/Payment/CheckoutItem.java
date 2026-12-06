package GETEC.example.GTEC.DTOs.Payment;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor

public class CheckoutItem {
    private Long courseId;
    private String courseTitle;
    private Long price;         // cents
    private int quantity;       // usually 1
    private String imageUrl;
}
