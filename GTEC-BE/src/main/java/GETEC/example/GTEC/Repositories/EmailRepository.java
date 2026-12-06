package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Email;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmailRepository extends JpaRepository<Email, Long> {
}
