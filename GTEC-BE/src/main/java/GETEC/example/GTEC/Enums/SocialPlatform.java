package GETEC.example.GTEC.Enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
public enum SocialPlatform {
    FACEBOOK("facebook", "fab fa-facebook", "#1877f2"),
    GOOGLE("google", "fab fa-google", "#EA4335"),
    INSTAGRAM("instagram", "fab fa-instagram", "#E1306C"),
    TWITTER("twitter", "fab fa-twitter", "#1DA1F2"),
    YOUTUBE("youtube", "fab fa-youtube", "#FF0000"),
    TIKTOK("tiktok", "fab fa-tiktok", "#000000"),
    TELEGRAM("telegram", "fab fa-telegram", "#0088CC"),
    PINTEREST("pinterest", "fab fa-pinterest", "#BD081C"),
    REDDIT("reddit", "fab fa-reddit", "#FF4500"),
    DISCORD("discord", "fab fa-discord", "#5865F2");

    private final String key;
    private final String iconClass;
    private final String color;

    SocialPlatform(String key, String iconClass, String color) {
        this.key = key;
        this.iconClass = iconClass;
        this.color = color;
    }

}
