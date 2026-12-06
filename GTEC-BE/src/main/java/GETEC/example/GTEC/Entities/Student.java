package GETEC.example.GTEC.Entities;


 import GETEC.example.GTEC.Entities.CompositKeys.StudentCourseId;
 import GETEC.example.GTEC.Enums.Status;
 import jakarta.persistence.*;
 import lombok.*;
 import lombok.experimental.SuperBuilder;

 import java.time.LocalDate;
 import java.util.ArrayList;
 import java.util.HashSet;
 import java.util.List;
 import java.util.Set;

@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@Data
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true, exclude = "enrollments")
@Entity
@Table(name = "student")
public class Student extends User {

    @ElementCollection
    @CollectionTable(name = "student_educations",
            joinColumns = @JoinColumn(name = "student_id"))
    @Column(name = "education")
    private List<String> educations;

    @Column(name = "summary", length = 500)
    private String summary;


    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<StudentCourse> enrollments = new ArrayList<>();
    @ManyToMany
    @JoinTable(
            name = "student_favorite_courses",
            joinColumns = @JoinColumn(name = "student_id"),
            inverseJoinColumns = @JoinColumn(name = "course_id")
    )
    private Set<Course> favoriteCourses = new HashSet<>();

    // Convenience helpers
    public void enrollIn(Course course, Status status) {
        StudentCourse sc = StudentCourse.builder()
                .id(new StudentCourseId(this.getId(), course.getId()))
                .student(this)
                .course(course)
                .joinedAt(java.time.LocalDateTime.now())
                .enrollmentStatus(status)
                .build();
        this.enrollments.add(sc);
        course.getEnrollments().add(sc);
    }

    public void unenrollFrom(Course course) {
        enrollments.removeIf(sc -> {
            boolean match = sc.getCourse().equals(course);
            if (match) course.getEnrollments().remove(sc);
            return match;
        });
    }
}
