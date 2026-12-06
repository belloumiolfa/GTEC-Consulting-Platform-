package GETEC.example.GTEC.DTOs.Settings.Request;

import GETEC.example.GTEC.Enums.RegistrationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GeneralSettings {
    private String copyright;
    private String siteEmail;
    private String supportEmail;
    private String description;
    private String phone;
    private RegistrationStatus allowRegistration;
    private List<String> addresses;

}
