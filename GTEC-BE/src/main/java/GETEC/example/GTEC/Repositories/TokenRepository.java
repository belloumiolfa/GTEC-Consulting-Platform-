package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Token;
import GETEC.example.GTEC.Entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TokenRepository extends JpaRepository<Token, Long> {
    Optional<Token> findByUser(User user);

    Optional<Token> findByToken(String token);
}
