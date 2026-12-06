package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Cart;
import GETEC.example.GTEC.Entities.Student;
import GETEC.example.GTEC.Enums.CartStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    // Find the student's active cart (if it exists)
    Optional<Cart> findByStudentAndStatus(Student student, CartStatus status);
}
