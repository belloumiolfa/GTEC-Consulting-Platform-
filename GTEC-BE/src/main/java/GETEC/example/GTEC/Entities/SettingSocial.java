package GETEC.example.GTEC.Entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "setting_social")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SettingSocial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relation inverse vers Setting
    @OneToOne
    @JoinColumn(name = "setting_id", nullable = false, unique = true)
    private Setting setting;

    @Column(name = "facebook_url")
    private String facebook;

    @Column(name = "google_url")
    private String google;

    @Column(name = "instagram_url")
    private String instagram;

    @Column(name = "twitter_url")
    private String twitter;

    @Column(name = "youtube_url")
    private String youtube;

    @Column(name = "tiktok_url")
    private String tiktok;

    @Column(name = "telegram_url")
    private String telegram;

    @Column(name = "pinterest_url")
    private String pinterest;

    @Column(name = "reddit_url")
    private String reddit;

    @Column(name = "discord_url")
    private String discord;
}
