package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.DTOs.Settings.Request.GeneralSettings;
import GETEC.example.GTEC.DTOs.Settings.Request.SocialSettings;
import GETEC.example.GTEC.DTOs.Success;
import GETEC.example.GTEC.Entities.Setting;
import GETEC.example.GTEC.Entities.SettingSocial;
import GETEC.example.GTEC.Enums.RegistrationStatus;
import GETEC.example.GTEC.Enums.SocialPlatform;
import GETEC.example.GTEC.Repositories.SettingRepository;
import GETEC.example.GTEC.Services.SettingServices;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SettingImplementation implements SettingServices {

    private final SettingRepository settingRepository;
    private final MessageSource messageSource; // si tu utilises i18n

    @Value("${spring.domain.link.backend}")
    private String baseUrl;

    @Override
    public Success addGeneralSettings(GeneralSettings generalSettings, Locale locale) {
        // On récupère le seul enregistrement existant, sinon on part d'un nouveau Setting vide
        Setting setting = settingRepository.findFirst()
                .orElse(new Setting());

        // Map DTO -> Entity (aucun default ici, uniquement ce que le front envoie)
        setting.setCopyright(generalSettings.getCopyright());
        setting.setSiteEmail(generalSettings.getSiteEmail());
        setting.setSupportEmail(generalSettings.getSupportEmail());
        setting.setDescription(generalSettings.getDescription());
        setting.setPhone(generalSettings.getPhone());
        setting.setAllowRegistration(generalSettings.getAllowRegistration());
        setting.setAddresses(generalSettings.getAddresses());

        Setting saved = settingRepository.save(setting);

        // Re-mapper vers DTO si tu veux renvoyer les données
        GeneralSettings responseDto = mapToDto(saved);

        // Tu peux adapter le Success à ton modèle réel
        Success response = new Success();
        response.setMessage(messageSource.getMessage(
                "settings.updated.success",
                null,
                locale
        )); // ou via messageSource
        response.setData(responseDto);

        return  response ;
    }

    @Override
    public Success restGeneralSettings(GeneralSettings generalSettings, Locale locale) {
        Setting existing = settingRepository.findFirst().orElse(new Setting());

        existing.setCopyright("© 2025 GETEC Consulting");
        existing.setSiteEmail("dg@gtec.com.tn");
        existing.setSupportEmail("support@getec.com");
        existing.setDescription(
                "Une plateforme de formation en ligne pensée pour tous les profils — particuliers ou entreprises " +
                        "— dédiée à l’apprentissage et à la montée en compétences."
        );
        existing.setPhone("+216 71 750 902");
        existing.setAllowRegistration(RegistrationStatus.ENABLED);

        // ❌ NE PAS FAIRE :
        // existing.setAddresses(List.of("Tunis, Tunisie"));

        // ✅ FAIRE : liste mutable
        existing.setAddresses(new java.util.ArrayList<>(java.util.List.of("Tunis, Tunisie")));

        Setting saved = settingRepository.save(existing);
        GeneralSettings responseDto = mapToDto(saved);

        Success response = new Success();
        response.setMessage(
                messageSource.getMessage("settings.reset.success", null, locale)
        );
        response.setData(responseDto);

        return response;
    }

    @Override
    public Success getGeneralSettings(Locale locale) {
        // On lit uniquement ce qui est en base (pas de default ici)
        Setting setting = settingRepository.findFirst()
                .orElseThrow(() -> new IllegalStateException("Aucun paramétrage général n'a encore été défini."));

        GeneralSettings responseDto = mapToDto(setting);

        Success response = new Success();
        response.setMessage(messageSource.getMessage(
                "settings.fetch.success",
                null,
                locale
        ));
        response.setData(responseDto);

        return response;
    }

    // ======================
    //   MAPPERS PRIVÉS
    // ======================

    private GeneralSettings mapToDto(Setting setting) {
        GeneralSettings dto = new GeneralSettings();

        dto.setCopyright(setting.getCopyright());
        dto.setSiteEmail(setting.getSiteEmail());
        dto.setSupportEmail(setting.getSupportEmail());
        dto.setDescription(setting.getDescription());
        dto.setPhone(setting.getPhone());
        dto.setAllowRegistration(setting.getAllowRegistration());
        dto.setAddresses(setting.getAddresses());
        return dto;
    }
    // ==========================
    //        SOCIAL
    // ==========================
    @Override
    public Success updateSocialSettings(SocialSettings socialSettings, Locale locale) {
        // On s'assure d'avoir un Setting
        Setting setting = settingRepository.findFirst()
                .orElseThrow(() -> new IllegalStateException(
                        messageSource.getMessage("settings.not.found", null, locale)
                ));

        // On récupère ou crée l'entité SettingSocial liée
        SettingSocial social = setting.getSocial();
        if (social == null) {
            social = new SettingSocial();
            social.setSetting(setting);  // côté inverse
            setting.setSocial(social);   // helper côté owning
        }

        social.setFacebook(socialSettings.getFacebook());
        social.setGoogle(socialSettings.getGoogle());
        social.setInstagram(socialSettings.getInstagram());
        social.setTwitter(socialSettings.getTwitter());
        social.setYoutube(socialSettings.getYoutube());
        social.setTiktok(socialSettings.getTiktok());
        social.setTelegram(socialSettings.getTelegram());
        social.setPinterest(socialSettings.getPinterest());
        social.setReddit(socialSettings.getReddit());
        social.setDiscord(socialSettings.getDiscord());

        Setting saved = settingRepository.save(setting); // cascade vers social

        Success response = new Success();
        response.setMessage(messageSource.getMessage(
                "settings.social.updated.success",
                null,
                locale
        ));
        response.setData(mapToSocialDto(saved.getSocial()));

        return response;
    }
    @Override
    public Success resetSocialSettings(SocialSettings socialSettings, Locale locale) {
        Setting setting = settingRepository.findFirst()
                .orElseThrow(() -> new IllegalStateException(
                        messageSource.getMessage("settings.not.found", null, locale)
                ));

        SettingSocial social = setting.getSocial();
        if (social == null) {
            social = new SettingSocial();
            social.setSetting(setting);
            setting.setSocial(social);
        }

        // Soit on met tout à null, soit on met des valeurs par défaut
        social.setFacebook(null);
        social.setGoogle(null);
        social.setInstagram(null);
        social.setTwitter(null);
        social.setYoutube(null);
        social.setTiktok(null);
        social.setTelegram(null);
        social.setPinterest(null);
        social.setReddit(null);
        social.setDiscord(null);

        Setting saved = settingRepository.save(setting);

        Success response = new Success();
        response.setMessage(messageSource.getMessage(
                "settings.social.reset.success",
                null,
                locale
        ));
        response.setData(mapToSocialDto(saved.getSocial()));

        return response;
    }
    @Override
    public Success getSocialSettings(Locale locale) {
        Setting setting = settingRepository.findFirst()
                .orElseThrow(() -> new IllegalStateException(
                        messageSource.getMessage("settings.not.found", null, locale)
                ));

        SettingSocial social = setting.getSocial();

        SocialSettings dto = (social != null)
                ? mapToSocialDto(social)
                : new SocialSettings(); // tout null

        Success response = new Success();
        response.setMessage(messageSource.getMessage(
                "settings.social.fetch.success",
                null,
                locale
        ));
        response.setData(dto);
        return response;
    }

    private SocialSettings mapToSocialDto(SettingSocial social) {
        SocialSettings dto = new SocialSettings();

        // FACEBOOK
        dto.setFacebook(social.getFacebook());
        dto.setFacebookIcon(SocialPlatform.FACEBOOK.getIconClass());
        dto.setFacebookColor(SocialPlatform.FACEBOOK.getColor());

        // GOOGLE
        dto.setGoogle(social.getGoogle());
        dto.setGoogleIcon(SocialPlatform.GOOGLE.getIconClass());
        dto.setGoogleColor(SocialPlatform.GOOGLE.getColor());

        // INSTAGRAM
        dto.setInstagram(social.getInstagram());
        dto.setInstagramIcon(SocialPlatform.INSTAGRAM.getIconClass());
        dto.setInstagramColor(SocialPlatform.INSTAGRAM.getColor());

        // TWITTER / X
        dto.setTwitter(social.getTwitter());
        dto.setTwitterIcon(SocialPlatform.TWITTER.getIconClass());
        dto.setTwitterColor(SocialPlatform.TWITTER.getColor());

        // YOUTUBE
        dto.setYoutube(social.getYoutube());
        dto.setYoutubeIcon(SocialPlatform.YOUTUBE.getIconClass());
        dto.setYoutubeColor(SocialPlatform.YOUTUBE.getColor());

        // TIKTOK
        dto.setTiktok(social.getTiktok());
        dto.setTiktokIcon(SocialPlatform.TIKTOK.getIconClass());
        dto.setTiktokColor(SocialPlatform.TIKTOK.getColor());

        // TELEGRAM
        dto.setTelegram(social.getTelegram());
        dto.setTelegramIcon(SocialPlatform.TELEGRAM.getIconClass());
        dto.setTelegramColor(SocialPlatform.TELEGRAM.getColor());

        // PINTEREST
        dto.setPinterest(social.getPinterest());
        dto.setPinterestIcon(SocialPlatform.PINTEREST.getIconClass());
        dto.setPinterestColor(SocialPlatform.PINTEREST.getColor());

        // REDDIT
        dto.setReddit(social.getReddit());
        dto.setRedditIcon(SocialPlatform.REDDIT.getIconClass());
        dto.setRedditColor(SocialPlatform.REDDIT.getColor());

        // DISCORD
        dto.setDiscord(social.getDiscord());
        dto.setDiscordIcon(SocialPlatform.DISCORD.getIconClass());
        dto.setDiscordColor(SocialPlatform.DISCORD.getColor());

        return dto;
    }


    // Use Settings ID = 1 (if single settings record)
    private final Long SETTINGS_ID = 1L;

    // -------------------------
    //     UPLOAD IMAGES
    // -------------------------
    public Success uploadSettingImages(List<MultipartFile> files, Locale locale) {
        Setting setting = settingRepository.findById(SETTINGS_ID)
                .orElseThrow(() -> new RuntimeException("Settings not found"));

        Path uploadPath = Paths.get("uploads/settings/");

        try {
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;

                String original = file.getOriginalFilename();
                String ext = "";
                if (original != null && original.contains(".")) {
                    ext = original.substring(original.lastIndexOf("."));
                }

                String filename = UUID.randomUUID() + ext;
                Path target = uploadPath.resolve(filename);

                Files.copy(file.getInputStream(), target);

                String imageUrl = baseUrl + "uploads/settings/" + filename;
                setting.getImages().add(imageUrl);
            }

            settingRepository.save(setting);

            return Success.<List<String>>builder()
                    .code(201)
                    .message("Images uploaded successfully")
                    .entityId(setting.getId())
                    .data(setting.getImages())
                    .build();
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload images", e);
        }
    }

    // -------------------------
    //      GET IMAGES
    // -------------------------
    public Success getSettingImages(Locale locale) {
        Setting setting = settingRepository.findById(SETTINGS_ID)
                .orElseThrow(() -> new RuntimeException("Settings not found"));

        return Success.<List<String>>builder()
                .code(201)
                .message("Images uploaded successfully")
                .entityId(setting.getId())
                .data(setting.getImages())
                .build();
    }

    // -------------------------
    //     DELETE IMAGE
    // -------------------------
    public Success<List<String>> deleteSettingImage(String imageUrl, Locale locale) {
        Setting setting = settingRepository.findById(SETTINGS_ID)
                .orElseThrow(() -> new RuntimeException("Settings not found"));

        // 1) Remove from list in DB
        boolean removed = setting.getImages().remove(imageUrl);
        if (!removed) {
            return new Success<>(
                    404,
                    "Image not found.",
                    setting.getId(),
                    setting.getImages()
            );
        }

        // 2) Compute filename from full URL
        String prefix = baseUrl + "uploads/settings/";
        String filename = imageUrl;

        if (imageUrl.startsWith(prefix)) {
            filename = imageUrl.substring(prefix.length());
        } else {
            // fallback: take only the last segment of the path
            int lastSlash = imageUrl.lastIndexOf('/');
            if (lastSlash != -1) {
                filename = imageUrl.substring(lastSlash + 1);
            }
        }

        // 3) Delete physical file
        Path filePath = Paths.get("uploads/settings/").resolve(filename);

        try {
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            System.out.println("Warning: file not found or could not be deleted: " + filePath);
        }

        // 4) Save updated settings (without this image)
        settingRepository.save(setting);

        return new Success<>(
                200,
                "Image removed successfully.",
                setting.getId(),
                setting.getImages()
        );
    }
}

