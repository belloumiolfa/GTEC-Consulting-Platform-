package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Settings.Request.GeneralSettings;
import GETEC.example.GTEC.DTOs.Settings.Request.SocialSettings;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Entities.SettingSocial;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Locale;

public interface SettingServices {
    Success addGeneralSettings(GeneralSettings generalSettings, Locale locale);

    Success restGeneralSettings(GeneralSettings generalSettings, Locale locale);

    Success getGeneralSettings(Locale locale);


    Success updateSocialSettings(SocialSettings socialSettings, Locale locale);

    Success resetSocialSettings(SocialSettings socialSettings, Locale locale);

    Success getSocialSettings(Locale locale);

    Success uploadSettingImages(List<MultipartFile> files, Locale locale);

    Success getSettingImages(Locale locale);

    Success deleteSettingImage(String imageUrl, Locale locale);
}
