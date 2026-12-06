package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Payment.CheckoutRequest;
import GETEC.example.GTEC.DTOs.Payment.StudentPaymentDto;
import GETEC.example.GTEC.Enums.PaymentStatus;
import org.springframework.cglib.core.Local;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

public interface PaymentService {
    String createCheckoutSession(CheckoutRequest request, Locale locale);


    // ✅ PAYMENT SUCCESS (WEBHOOK)
    void handlePaymentSuccess(
            String sessionId,
            String paymentIntentId,
            Long studentId,
            Long amount,
            BigDecimal amountEuro,
            String currency,
            String mode,
            String courseIdsCsv ,
            Locale locale
    );

    void handlePaymentFailure(
            String paymentIntentId,
            PaymentStatus status
    );

    void markAsRefunded(String paymentIntentId);
    List<StudentPaymentDto> getPaymentsForStudent(Long studentId, Locale locale);
    List<StudentPaymentDto> getPayments(Locale locale);

}
