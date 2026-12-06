package GETEC.example.GTEC.DTOs.Settings.Response;

import GETEC.example.GTEC.Enums.RegistrationStatus;

import java.util.List;

public class GeneralSettingsResponse {
    private Long id;
    private String copyright;
    private String siteEmail;
    private String supportEmail;
    private String description;
    private String phone;
    private RegistrationStatus allowRegistration;
    private List<String> addresses;
}
