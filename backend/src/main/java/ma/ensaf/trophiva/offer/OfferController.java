package ma.ensaf.trophiva.offer;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.offer.dto.OfferRequest;
import ma.ensaf.trophiva.offer.dto.OfferResponse;
import ma.ensaf.trophiva.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/offers")
@RequiredArgsConstructor
public class OfferController {

    private final OfferService offerService;

    @GetMapping
    public ResponseEntity<List<OfferResponse>> getAll(
            @RequestParam(required = false) FoodCategory category) {
        return ResponseEntity.ok(offerService.getActiveOffers(category));
    }

    @GetMapping("/my")
    public ResponseEntity<List<OfferResponse>> getMy(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(offerService.getRestaurantOffers(user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OfferResponse> getOne(@PathVariable String id) {
        return ResponseEntity.ok(offerService.getById(id));
    }

    @PostMapping
    public ResponseEntity<OfferResponse> create(@Valid @RequestBody OfferRequest request,
                                                @AuthenticationPrincipal User user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(offerService.create(request, user.getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OfferResponse> update(@PathVariable String id,
                                                @Valid @RequestBody OfferRequest request,
                                                @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(offerService.update(id, request, user.getId()));
    }

    @PatchMapping("/{id}/close")
    public ResponseEntity<OfferResponse> close(@PathVariable String id,
                                               @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(offerService.closeOffer(id, user.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id,
                                       @AuthenticationPrincipal User user) {
        offerService.delete(id, user.getId());
        return ResponseEntity.noContent().build();
    }
}
