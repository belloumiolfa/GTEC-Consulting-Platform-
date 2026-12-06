package GETEC.example.GTEC.Services.Implementation;

import GETEC.example.GTEC.Configuration.Auth.UserPrincipal;
import GETEC.example.GTEC.DTOs.Cart.AddCourseToCartRequest;
import GETEC.example.GTEC.DTOs.Cart.CartDto;
import GETEC.example.GTEC.DTOs.Cart.DeleteCartItemRequest;
import GETEC.example.GTEC.Entities.*;
import GETEC.example.GTEC.Entities.CompositKeys.StudentCourseId;
import GETEC.example.GTEC.Enums.CartStatus;
import GETEC.example.GTEC.Mappers.CartMapper;
import GETEC.example.GTEC.Repositories.*;
import GETEC.example.GTEC.Services.CartServices;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class CartImplementation implements CartServices {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final StudentCourseRepository studentCourseRepository;

    @Transactional
    @Override
    public AddToCartResult addCourseToCart(AddCourseToCartRequest request) {
        Long studentId = getCurrentStudentId();

        StudentCourseId enrollmentId = new StudentCourseId(studentId, request.getCourseId());
        if (studentCourseRepository.existsById(enrollmentId)) {
            throw new IllegalStateException("Student is already enrolled in this course");
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        Cart cart = cartRepository.findByStudentAndStatus(student, CartStatus.ACTIVE)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setStudent(student);
                    newCart.setStatus(CartStatus.ACTIVE);
                    return cartRepository.save(newCart);
                });

        // quick repo existence check (not atomic; DB constraint required)
        boolean exists = cartItemRepository.findByCartIdAndCourseId(cart.getId(), course.getId()).isPresent();
        if (exists) {
            return new AddToCartResult(CartMapper.toCartDto(cart), false);
        }

        CartItem newItem = new CartItem();
        newItem.setCart(cart);
        newItem.setCourse(course);
        newItem.setQuantity(1);
        newItem.setUnitPrice(effectivePrice(course));

        try {
            CartItem savedItem = cartItemRepository.save(newItem);

            if (cart.getItems() == null) cart.setItems(new ArrayList<>());
            cart.getItems().add(savedItem);
            Cart savedCart = cartRepository.save(cart);

            return new AddToCartResult(CartMapper.toCartDto(savedCart), true);
        } catch (DataIntegrityViolationException ex) {
            // concurrent insert lost the race -> reload and return idempotent result
            Cart reloaded = cartRepository.findById(cart.getId()).orElse(cart);
            return new AddToCartResult(CartMapper.toCartDto(reloaded), false);
        }
    }

    public record AddToCartResult(CartDto cart, boolean created) { }



    @Transactional
    @Override
    public CartDto deleteCartItem(DeleteCartItemRequest request) {
        Long studentId = getCurrentStudentId();

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));

        Cart cart = cartRepository.findByStudentAndStatus(student, CartStatus.ACTIVE)
                .orElseThrow(() -> new IllegalArgumentException("Active cart not found"));

        CartItem cartItem = cartItemRepository.findById(request.getCartItemId())
                .filter(item -> item.getCart().getId().equals(cart.getId()))
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found or unauthorized"));

        cartItemRepository.delete(cartItem);

        // Force refresh of cart items
        cart.getItems().remove(cartItem);

        return CartMapper.toCartDto(cart);
    }

    @Transactional
    public void deletePurchasedItemsFromActiveCart(Long studentId, List<Long> courseIds) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));

        Cart cart = cartRepository.findByStudentAndStatus(student, CartStatus.ACTIVE)
                .orElseThrow(() -> new IllegalArgumentException("Active cart not found"));

        int deleted = cartItemRepository.deleteByCartIdAndCourseIds(cart.getId(), courseIds);

        System.out.println("🧹 Deleted cart items = " + deleted
                + " | cartId=" + cart.getId()
                + " | courseIds=" + courseIds);
    }

    @Override
    public CartDto getActiveCart() {
        Long studentId = getCurrentStudentId();
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));

        return cartRepository.findByStudentAndStatus(student, CartStatus.ACTIVE)
                .map(CartMapper::toCartDto)
                .orElseGet(() -> {
                    Cart emptyCart = new Cart();
                    emptyCart.setStudent(student);
                    emptyCart.setStatus(CartStatus.ACTIVE);
                    return CartMapper.toCartDto(emptyCart);
                });
    }

    //  Helper pour extraire le studentId depuis le JWT
    private Long getCurrentStudentId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal user)) {
            throw new IllegalStateException("Unauthenticated or invalid JWT");
        }
        return user.getUser().getId();
    }

    //  Calcul du prix après remise
    private Long effectivePrice(Course course) {
        Long price = course.getPrice();
        Long discount = course.getDiscount();

        if (price == null) return 0L;
        if (discount == null || discount <= 0) return price;

        return price - (price * discount) / 100;
    }
}
