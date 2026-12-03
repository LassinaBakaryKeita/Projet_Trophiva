package ma.ensaf.trophiva.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.common.enums.ConservationMode;

import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class InventoryItemResponse {
    private String id;
    private String name;
    private FoodCategory category;
    private double quantity;
    private String unit;
    private LocalDate expirationDate;
    private LocalDate purchaseDate;
    private ConservationMode conservationMode;
    private String notes;
    private String userId;
}
