package ma.ensaf.trophiva.reservation.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.ensaf.trophiva.reservation.ReservationStatus;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReservationResponse {
    private String id;
    private String buyerId;
    private String buyerName;
    private String requesterId;
    private String requesterName;
    private String requesterRole;
    private String offerId;
    private String offerTitle;
    private String restaurantId;
    private String restaurantName;
    private String restaurantAddress;
    private String restaurantPhone;
    private double unitPrice;
    private int requestedQuantity;
    private String unit;
    private double totalAmount;
    private ReservationStatus status;
    private LocalDateTime pickupTime;
    private LocalDateTime pickupWindowStart;
    private LocalDateTime pickupWindowEnd;
    private String pickupInstructions;
    private String cancellationReason;
    private String rejectionReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}