package GETEC.example.GTEC.DTOs.Payment;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class StudentPaymentDto {

    private Long paymentId;

    private Instant date;          // Date
    private String courseName;     // Course name
    private String paymentMethod;  // Stripe
    private String status;         // PAID / REFUNDED / FAILED
    private BigDecimal total;      // Euros

    // Optional actions
    private boolean refundable;
}
