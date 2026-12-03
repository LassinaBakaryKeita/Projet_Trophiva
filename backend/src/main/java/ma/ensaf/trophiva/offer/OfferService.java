package ma.ensaf.trophiva.offer;

import lombok.RequiredArgsConstructor;
import ma.ensaf.trophiva.common.enums.FoodCategory;
import ma.ensaf.trophiva.common.exception.BusinessException;
import ma.ensaf.trophiva.common.exception.ResourceNotFoundException;
import ma.ensaf.trophiva.offer.dto.OfferRequest;
import ma.ensaf.trophiva.offer.dto.OfferResponse;
import ma.ensaf.trophiva.user.User;
import ma.ensaf.trophiva.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OfferService {

    private final OfferRepository offerRepository;
    private final UserRepository userRepository;

    public List<OfferResponse> getActiveOffers(FoodCategory category) {
        List<SurplusOffer> offers = (category != null)
                ? offerRepository.findByStatusAndCategory(OfferStatus.ACTIVE, category)
                : offerRepository.findByStatus(OfferStatus.ACTIVE);
        return offers.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<OfferResponse> getRestaurantOffers(String restaurantId) {
        return offerRepository.findByRestaurantId(restaurantId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public OfferResponse getById(String id) {
        return offerRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
    }

    @Transactional
    public OfferResponse create(OfferRequest request, String restaurantId) {
        double origPrice = resolveOriginalPrice(request);
        double discPrice = resolveDiscountedPrice(request);
        validatePrices(origPrice, discPrice);

        User restaurant = userRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant introuvable"));

        String resolvedRestaurantName = (restaurant.getRestaurantName() != null
                && !restaurant.getRestaurantName().isBlank())
                        ? restaurant.getRestaurantName()
                        : (restaurant.getFirstName() != null ? restaurant.getFirstName() : "Restaurant Trophiva");

        LocalDateTime endAvail = request.getEndAvailability() != null
                ? request.getEndAvailability()
                : request.getPickupDeadline();
        LocalDateTime startAvail = request.getStartAvailability() != null
                ? request.getStartAvailability()
                : LocalDateTime.now();
        int initQty = request.getInitialQuantity() != null
                ? request.getInitialQuantity()
                : request.getAvailableQuantity();

        SurplusOffer offer = SurplusOffer.builder()
                .restaurant(restaurant)
                .restaurantName(resolvedRestaurantName)
                .restaurantAddress(restaurant.getAddress())
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .condition(request.getCondition())
                .originalPrice(origPrice)
                .discountedPrice(discPrice)
                .initialPrice(origPrice)
                .reducedPrice(discPrice)
                .suggestedPriceMin(request.getSuggestedPriceMin())
                .suggestedPriceMax(request.getSuggestedPriceMax())
                .availableQuantity(request.getAvailableQuantity())
                .initialQuantity(initQty)
                .unit(request.getUnit())
                .startAvailability(startAvail)
                .endAvailability(endAvail)
                .pickupDeadline(endAvail)
                .expirationDate(request.getExpirationDate())
                .build();

        return toResponse(offerRepository.save(offer));
    }

    @Transactional
    public OfferResponse update(String id, OfferRequest request, String restaurantId) {
        double origPrice = resolveOriginalPrice(request);
        double discPrice = resolveDiscountedPrice(request);
        validatePrices(origPrice, discPrice);

        SurplusOffer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        checkOwner(offer, restaurantId);

        LocalDateTime endAvail = request.getEndAvailability() != null
                ? request.getEndAvailability()
                : request.getPickupDeadline();

        offer.setTitle(request.getTitle());
        offer.setDescription(request.getDescription());
        offer.setCategory(request.getCategory());
        offer.setCondition(request.getCondition());
        offer.setOriginalPrice(origPrice);
        offer.setDiscountedPrice(discPrice);
        offer.setInitialPrice(origPrice);
        offer.setReducedPrice(discPrice);
        if (request.getSuggestedPriceMin() != null) {
            offer.setSuggestedPriceMin(request.getSuggestedPriceMin());
        }
        if (request.getSuggestedPriceMax() != null) {
            offer.setSuggestedPriceMax(request.getSuggestedPriceMax());
        }
        offer.setAvailableQuantity(request.getAvailableQuantity());
        if (request.getInitialQuantity() != null) {
            offer.setInitialQuantity(request.getInitialQuantity());
        }
        offer.setUnit(request.getUnit());
        if (request.getStartAvailability() != null) {
            offer.setStartAvailability(request.getStartAvailability());
        }
        offer.setEndAvailability(endAvail);
        offer.setPickupDeadline(endAvail);
        offer.setExpirationDate(request.getExpirationDate());

        return toResponse(offerRepository.save(offer));
    }

    @Transactional
    public void delete(String id, String restaurantId) {
        SurplusOffer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        checkOwner(offer, restaurantId);
        offerRepository.delete(offer);
    }

    @Transactional
    public OfferResponse closeOffer(String id, String restaurantId) {
        SurplusOffer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
        checkOwner(offer, restaurantId);
        offer.setStatus(OfferStatus.CLOSED);
        return toResponse(offerRepository.save(offer));
    }

    private double resolveOriginalPrice(OfferRequest request) {
        if (request.getOriginalPrice() > 0) {
            return request.getOriginalPrice();
        }
        return request.getInitialPrice() != null ? request.getInitialPrice() : 0.0;
    }

    private double resolveDiscountedPrice(OfferRequest request) {
        if (request.getDiscountedPrice() > 0) {
            return request.getDiscountedPrice();
        }
        return request.getReducedPrice() != null ? request.getReducedPrice() : 0.0;
    }

    private void validatePrices(double originalPrice, double discountedPrice) {
        if (discountedPrice > originalPrice) {
            throw new BusinessException("Le prix remisé ne peut pas dépasser le prix original");
        }
    }

    private void checkOwner(SurplusOffer offer, String restaurantId) {
        if (!offer.getRestaurant().getId().equals(restaurantId)) {
            throw new BusinessException("Vous n'êtes pas autorisé à modifier cette offre");
        }
    }

    public OfferResponse toResponse(SurplusOffer offer) {
        String restName = (offer.getRestaurantName() != null && !offer.getRestaurantName().isBlank())
                ? offer.getRestaurantName()
                : offer.getRestaurant().getRestaurantName();
        String restAddress = offer.getRestaurantAddress() != null
                ? offer.getRestaurantAddress()
                : offer.getRestaurant().getAddress();

        return OfferResponse.builder()
                .id(offer.getId())
                .restaurantId(offer.getRestaurant().getId())
                .restaurantName(restName)
                .restaurantAddress(restAddress)
                .title(offer.getTitle())
                .description(offer.getDescription())
                .category(offer.getCategory())
                .condition(offer.getCondition())
                .originalPrice(offer.getOriginalPrice())
                .discountedPrice(offer.getDiscountedPrice())
                .availableQuantity(offer.getAvailableQuantity())
                .unit(offer.getUnit())
                .pickupDeadline(offer.getPickupDeadline())
                .expirationDate(offer.getExpirationDate())
                .status(offer.getStatus())
                .createdAt(offer.getCreatedAt())
                .build();
    }
}