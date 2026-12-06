package GETEC.example.GTEC.Mappers;

import GETEC.example.GTEC.DTOs.Cart.CartDto;
import GETEC.example.GTEC.DTOs.Cart.CartItemDto;
import GETEC.example.GTEC.Entities.Cart;
import GETEC.example.GTEC.Entities.CartItem;

import java.util.List;
import java.util.stream.Collectors;

public final class CartMapper {

    private CartMapper() {}

    public static CartDto toCartDto(Cart cart) {
        if (cart == null) return null;

        List<CartItemDto> items = cart.getItems() == null ? List.of()
                : cart.getItems().stream()
                .map(CartMapper::toItemDto)
                .collect(Collectors.toList());

        Long studentId = cart.getStudent() != null ? cart.getStudent().getId() : null;
        Long subTotal = items.stream()
                .mapToLong(CartItemDto::unitPrice)
                .sum();
        int itemCount = items.size();

        return new CartDto(
                cart.getId(),
                studentId,
                cart.getStatus().name(),
                cart.getCreatedAt(),
                cart.getUpdatedAt(),
                items,
                subTotal,
                itemCount
        );
    }

    private static CartItemDto toItemDto(CartItem item) {
        if (item == null) return null;

        Long courseId = item.getCourse() != null ? item.getCourse().getId() : null;
        String courseTitle = item.getCourse() != null ? item.getCourse().getTitle() : null;

        return new CartItemDto(
                item.getId(),
                courseId,
                courseTitle,
                item.getQuantity(),
                item.getUnitPrice()
        );
    }
}
