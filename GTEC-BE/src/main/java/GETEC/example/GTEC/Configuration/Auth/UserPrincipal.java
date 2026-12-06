package GETEC.example.GTEC.Configuration.Auth;

import GETEC.example.GTEC.Entities.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.stream.Collectors;
@Data
@Builder
@NoArgsConstructor(force = true)
@AllArgsConstructor
public class UserPrincipal implements UserDetails {
    private final User user;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return user.getRoles().stream()
                .map(role -> new SimpleGrantedAuthority("ROLE_" + role))
                .collect(Collectors.toList());
    }
    @Override
    public String getPassword() {
        return user.getPassword();
    }
    @Override
    public String getUsername() {
        return user.getEmail();
    }


    // This lets you expire a user account after a certain date.
    //return user.getExpiryDate().isAfter(LocalDate.now());
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }


    // Lock a user after too many failed login attempts.
    //return !user.isLocked();
    //return user.getFailedLoginAttempts() < 5;
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    // Force a user to reset their password after X days
    //return user.getLastPasswordResetDate().isAfter(LocalDate.now().minusDays(90));
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }


    @Override
    public boolean isEnabled() {
        return user.isEnabled();
    }

    public User getUser() {
        return user;
    }

}
