package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.DTOs.Payment.CheckoutItem;
import GETEC.example.GTEC.DTOs.Payment.CheckoutRequest;
import GETEC.example.GTEC.DTOs.Payment.StudentPaymentDto;
import GETEC.example.GTEC.Entities.Course;
import GETEC.example.GTEC.Entities.Payment;
import GETEC.example.GTEC.Entities.PaymentCourse;
import GETEC.example.GTEC.Enums.PaymentStatus;
import GETEC.example.GTEC.Repositories.CourseRepository;
import GETEC.example.GTEC.Repositories.PaymentRepository;
import GETEC.example.GTEC.Services.CourseServices;
import GETEC.example.GTEC.Services.PaymentService;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentImplementation implements PaymentService {
    private final PaymentRepository paymentRepository;
    private final CourseRepository courseRepository;

    @Value("${spring.domain.link.frontend}")
    private String frontendBaseUrl;

    @Value("${app.frontend.payment-success}")
    private String paymentSuccessPath;

    @Value("${app.frontend.payment-cancel}")
    private String paymentCancelPath;

    // 🔹 CREATE CHECKOUT
  /*  @Override
    public String createCheckoutSession(CheckoutRequest req,Locale locale) {
        try {
            SessionCreateParams params =
                    SessionCreateParams.builder()
                            .setMode(SessionCreateParams.Mode.PAYMENT)
                            .setCustomerEmail(req.getEmail())

                            // ✅ PASS LOCALE HERE
                            .putMetadata("locale", locale.getLanguage())  // "fr" / "en"

                            .setSuccessUrl(frontendBaseUrl + paymentSuccessPath)
                            .setCancelUrl(frontendBaseUrl + paymentCancelPath)

                            .putMetadata("studentId", req.getStudentId().toString())
                            .putMetadata("courseId", req.getCourseId().toString())

                            .addLineItem(
                                    SessionCreateParams.LineItem.builder()
                                            .setQuantity(1L)
                                            .setPriceData(
                                                    SessionCreateParams.LineItem.PriceData.builder()
                                                            .setCurrency("eur")
                                                            .setUnitAmount(req.getPrice().longValue())
                                                            .setProductData(
                                                                    SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                            .setName(req.getCourseTitle())
                                                                            .build()
                                                            )
                                                            .build()
                                            )
                                            .build()
                            )
                            .build();

            Session session = Session.create(params);
            return session.getUrl();

        } catch (Exception e) {
            throw new RuntimeException("Stripe checkout creation failed", e);
        }
    }
*/


    @Override
    public String createCheckoutSession(CheckoutRequest req, Locale locale) {

        if (req.getItems() == null || req.getItems().isEmpty()) {
            throw new IllegalArgumentException("Checkout items cannot be empty");
        }

        try {
            SessionCreateParams.Builder builder =
                    SessionCreateParams.builder()
                            .setMode(SessionCreateParams.Mode.PAYMENT)
                            .setCustomerEmail(req.getEmail())

                            // 🌍 locale via metadata
                            .putMetadata("locale", locale.getLanguage())
                            .putMetadata("studentId", req.getStudentId().toString())

                            .setSuccessUrl(frontendBaseUrl + paymentSuccessPath)
                            .setCancelUrl(frontendBaseUrl + paymentCancelPath);
            int index = 0;

            // ADD ALL CART ITEMS
            // Stripe calculates it automatically from the list of line_items
            for (CheckoutItem item : req.getItems()) {

                builder.putMetadata(
                        "courseIds",
                        req.getItems().stream()
                                .map(x -> x.getCourseId().toString())
                                .collect(Collectors.joining(","))
                );


                builder.addLineItem(
                        SessionCreateParams.LineItem.builder()
                                .setQuantity((long) item.getQuantity())
                                .setPriceData(
                                        SessionCreateParams.LineItem.PriceData.builder()
                                                .setCurrency("eur")
                                                .setUnitAmount(item.getPrice())
                                                .setProductData(
                                                        SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                .setName(item.getCourseTitle())
                                                                .addImage(item.getImageUrl()) // ✅ IMAGE URL (HTTPS)
                                                              //  .putMetadata("courseId_" + index, item.getCourseId().toString())
                                                                .build()
                                                )
                                                .build()
                                )
                                .build()
                );
            }

            Session session = Session.create(builder.build());
            return session.getUrl();

        } catch (Exception e) {
            throw new RuntimeException("Stripe checkout creation failed", e);
        }
    }

    // ✅ PAYMENT SUCCESS (WEBHOOK)
    @Override
    @Transactional
    public void handlePaymentSuccess(
            String sessionId,
            String paymentIntentId,
            Long studentId,
            Long amount,
            BigDecimal amountEuro,
            String currency,
            String mode,
            String courseIdsCsv,
            Locale locale
    ) {

        // 🛡️ Idempotence
        if (paymentRepository.existsByStripeSessionId(sessionId)) {
            return;
        }

        if (courseIdsCsv == null || courseIdsCsv.isBlank()) {
            throw new IllegalArgumentException("courseIdsCsv is required");
        }

        List<Long> courseIds = Arrays.stream(courseIdsCsv.split(","))
                .map(String::trim)
                .map(Long::valueOf)
                .toList();

        List<Course> courses = courseRepository.findAllById(courseIds);

        if (courses.size() != courseIds.size()) {
            throw new IllegalStateException("Some courses were not found");
        }

        Payment payment = Payment.builder()
                .stripeSessionId(sessionId)
                .stripePaymentIntentId(paymentIntentId)
                .studentId(studentId)
                .amount(amount)
                .amountEuro(amountEuro)
                .currency(currency)
                .mode(mode)
                .status(PaymentStatus.PAID)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        List<PaymentCourse> paymentCourses = new ArrayList<>();

        for (Course course : courses) {

            PaymentCourse pc = new PaymentCourse();
            pc.setPayment(payment);
            pc.setCourse(course);
            pc.setPriceAtPurchase(course.getPrice());
            pc.setDiscountAtPurchase(course.getDiscount());

            paymentCourses.add(pc);
        }

        payment.setPaymentCourses(paymentCourses);

        paymentRepository.save(payment);
    }


    // ❌ FAILED / CANCELED
    @Override
    @Transactional
    public void handlePaymentFailure(String paymentIntentId, PaymentStatus status) {
        paymentRepository.findByStripePaymentIntentId(paymentIntentId)
                .ifPresent(payment -> {
                    payment.setStatus(status);
                    payment.setUpdatedAt(Instant.now());
                });
    }

    // 🔁 REFUND
    @Override
    @Transactional
    public void markAsRefunded(String paymentIntentId) {
        paymentRepository.findByStripePaymentIntentId(paymentIntentId)
                .ifPresent(payment -> {
                    payment.setStatus(PaymentStatus.REFUNDED);
                    payment.setUpdatedAt(Instant.now());
                });
    }
    @Override
    public List<StudentPaymentDto> getPaymentsForStudent(Long studentId, Locale locale) {

        if (studentId == null) {
            return List.of();
        }

        List<Payment> payments =
                paymentRepository.findByStudentIdOrderByCreatedAtDesc(studentId);

        return payments.stream().map(payment -> {

            // 🔹 Collect all course titles for this payment
            String courseNames = payment.getPaymentCourses().stream()
                    .map(pc -> pc.getCourse().getTitle())
                    .collect(Collectors.joining(", "));
            return StudentPaymentDto.builder()
                    .paymentId(payment.getId())
                    .date(payment.getCreatedAt())
                    .courseName(
                            courseNames.isEmpty() ? "Unknown course" : courseNames
                    )
                    .paymentMethod(payment.getMode())
                    .status(payment.getStatus().name())
                    .total(payment.getAmountEuro())
                    .refundable(payment.getStatus() == PaymentStatus.PAID)
                    .build();

        }).toList();
    }

    @Override
    public List<StudentPaymentDto> getPayments(Locale locale) {

        List<Payment> payments =
                paymentRepository.findAllCreatedAtDesc();

        return payments.stream().map(payment -> {

            String courseNames = payment.getPaymentCourses() == null
                    ? ""
                    : payment.getPaymentCourses().stream()
                    .map(pc -> pc.getCourse())
                    .filter(Objects::nonNull)
                    .map(Course::getTitle)
                    .collect(Collectors.joining(", "));

            return StudentPaymentDto.builder()
                    .paymentId(payment.getId())
                    .date(payment.getCreatedAt())
                    .courseName(
                            courseNames.isEmpty() ? "Unknown course" : courseNames
                    )
                    .paymentMethod(payment.getMode())
                    .status(payment.getStatus().name())
                    .total(payment.getAmountEuro())
                    .refundable(payment.getStatus() == PaymentStatus.PAID)
                    .build();

        }).toList();
    }


}


