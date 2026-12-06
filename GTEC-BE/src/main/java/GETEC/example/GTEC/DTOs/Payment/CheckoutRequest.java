package GETEC.example.GTEC.DTOs.Payment;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutRequest {
    private Long studentId;
    private String email;

    // ✅ PANIER COMPLET
    private List<CheckoutItem> items;
}
