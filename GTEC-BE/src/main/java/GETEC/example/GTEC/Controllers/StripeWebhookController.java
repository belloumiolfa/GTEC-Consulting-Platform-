package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Cart.DeleteCartItemRequest;
import GETEC.example.GTEC.Enums.PaymentStatus;
import GETEC.example.GTEC.Services.CartServices;
import GETEC.example.GTEC.Services.CourseServices;
import GETEC.example.GTEC.Services.PaymentService;
import com.stripe.model.*;
import com.stripe.model.checkout.Session;
import com.stripe.net.ApiResource;
import com.stripe.net.Webhook;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/settings/webhooks/stripe")
public class StripeWebhookController {
    private final CourseServices courseServices;
    private final CartServices cartServices;
    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    private final PaymentService paymentService;
   /* @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String signature
    ) {

        System.out.println("🔥 Webhook endpoint hit");

        Event event;
        try {
            event = Webhook.constructEvent(payload, signature, webhookSecret);
        } catch (Exception e) {
            System.out.println("❌ Invalid Stripe signature");
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        System.out.println("📨 Event type = " + event.getType());

        if ("checkout.session.completed".equals(event.getType())) {

            EventDataObjectDeserializer deserializer =
                    event.getDataObjectDeserializer();

            Session session;

            Optional<StripeObject> stripeObject = deserializer.getObject();

            if (stripeObject.isPresent()) {
                session = (Session) stripeObject.get();
            } else {
                System.out.println("⚠️ Using raw JSON deserialization");
                session = ApiResource.GSON.fromJson(
                        deserializer.getRawJson(),
                        Session.class
                );
            }

            if (session == null) {
                System.out.println("❌ Session is null");
                return ResponseEntity.ok("ignored");
            }

            String studentId = session.getMetadata().get("studentId");
            String courseId  = session.getMetadata().get("courseId");

            if (studentId == null || courseId == null) {
                System.out.println("❌ Missing metadata");
                return ResponseEntity.ok("ignored");
            }

            paymentService.handlePaymentSuccess(
                    session.getId(),
                    session.getPaymentIntent(),
                    Long.valueOf(studentId),
                    Long.valueOf(courseId),
                    session.getAmountTotal(),
                    session.getCurrency(),
                    Locale.ENGLISH
            );

            System.out.println("✅ Payment saved");
        }

        // 🚨 ALWAYS RETURN 200
        return ResponseEntity.ok("ok");
    }
*/

    //This webhook handles successful Stripe Checkout payments. When a checkout.session.completed event is received,
    // it verifies the Stripe signature, reads the session metadata to identify the student and locale, and retrieves
    // all purchased line items from Stripe. The payment is saved once in the database, and the student is enrolled in
    // each purchased course. Finally, it returns a 200 response so Stripe knows the event was processed successfully.

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String signature
    ) {

        Event event;
        try {
            event = Webhook.constructEvent(payload, signature, webhookSecret);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }

        // Only handle successful checkout
        if (!"checkout.session.completed".equals(event.getType())) {
            return ResponseEntity.ok("ignored");
        }

        // Deserialize Stripe session safely
        Session session = event.getDataObjectDeserializer()
                .getObject()
                .map(obj -> (Session) obj)
                .orElseGet(() ->
                        ApiResource.GSON.fromJson(
                                event.getDataObjectDeserializer().getRawJson(),
                                Session.class
                        )
                );

        if (session == null) {
            return ResponseEntity.ok("ignored");
        }

        // ---- Metadata ----
        Map<String, String> metadata = session.getMetadata();

        String studentIdStr = metadata.get("studentId");
        String courseIdsStr = metadata.get("courseIds");
        String localeStr = metadata.get("locale");

        if (studentIdStr == null || courseIdsStr == null) {
            return ResponseEntity.ok("ignored");
        }

        Long studentId = Long.valueOf(studentIdStr);
        Locale locale = localeStr != null
                ? Locale.forLanguageTag(localeStr)
                : Locale.ENGLISH;

        try {
            // ---- Amounts (Stripe is source of truth) ----
            Long totalInCents = session.getAmountTotal();
            BigDecimal totalInEuros = BigDecimal.valueOf(totalInCents)
                    .divide(BigDecimal.valueOf(100), 2);

            // ---- Retrieve card brand from PaymentIntent ----
            PaymentIntent intent = PaymentIntent.retrieve(session.getPaymentIntent());
            Charge charge = Charge.retrieve(intent.getLatestCharge());
            String cardBrand = charge.getPaymentMethodDetails()
                    .getCard()
                    .getBrand()
                    .toUpperCase();

            // ---- Save payment (idempotent inside service) ----
            paymentService.handlePaymentSuccess(
                    session.getId(),
                    session.getPaymentIntent(),
                    studentId,
                    totalInCents,
                    totalInEuros,
                    session.getCurrency(),
                    cardBrand,
                    courseIdsStr,
                    locale
            );

            // ---- Enroll student in courses ----
            for (String courseIdStr : courseIdsStr.split(",")) {
                Long courseId = Long.valueOf(courseIdStr.trim());

                courseServices.enrollStudentInCourse(
                        studentId,
                        courseId,
                        locale
                );

            }
            List<Long> courseIds = Arrays.stream(courseIdsStr.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isBlank())
                    .map(Long::valueOf)
                    .toList();
            // ✅ delete purchased items from cart
            cartServices.deletePurchasedItemsFromActiveCart(studentId, courseIds);

            return ResponseEntity.ok("ok");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

}
