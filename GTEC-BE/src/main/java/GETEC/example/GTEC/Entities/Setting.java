package GETEC.example.GTEC.Entities;


import GETEC.example.GTEC.Enums.RegistrationStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Data
public class Setting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String copyright;

    @Column(nullable = false)
    private String siteEmail;

    @Column
    private String supportEmail;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column
    private String phone;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private RegistrationStatus allowRegistration;

    // ------- ADDRESSES FORM ARRAY --------
    @ElementCollection
    @CollectionTable(
            name = "setting_addresses",
            joinColumns = @JoinColumn(name = "setting_id")
    )
    @Column(name = "address", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> addresses = new ArrayList<>();

    // ------- SOCIAL MEDIA (ONE-TO-ONE) --------
    @OneToOne(mappedBy = "setting", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private SettingSocial social;

    // ------- HERO IMAGES ARRAY --------
    @ElementCollection
    @CollectionTable(
            name = "setting_images",
            joinColumns = @JoinColumn(name = "setting_id")
    )
    @Column(name = "image_url", columnDefinition = "TEXT")
    @Builder.Default
    private List<String> images = new ArrayList<>();

    // helper to keep both sides in sync
    public void setSocial(SettingSocial social) {
        this.social = social;
        if (social != null) {
            social.setSetting(this);
        }
    }

 }
