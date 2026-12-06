package GETEC.example.GTEC.DTOs.Cart;

import java.time.LocalDateTime;
import java.util.List;

public record CartDto(
        Long id,
        Long studentId,
        String status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<CartItemDto> items,
        Long subTotal,                 // somme des unitPrice
        Integer itemCount             // items.size()
) {}
