package ma.ensaf.trophiva.inventory;

import ma.ensaf.trophiva.common.enums.FoodCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InventoryRepository extends JpaRepository<InventoryItem, String> {
    List<InventoryItem> findByUserId(String userId);

    List<InventoryItem> findByUserIdAndCategory(String userId, FoodCategory category);
}