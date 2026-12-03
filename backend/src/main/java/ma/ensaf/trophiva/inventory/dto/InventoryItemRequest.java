package ma.ensaf.trophiva.inventory.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.common.enums.ConservationMode;

import java.time.LocalDate;

@Data
public class InventoryItemRequest {
    @NotBlank(message = "Le nom est obligatoire")
    private String name;

    @NotNull(message = "La catégorie est obligatoire")
    private FoodCategory category;

    @Min(value = 0, message = "La quantité doit être positive")
    private double quantity;

    private String unit;
    private LocalDate expirationDate;
    private LocalDate purchaseDate;
    private ConservationMode conservationMode;
    private String notes;
}
