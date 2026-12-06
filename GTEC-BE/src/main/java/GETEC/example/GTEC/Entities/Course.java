package GETEC.example.GTEC.Entities;

import GETEC.example.GTEC.Enums.Category;
import GETEC.example.GTEC.Enums.Level;
import GETEC.example.GTEC.Enums.Status;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Data
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String shortDescription;
    private Category category;
    private Level level;
    private List<String> languages;
    private boolean isFeatured;
    private boolean isFuture;
    private int places;
    private Long price ;
    private Long discount;
    private Status status;
    private LocalDate startDate;
    private String courseType;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String description;

    private List<String> Keywords;
    private String msgToReview;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Media> mediaList;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Chapter> chapters;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Question> questions;

    @ManyToOne
    private Instructor instructor;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<StudentCourse> enrollments = new ArrayList<>();

    @OneToMany(mappedBy = "course")
    private List<PaymentCourse> paymentCourses = new ArrayList<>();

    private Timestamp createdAt;
    private Timestamp updatedAt ;

    // Getters and Setters
    @PrePersist
    protected void onCreate() {
        Timestamp now = new Timestamp(System.currentTimeMillis());
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = new Timestamp(System.currentTimeMillis());
    }


}
