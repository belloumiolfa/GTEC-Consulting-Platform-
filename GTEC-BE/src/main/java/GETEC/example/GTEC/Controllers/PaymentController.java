package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Payment.CheckoutRequest;
import GETEC.example.GTEC.DTOs.Payment.StudentPaymentDto;
import GETEC.example.GTEC.DTOs.Statistics.AboutStat;
import GETEC.example.GTEC.Enums.PaymentStatus;
import GETEC.example.GTEC.Services.PaymentService;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import com.stripe.param.checkout.SessionCreateParams;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cglib.core.Local;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/payments")
public class PaymentController {
  //  @Value("${stripe.webhook.secret}")
 //   private String webhookSecret;
    private final PaymentService paymentService;

    @PostMapping("/checkout")
    public Map<String, String> checkout(@RequestBody CheckoutRequest req, Locale locale)
            throws Exception {
        String url = paymentService.createCheckoutSession(req, locale);
        return Map.of("url", url);
    }
    @GetMapping("/list/{studentId}")
    public ResponseEntity<List<StudentPaymentDto>> getPayment(
            @PathVariable Long studentId, Locale locale) {
        List<StudentPaymentDto> response = paymentService.getPaymentsForStudent(studentId, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/list")
    public ResponseEntity<List<StudentPaymentDto>> getAllPayment(Locale locale) {
        List<StudentPaymentDto> response = paymentService.getPayments(locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

 /*   @PostMapping("/stripe")
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String signature, Locale locale
    ) throws Exception {

        Event event = Webhook.constructEvent(
                payload,
                signature,
                webhookSecret
        );

        switch (event.getType()) {

            case "checkout.session.completed" -> {
                Session session = (Session) event.getDataObjectDeserializer()
                        .getObject().orElseThrow();

                paymentService.handlePaymentSuccess(
                        session.getId(),
                        session.getPaymentIntent(),
                        Long.valueOf(session.getMetadata().get("studentId")),
                        Long.valueOf(session.getMetadata().get("courseId")),
                        session.getAmountTotal(),
                        session.getCurrency(),
                        locale
                );
            }

            case "payment_intent.payment_failed" -> {
                PaymentIntent pi = (PaymentIntent) event
                        .getDataObjectDeserializer()
                        .getObject().orElseThrow();

                paymentService.handlePaymentFailure(
                        pi.getId(),
                        PaymentStatus.FAILED
                );
            }

            case "checkout.session.expired" -> {
                Session session = (Session) event
                        .getDataObjectDeserializer()
                        .getObject().orElseThrow();

                paymentService.handlePaymentFailure(
                        session.getPaymentIntent(),
                        PaymentStatus.CANCELED
                );
            }
        }

        return ResponseEntity.ok("ok");
    }
    */

}
