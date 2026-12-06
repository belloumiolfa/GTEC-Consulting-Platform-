package GETEC.example.GTEC.DTOs.Settings.Request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SocialSettings {

    // ===== URLs (saved in database) =====
    private String facebook;
    private String google;
    private String instagram;
    private String twitter;
    private String youtube;
    private String tiktok;
    private String telegram;
    private String pinterest;
    private String reddit;
    private String discord;

    // ===== Icon classes (calculated, not saved in database) =====
    private String facebookIcon;
    private String googleIcon;
    private String instagramIcon;
    private String twitterIcon;
    private String youtubeIcon;
    private String tiktokIcon;
    private String telegramIcon;
    private String pinterestIcon;
    private String redditIcon;
    private String discordIcon;

    // ===== Colors for UI (optional) =====
    private String facebookColor;
    private String googleColor;
    private String instagramColor;
    private String twitterColor;
    private String youtubeColor;
    private String tiktokColor;
    private String telegramColor;
    private String pinterestColor;
    private String redditColor;
    private String discordColor;
}
