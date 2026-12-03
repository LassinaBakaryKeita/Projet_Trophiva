package ma.ensaf.trophiva.offer;

import ma.ensaf.trophiva.common.enums.FoodCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OfferRepository extends JpaRepository<SurplusOffer, String> {
    List<SurplusOffer> findByRestaurantId(String restaurantId);

    List<SurplusOffer> findByStatus(OfferStatus status);

    List<SurplusOffer> findByStatusAndCategory(OfferStatus status, FoodCategory category);
}