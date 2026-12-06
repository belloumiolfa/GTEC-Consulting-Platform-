package GETEC.example.GTEC;

import GETEC.example.GTEC.Entities.Account;
import GETEC.example.GTEC.Entities.Setting;
import GETEC.example.GTEC.Entities.User;
import GETEC.example.GTEC.Enums.RegistrationStatus;
import GETEC.example.GTEC.Enums.Role;
import GETEC.example.GTEC.Repositories.SettingRepository;
import GETEC.example.GTEC.Repositories.UserRepository;
import GETEC.example.GTEC.Repositories.AccountRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DefaultAdminInitializer {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final SettingRepository settingRepository;

    @PostConstruct
    public void initDefaults() {
        createDefaultSettings();
        createDefaultAdmin();
    }

    private void createDefaultSettings() {
        // Check if settings already exist
        if (settingRepository.count() == 0) {

            Setting settings = Setting.builder()
                    .copyright("© 2025 GETEC Consulting")
                    .siteEmail("dg@gtec.com.tn")
                    .description(
                            "Une plateforme de formation en ligne pensée pour tous les profils — particuliers ou entreprises " +
                                    "— dédiée à l’apprentissage et à la montée en compétences."
                    )
                    .phone("+216 71 750 902")
                    .allowRegistration(RegistrationStatus.ENABLED)
                    .build();

            settingRepository.save(settings);

            System.out.println("✔ Default website settings created.");
        } else {
            System.out.println("ℹ Website settings already exist. No defaults applied.");
        }
    }

    private void createDefaultAdmin() {
        String email = "superadmin@getec.com";

        if (userRepository.findByEmail(email).isEmpty()) {
            User superAdmin = User.builder()
                    .email(email)
                    .username("superadmin")
                    .password(passwordEncoder.encode("SuperSecure123!")) // never store plain passwords
                    .enabled(true)
                    .roles(Set.of(Role.SUPER_ADMIN, Role.ADMIN))
                    .build();

            superAdmin = userRepository.save(superAdmin);

            Account adminAccount = Account.builder()
                    .firstName("Super")
                    .lastName("Admin")
                    .gender("OTHER")
                    .birthDate(LocalDate.of(1990, 1, 1))
                    .locale("en-US")
                    .user(superAdmin)
                    .build();

            accountRepository.save(adminAccount);

            System.out.println("✔ Default super admin created.");
        } else {
            System.out.println("ℹ Super admin already exists. No defaults applied.");
        }
    }
}
