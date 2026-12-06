package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.Account;
import GETEC.example.GTEC.Entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {
    Account findByUser(User user);

    Optional<Account> findByUserId(Long id);
}
