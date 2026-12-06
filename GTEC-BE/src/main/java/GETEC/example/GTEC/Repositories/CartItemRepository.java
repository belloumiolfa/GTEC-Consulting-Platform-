package GETEC.example.GTEC.Repositories;

import GETEC.example.GTEC.Entities.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    // Check if a specific course is already in the student's cart
    Optional<CartItem> findByCartIdAndCourseId(Long cartId, Long courseId);

    @Modifying
    @Query("""
       delete from CartItem ci
       where ci.cart.id = :cartId
        and ci.course.id in :courseIds
    """)
    int deleteByCartIdAndCourseIds(@Param("cartId") Long cartId,
                                   @Param("courseIds") List<Long> courseIds);
}
