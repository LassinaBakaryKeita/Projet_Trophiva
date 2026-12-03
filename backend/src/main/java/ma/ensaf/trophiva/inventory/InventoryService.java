package ma.ensaf.trophiva.inventory;

import lombok.RequiredArgsConstructor;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.common.exception.BusinessException;
import ma.ensaf.trophiva.common.exception.ResourceNotFoundException;
import ma.ensaf.trophiva.inventory.dto.InventoryItemRequest;
import ma.ensaf.trophiva.inventory.dto.InventoryItemResponse;
import ma.ensaf.trophiva.user.User;
import ma.ensaf.trophiva.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final UserRepository userRepository;

    public List<InventoryItemResponse> getUserItems(String userId, FoodCategory category) {
        List<InventoryItem> items = (category != null)
                ? inventoryRepository.findByUserIdAndCategory(userId, category)
                : inventoryRepository.findByUserId(userId);
        return items.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public InventoryItemResponse getById(String id, String userId) {
        InventoryItem item = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Aliment introuvable"));
        checkOwner(item, userId);
        return toResponse(item);
    }

    @Transactional
    public InventoryItemResponse create(InventoryItemRequest request, String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
        InventoryItem item = InventoryItem.builder()
                .user(user)
                .name(request.getName())
                .category(request.getCategory())
                .quantity(request.getQuantity())
                .unit(request.getUnit())
                .expirationDate(request.getExpirationDate())
                .purchaseDate(request.getPurchaseDate())
                .conservationMode(request.getConservationMode())
                .notes(request.getNotes())
                .build();
        return toResponse(inventoryRepository.save(item));
    }

    @Transactional
    public InventoryItemResponse update(String id, InventoryItemRequest request, String userId) {
        InventoryItem item = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Aliment introuvable"));
        checkOwner(item, userId);
        item.setName(request.getName());
        item.setCategory(request.getCategory());
        item.setQuantity(request.getQuantity());
        item.setUnit(request.getUnit());
        item.setExpirationDate(request.getExpirationDate());
        item.setPurchaseDate(request.getPurchaseDate());
        item.setConservationMode(request.getConservationMode());
        item.setNotes(request.getNotes());
        return toResponse(inventoryRepository.save(item));
    }

    @Transactional
    public void delete(String id, String userId) {
        InventoryItem item = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Aliment introuvable"));
        checkOwner(item, userId);
        inventoryRepository.delete(item);
    }

    private void checkOwner(InventoryItem item, String userId) {
        if (!item.getUser().getId().equals(userId)) {
            throw new BusinessException("Accès refusé à cet aliment");
        }
    }

    public InventoryItemResponse toResponse(InventoryItem item) {
        return InventoryItemResponse.builder()
                .id(item.getId())
                .name(item.getName())
                .category(item.getCategory())
                .quantity(item.getQuantity())
                .unit(item.getUnit())
                .expirationDate(item.getExpirationDate())
                .purchaseDate(item.getPurchaseDate())
                .conservationMode(item.getConservationMode())
                .notes(item.getNotes())
                .userId(item.getUser().getId())
                .build();
    }
}
