package ma.ensaf.trophiva.offer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.common.enums.ConditionState;
import ma.ensaf.trophiva.offer.OfferStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class OfferResponse {
    private String id;
    private String restaurantId;
    private String restaurantName;
    private String restaurantAddress;
    private String title;
    private String description;
    private FoodCategory category;
    private ConditionState condition;
    private double originalPrice;
    private double discountedPrice;
    private int availableQuantity;
    private String unit;
    private LocalDateTime pickupDeadline;
    private LocalDate expirationDate;
    private OfferStatus status;
    private LocalDateTime createdAt;
}
