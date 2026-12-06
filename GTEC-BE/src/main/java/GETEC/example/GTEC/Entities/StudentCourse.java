package GETEC.example.GTEC.Entities;

import GETEC.example.GTEC.Entities.CompositKeys.StudentCourseId;
import GETEC.example.GTEC.Enums.Status;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(
        name = "student_course",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_student_course", columnNames = {"student_id", "course_id"})
        },
        indexes = {
                @Index(name = "idx_student_course_student", columnList = "student_id"),
                @Index(name = "idx_student_course_course", columnList = "course_id"),
                @Index(name = "idx_student_course_status", columnList = "enrollment_status")
        }
)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class StudentCourse {

    @EmbeddedId
    private StudentCourseId id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("studentId")
    @JoinColumn(name = "student_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_student_course_student"))
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("courseId")
    @JoinColumn(name = "course_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_student_course_course"))
    private Course course;

    @Column(name = "joined_at", nullable = false)
    private LocalDateTime joinedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "enrollment_status", nullable = false, length = 20)
    private Status enrollmentStatus;

    @Column(name = "amountPaid")
    private BigDecimal amountPaid;

    @Column(name = "note")
    private String note; // optional

    // in StudentCourse.java
    @ElementCollection
    @CollectionTable(
            name = "student_course_completed_lessons",
            joinColumns = {
                    @JoinColumn(name = "student_id", referencedColumnName = "student_id"),
                    @JoinColumn(name = "course_id", referencedColumnName = "course_id")
            }
    )
    @Column(name = "lesson_id", nullable = false)
    private Set<Long> completedLessonIds = new HashSet<>();


}
