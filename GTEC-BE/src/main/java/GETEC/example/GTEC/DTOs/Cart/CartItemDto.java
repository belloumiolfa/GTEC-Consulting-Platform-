package GETEC.example.GTEC.DTOs.Cart;

public record CartItemDto(
        Long id,
        Long courseId,
        String courseTitle,
        Integer quantity,
        Long unitPrice
) {}
