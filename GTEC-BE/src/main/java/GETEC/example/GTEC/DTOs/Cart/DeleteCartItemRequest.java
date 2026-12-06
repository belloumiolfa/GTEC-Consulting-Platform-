package GETEC.example.GTEC.DTOs.Cart;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data

public class DeleteCartItemRequest {private Long cartItemId;}

