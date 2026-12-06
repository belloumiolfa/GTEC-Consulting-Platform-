package GETEC.example.GTEC.Controllers;

import GETEC.example.GTEC.DTOs.Cart.AddCourseToCartRequest;
import GETEC.example.GTEC.DTOs.Cart.CartDto;
import GETEC.example.GTEC.DTOs.Cart.DeleteCartItemRequest;
import GETEC.example.GTEC.Services.CartServices;
import GETEC.example.GTEC.Services.Implementation.CartImplementation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartServices cartServices;
    /**
     * Add a course to the authenticated student's active cart.
     * - Body: { "courseId": 123 }
     * - Student is resolved from JWT.
     * Responses:
     *  - 201 Created if newly added
     *  - 200 OK if already present (idempotent)
     *  - 409 Conflict if already enrolled
     */
    @PostMapping("/add")
    public ResponseEntity<CartDto> addCourseToCart(@Valid @RequestBody AddCourseToCartRequest request) {
        CartImplementation.AddToCartResult result = cartServices.addCourseToCart(request);
        return result.created()
                ? ResponseEntity.status(HttpStatus.CREATED).body(result.cart())
                : ResponseEntity.ok(result.cart());
    }

    /**
     * Get the active cart of the authenticated student.
     */
    @GetMapping
    public ResponseEntity<CartDto> getActiveCart() {
        CartDto dto = cartServices.getActiveCart();
        return ResponseEntity.ok(dto);
    }

    /**
     * Delete a cartItem from the authenticated student's active cart.
     * - PathVariable: /delete/{cartItemId}
     * - Student is resolved from JWT.
     * Response:
     *  - 200 OK with updated cart
     */
    @DeleteMapping("/delete/{cartItemId}")
    public ResponseEntity<CartDto> deleteCartItem(@PathVariable Long cartItemId) {
        DeleteCartItemRequest request =   DeleteCartItemRequest.builder().cartItemId(cartItemId).build();
        CartDto dto = cartServices.deleteCartItem(request);
        return ResponseEntity.ok(dto);
    }

}
