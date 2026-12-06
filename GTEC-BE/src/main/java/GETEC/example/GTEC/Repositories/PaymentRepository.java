package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    boolean existsByStripeSessionId(String stripeSessionId);
    Optional<Payment> findByStripePaymentIntentId(String paymentIntentId);
    //List<Payment> findByStudentIdOrderByCreatedAtDesc(Long studentId);

    @Query("""
    SELECT DISTINCT p FROM Payment p
    LEFT JOIN FETCH p.paymentCourses pc
    LEFT JOIN FETCH pc.course
    WHERE p.studentId = :studentId
    ORDER BY p.createdAt DESC
""")
    List<Payment> findByStudentIdOrderByCreatedAtDesc(@Param("studentId") Long studentId);

    @Query("""
    SELECT DISTINCT p FROM Payment p
    LEFT JOIN FETCH p.paymentCourses pc
    LEFT JOIN FETCH pc.course
    ORDER BY p.createdAt DESC
""")
    List<Payment> findAllCreatedAtDesc();
}
