package GETEC.example.GTEC.Services;

import GETEC.example.GTEC.DTOs.Cart.AddCourseToCartRequest;
import GETEC.example.GTEC.DTOs.Cart.CartDto;
import GETEC.example.GTEC.DTOs.Cart.DeleteCartItemRequest;
import GETEC.example.GTEC.Services.Implementation.CartImplementation;

import java.util.List;

public interface CartServices {
    CartImplementation.AddToCartResult addCourseToCart(AddCourseToCartRequest request);
    CartDto deleteCartItem(DeleteCartItemRequest request);
    CartDto getActiveCart();
    void deletePurchasedItemsFromActiveCart(Long studentId, List<Long> courseIds);
}
