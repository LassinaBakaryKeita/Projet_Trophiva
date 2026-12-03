package ma.ensaf.trophiva.reservation;

import jakarta.persistence.*;
import lombok.*;
import ma.ensaf.trophiva.offer.SurplusOffer;
import ma.ensaf.trophiva.user.User;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "reservations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reservation {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id", nullable = false)
    private User buyer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offer_id", nullable = false)
    private SurplusOffer offer;

    @Column(name = "offer_title", nullable = false, length = 200)
    private String offerTitle;

    @Column(name = "unit_price", nullable = false)
    private double unitPrice;

    @Column(name = "restaurant_id", nullable = false, length = 36)
    private String restaurantId;

    @Column(name = "restaurant_name", nullable = false, length = 150)
    private String restaurantName;

    @Column(name = "restaurant_address")
    private String restaurantAddress;

    @Column(name = "restaurant_phone", length = 50)
    private String restaurantPhone;

    @Column(name = "requester_id", nullable = false, length = 36)
    private String requesterId;

    @Column(name = "requester_name", nullable = false, length = 150)
    private String requesterName;

    @Column(name = "requester_role", nullable = false, length = 30)
    private String requesterRole;

    @Column(name = "requested_quantity", nullable = false)
    private int requestedQuantity;

    @Column(name = "unit", nullable = false, length = 30)
    private String unit;

    @Column(name = "total_amount", nullable = false)
    private double totalAmount;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ReservationStatus status = ReservationStatus.PENDING;

    @Column(name = "pickup_window_start", nullable = false)
    private LocalDateTime pickupWindowStart;

    @Column(name = "pickup_window_end", nullable = false)
    private LocalDateTime pickupWindowEnd;

    @Column(name = "pickup_time")
    private LocalDateTime pickupTime;

    @Column(name = "pickup_instructions", columnDefinition = "TEXT")
    private String pickupInstructions;

    @Column(name = "cancellation_reason")
    private String cancellationReason;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        if (this.id == null)
            this.id = UUID.randomUUID().toString();

        if (this.offer != null) {
            if (this.offerTitle == null || this.offerTitle.isBlank()) {
                this.offerTitle = this.offer.getTitle() != null ? this.offer.getTitle() : "Offre Trophiva";
            }
            if (this.unitPrice == 0.0) {
                this.unitPrice = this.offer.getReducedPrice() != null
                        ? this.offer.getReducedPrice()
                        : this.offer.getDiscountedPrice();
            }
            if (this.unit == null || this.unit.isBlank()) {
                this.unit = (this.offer.getUnit() != null && !this.offer.getUnit().isBlank())
                        ? this.offer.getUnit()
                        : "portion";
            }
            if (this.offer.getRestaurant() != null) {
                if (this.restaurantId == null) {
                    this.restaurantId = this.offer.getRestaurant().getId();
                }
                if (this.restaurantName == null || this.restaurantName.isBlank()) {
                    String rName = this.offer.getRestaurantName();
                    if (rName == null || rName.isBlank()) {
                        rName = this.offer.getRestaurant().getRestaurantName();
                    }
                    this.restaurantName = (rName != null && !rName.isBlank()) ? rName : "Restaurant Trophiva";
                }
                if (this.restaurantAddress == null) {
                    this.restaurantAddress = this.offer.getRestaurantAddress() != null
                            ? this.offer.getRestaurantAddress()
                            : this.offer.getRestaurant().getAddress();
                }
                if (this.restaurantPhone == null) {
                    this.restaurantPhone = this.offer.getRestaurantPhone();
                }
            }
            if (this.pickupWindowStart == null) {
                this.pickupWindowStart = this.offer.getStartAvailability() != null
                        ? this.offer.getStartAvailability()
                        : LocalDateTime.now();
            }
            if (this.pickupWindowEnd == null) {
                this.pickupWindowEnd = this.pickupTime != null
                        ? this.pickupTime
                        : (this.offer.getEndAvailability() != null
                                ? this.offer.getEndAvailability()
                                : (this.offer.getPickupDeadline() != null
                                        ? this.offer.getPickupDeadline()
                                        : LocalDateTime.now().plusHours(2)));
            }
        }

        if (this.buyer != null) {
            if (this.requesterId == null) {
                this.requesterId = this.buyer.getId();
            }
            if (this.requesterName == null || this.requesterName.isBlank()) {
                String fn = this.buyer.getFirstName() != null ? this.buyer.getFirstName() : "";
                String ln = this.buyer.getLastName() != null ? this.buyer.getLastName() : "";
                String full = (fn + " " + ln).trim();
                this.requesterName = !full.isEmpty() ? full : "Utilisateur Trophiva";
            }
            if (this.requesterRole == null || this.requesterRole.isBlank()) {
                this.requesterRole = this.buyer.getRole() != null ? this.buyer.getRole().name() : "ACHETEUR";
            }
        }

        if (this.totalAmount == 0.0) {
            this.totalAmount = this.unitPrice * this.requestedQuantity;
        }
        if (this.pickupTime == null) {
            this.pickupTime = this.pickupWindowEnd;
        }

        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}