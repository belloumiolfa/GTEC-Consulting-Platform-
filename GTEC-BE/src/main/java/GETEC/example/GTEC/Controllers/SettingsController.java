package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Settings.Request.GeneralSettings;
import GETEC.example.GTEC.DTOs.Settings.Request.SocialSettings;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Services.SettingServices;
import GETEC.example.GTEC.Validations.SequenceValidation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
@Validated

public class SettingsController {
    private final SettingServices settingServices;

    @PutMapping("/general")
    public ResponseEntity<Success> addGeneralSettings(
            @Validated(SequenceValidation.Ordered.class) @RequestBody GeneralSettings generalSettings,
            Locale locale) {
        Success response = settingServices.addGeneralSettings(generalSettings, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }
    @PutMapping("/general/reset")
    public ResponseEntity<Success> restGeneralSettings(
            @Validated(SequenceValidation.Ordered.class) @RequestBody GeneralSettings generalSettings,
            Locale locale) {
        Success response = settingServices.restGeneralSettings(generalSettings, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/general")
    public ResponseEntity<Success> getGeneralSettings(
            @Validated(SequenceValidation.Ordered.class)
            Locale locale) {
        Success response = settingServices.getGeneralSettings( locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // ==========================
    //      SOCIAL SETTINGS
    // ==========================

    @PutMapping("/social")
    public ResponseEntity<Success> updateSocialSettings(
            @Validated(SequenceValidation.Ordered.class) @RequestBody SocialSettings socialSettings,
            Locale locale) {
        Success response = settingServices.updateSocialSettings(socialSettings, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @PutMapping("/social/reset")
    public ResponseEntity<Success> resetSocialSettings(
            @Validated(SequenceValidation.Ordered.class) @RequestBody SocialSettings socialSettings,
            Locale locale) {
        Success response = settingServices.resetSocialSettings(socialSettings, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/social")
    public ResponseEntity<Success> getSocialSettings(
            Locale locale) {
        Success response = settingServices.getSocialSettings(locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    // ==========================
//        IMAGES SETTINGS
// ==========================

    @PostMapping("/images")
    public ResponseEntity<Success> uploadSettingImages(
            @RequestParam("files") List<MultipartFile> files,
            Locale locale
    ) {
        Success response = settingServices.uploadSettingImages(files, locale);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @GetMapping("/images")
    public ResponseEntity<Success> getSettingImages(Locale locale) {
        Success response = settingServices.getSettingImages(locale);
        return ResponseEntity.status(HttpStatus.OK)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }

    @DeleteMapping("/images")
    public ResponseEntity<Success> deleteSettingImage(
            @RequestParam("url") String imageUrl,
            Locale locale
    ) {
        Success response = settingServices.deleteSettingImage(imageUrl, locale);
        return ResponseEntity.status(HttpStatus.OK)
                .header(HttpHeaders.CONTENT_TYPE, "application/json; charset=UTF-8")
                .body(response);
    }


}
