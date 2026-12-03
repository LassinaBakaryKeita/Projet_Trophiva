package ma.ensaf.trophiva.reservation;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ensaf.trophiva.reservation.dto.ReservationRequest;
import ma.ensaf.trophiva.reservation.dto.ReservationResponse;
import ma.ensaf.trophiva.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @GetMapping
    public ResponseEntity<List<ReservationResponse>> getMyReservations(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(reservationService.getBuyerReservations(user.getId()));
    }

    @GetMapping("/offer/{offerId}")
    public ResponseEntity<List<ReservationResponse>> getOfferReservations(@PathVariable String offerId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(reservationService.getOfferReservations(offerId, user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReservationResponse> getOne(@PathVariable String id,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(reservationService.getById(id, user.getId()));
    }

    @PostMapping
    public ResponseEntity<ReservationResponse> create(@Valid @RequestBody ReservationRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reservationService.create(request, user.getId()));
    }

    @RequestMapping(value = "/{id}/confirm", method = { RequestMethod.PUT, RequestMethod.PATCH })
    public ResponseEntity<ReservationResponse> confirm(@PathVariable String id,
            @AuthenticationPrincipal User user,
            @RequestBody(required = false) Map<String, String> body) {
        String pickupInstructions = (body != null) ? body.get("pickupInstructions") : null;
        return ResponseEntity.ok(reservationService.confirm(id, user.getId(), pickupInstructions));
    }

    @RequestMapping(value = { "/{id}/refuse", "/{id}/reject" }, method = { RequestMethod.PUT, RequestMethod.PATCH })
    public ResponseEntity<ReservationResponse> refuse(@PathVariable String id,
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String reason,
            @RequestBody(required = false) Map<String, String> body) {
        String resolvedReason = reason;
        if ((resolvedReason == null || resolvedReason.isBlank()) && body != null) {
            resolvedReason = body.getOrDefault("rejectionReason", body.get("reason"));
        }
        return ResponseEntity.ok(reservationService.refuse(id, user.getId(), resolvedReason));
    }

    @RequestMapping(value = "/{id}/cancel", method = { RequestMethod.PUT, RequestMethod.PATCH })
    public ResponseEntity<ReservationResponse> cancel(@PathVariable String id,
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String reason,
            @RequestBody(required = false) Map<String, String> body) {
        String resolvedReason = reason;
        if ((resolvedReason == null || resolvedReason.isBlank()) && body != null) {
            resolvedReason = body.getOrDefault("cancellationReason", body.get("reason"));
        }
        return ResponseEntity.ok(reservationService.cancel(id, user.getId(), resolvedReason));
    }

    @RequestMapping(value = "/{id}/complete", method = { RequestMethod.PUT, RequestMethod.PATCH })
    public ResponseEntity<ReservationResponse> complete(@PathVariable String id,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(reservationService.complete(id, user.getId()));
    }
}