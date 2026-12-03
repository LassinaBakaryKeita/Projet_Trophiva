package ma.ensaf.trophiva.offer.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.common.enums.ConditionState;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class OfferRequest {
    @NotBlank(message = "Le titre est obligatoire")
    private String title;

    private String description;

    @NotNull(message = "La catégorie est obligatoire")
    private FoodCategory category;

    private ConditionState condition;

    @PositiveOrZero(message = "Le prix original doit être positif")
    private double originalPrice;

    @PositiveOrZero(message = "Le prix remisé doit être positif")
    private double discountedPrice;

    private Double initialPrice;
    private Double reducedPrice;
    private Double suggestedPriceMin;
    private Double suggestedPriceMax;

    @Min(value = 1, message = "La quantité disponible doit être au moins 1")
    private int availableQuantity;

    private Integer initialQuantity;
    private String unit;
    private LocalDateTime startAvailability;
    private LocalDateTime endAvailability;
    private LocalDateTime pickupDeadline;
    private LocalDate expirationDate;
}