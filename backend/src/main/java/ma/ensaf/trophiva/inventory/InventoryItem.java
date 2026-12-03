package ma.ensaf.trophiva.inventory;

import jakarta.persistence.*;
import lombok.*;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.common.enums.ConservationMode;
import ma.ensaf.trophiva.user.User;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "inventory_items")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InventoryItem {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    private FoodCategory category;

    private double quantity;
    private String unit;

    @Column(name = "expiration_date")
    private LocalDate expirationDate;

    @Column(name = "purchase_date")
    private LocalDate purchaseDate;

    @Enumerated(EnumType.STRING)
    private ConservationMode conservationMode;

    private String notes;

    @PrePersist
    public void prePersist() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
    }
}
