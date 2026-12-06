package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Review;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {
}
