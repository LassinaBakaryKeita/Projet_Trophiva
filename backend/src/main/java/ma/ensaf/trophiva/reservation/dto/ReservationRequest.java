package ma.ensaf.trophiva.reservation.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ReservationRequest {
    @NotBlank(message = "L'identifiant de l'offre est obligatoire")
    private String offerId;

    private String offerTitle;
    private Double unitPrice;

    private String restaurantId;
    private String restaurantName;
    private String restaurantAddress;
    private String restaurantPhone;

    private String requesterId;
    private String requesterName;
    private String requesterRole;

    @Min(value = 1, message = "La quantité demandée doit être au moins 1")
    private int requestedQuantity;

    private String unit;
    private LocalDateTime pickupTime;
    private LocalDateTime pickupWindowStart;
    private LocalDateTime pickupWindowEnd;
}