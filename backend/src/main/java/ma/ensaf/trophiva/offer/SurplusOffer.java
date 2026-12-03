package ma.ensaf.trophiva.offer;

import jakarta.persistence.*;
import lombok.*;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.common.enums.ConditionState;
import ma.ensaf.trophiva.user.User;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "surplus_offers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SurplusOffer {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "restaurant_id", nullable = false)
    private User restaurant;

    @Column(name = "restaurant_name", nullable = false)
    private String restaurantName;

    @Column(name = "restaurant_address")
    private String restaurantAddress;

    @Column(name = "restaurant_phone")
    private String restaurantPhone;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    private FoodCategory category;

    @Enumerated(EnumType.STRING)
    private ConditionState condition;

    private double originalPrice;
    private double discountedPrice;

    @Column(name = "initial_price")
    private Double initialPrice;

    @Column(name = "reduced_price")
    private Double reducedPrice;

    @Column(name = "suggested_price_min")
    private Double suggestedPriceMin;

    @Column(name = "suggested_price_max")
    private Double suggestedPriceMax;

    private int availableQuantity;

    @Column(name = "initial_quantity")
    private Integer initialQuantity;

    private String unit;

    @Column(name = "start_availability")
    private LocalDateTime startAvailability;

    @Column(name = "end_availability")
    private LocalDateTime endAvailability;

    @Column(name = "pickup_deadline")
    private LocalDateTime pickupDeadline;

    @Column(name = "expiration_date")
    private LocalDate expirationDate;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private OfferStatus status = OfferStatus.ACTIVE;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        if (this.id == null)
            this.id = UUID.randomUUID().toString();
        if (this.restaurantName == null && this.restaurant != null) {
            this.restaurantName = (this.restaurant.getRestaurantName() != null
                    && !this.restaurant.getRestaurantName().isBlank())
                            ? this.restaurant.getRestaurantName()
                            : (this.restaurant.getFirstName() != null ? this.restaurant.getFirstName()
                                    : "Restaurant Trophiva");
        }
        if (this.restaurantAddress == null && this.restaurant != null) {
            this.restaurantAddress = this.restaurant.getAddress();
        }
        if (this.initialQuantity == null) {
            this.initialQuantity = this.availableQuantity;
        }
        if (this.initialPrice == null) {
            this.initialPrice = this.originalPrice;
        }
        if (this.reducedPrice == null) {
            this.reducedPrice = this.discountedPrice;
        }
        if (this.endAvailability == null && this.pickupDeadline != null) {
            this.endAvailability = this.pickupDeadline;
        }
        if (this.pickupDeadline == null && this.endAvailability != null) {
            this.pickupDeadline = this.endAvailability;
        }
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}