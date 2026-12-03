package ma.ensaf.trophiva.inventory;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.inventory.dto.InventoryItemRequest;
import ma.ensaf.trophiva.inventory.dto.InventoryItemResponse;
import ma.ensaf.trophiva.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<List<InventoryItemResponse>> getAll(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) FoodCategory category) {
        return ResponseEntity.ok(inventoryService.getUserItems(user.getId(), category));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InventoryItemResponse> getOne(@PathVariable String id,
                                                        @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(inventoryService.getById(id, user.getId()));
    }

    @PostMapping
    public ResponseEntity<InventoryItemResponse> create(@Valid @RequestBody InventoryItemRequest request,
                                                        @AuthenticationPrincipal User user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inventoryService.create(request, user.getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InventoryItemResponse> update(@PathVariable String id,
                                                        @Valid @RequestBody InventoryItemRequest request,
                                                        @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(inventoryService.update(id, request, user.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id,
                                       @AuthenticationPrincipal User user) {
        inventoryService.delete(id, user.getId());
        return ResponseEntity.noContent().build();
    }
}
