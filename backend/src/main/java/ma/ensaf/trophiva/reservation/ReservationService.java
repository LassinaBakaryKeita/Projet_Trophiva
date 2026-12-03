package ma.ensaf.trophiva.reservation;

import lombok.RequiredArgsConstructor;
import ma.ensaf.trophiva.common.exception.BusinessException;
import ma.ensaf.trophiva.common.exception.ResourceNotFoundException;
import ma.ensaf.trophiva.offer.OfferRepository;
import ma.ensaf.trophiva.offer.OfferStatus;
import ma.ensaf.trophiva.offer.SurplusOffer;
import ma.ensaf.trophiva.reservation.dto.ReservationRequest;
import ma.ensaf.trophiva.reservation.dto.ReservationResponse;
import ma.ensaf.trophiva.user.User;
import ma.ensaf.trophiva.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReservationService {

        private final ReservationRepository reservationRepository;
        private final OfferRepository offerRepository;
        private final UserRepository userRepository;

        public List<ReservationResponse> getBuyerReservations(String buyerId) {
                return reservationRepository.findByBuyerId(buyerId)
                                .stream().map(this::toResponse).collect(Collectors.toList());
        }

        public List<ReservationResponse> getOfferReservations(String offerId, String restaurantId) {
                SurplusOffer offer = offerRepository.findById(offerId)
                                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));
                if (!offer.getRestaurant().getId().equals(restaurantId)) {
                        throw new BusinessException("Accès refusé");
                }
                return reservationRepository.findByOfferId(offerId)
                                .stream().map(this::toResponse).collect(Collectors.toList());
        }

        public ReservationResponse getById(String id, String userId) {
                Reservation reservation = reservationRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Réservation introuvable"));
                boolean isBuyer = reservation.getBuyer().getId().equals(userId);
                boolean isRestaurant = reservation.getOffer().getRestaurant().getId().equals(userId);
                if (!isBuyer && !isRestaurant) {
                        throw new BusinessException("Accès refusé");
                }
                return toResponse(reservation);
        }

        @Transactional
        public ReservationResponse create(ReservationRequest request, String buyerId) {
                User buyer = userRepository.findById(buyerId)
                                .orElseThrow(() -> new ResourceNotFoundException("Acheteur introuvable"));
                SurplusOffer offer = offerRepository.findById(request.getOfferId())
                                .orElseThrow(() -> new ResourceNotFoundException("Offre introuvable"));

                if (offer.getStatus() != OfferStatus.ACTIVE) {
                        throw new BusinessException("Cette offre n'est plus disponible");
                }

                Integer reservedSoFar = reservationRepository.sumReservedQuantityByOfferId(offer.getId());
                int alreadyReserved = (reservedSoFar != null) ? reservedSoFar : 0;
                int remaining = offer.getAvailableQuantity() - alreadyReserved;

                if (request.getRequestedQuantity() > remaining) {
                        throw new BusinessException(
                                        "La quantité demandée dépasse la quantité disponible (" + remaining
                                                        + " restant)");
                }

                double resolvedUnitPrice = offer.getReducedPrice() != null
                                ? offer.getReducedPrice()
                                : offer.getDiscountedPrice();

                String resolvedRestaurantName = (offer.getRestaurantName() != null
                                && !offer.getRestaurantName().isBlank())
                                                ? offer.getRestaurantName()
                                                : (offer.getRestaurant().getRestaurantName() != null
                                                                && !offer.getRestaurant().getRestaurantName().isBlank()
                                                                                ? offer.getRestaurant()
                                                                                                .getRestaurantName()
                                                                                : "Restaurant Trophiva");

                String resolvedRestaurantAddress = offer.getRestaurantAddress() != null
                                ? offer.getRestaurantAddress()
                                : offer.getRestaurant().getAddress();

                String fn = buyer.getFirstName() != null ? buyer.getFirstName() : "";
                String ln = buyer.getLastName() != null ? buyer.getLastName() : "";
                String computedBuyerName = (fn + " " + ln).trim();
                String resolvedRequesterName = (request.getRequesterName() != null
                                && !request.getRequesterName().isBlank())
                                                ? request.getRequesterName()
                                                : (!computedBuyerName.isEmpty() ? computedBuyerName
                                                                : "Utilisateur Trophiva");

                String resolvedRequesterRole = (request.getRequesterRole() != null
                                && !request.getRequesterRole().isBlank())
                                                ? request.getRequesterRole()
                                                : (buyer.getRole() != null ? buyer.getRole().name() : "ACHETEUR");

                String resolvedUnit = (offer.getUnit() != null && !offer.getUnit().isBlank())
                                ? offer.getUnit()
                                : (request.getUnit() != null && !request.getUnit().isBlank() ? request.getUnit()
                                                : "portion");

                LocalDateTime windowStart = request.getPickupWindowStart() != null
                                ? request.getPickupWindowStart()
                                : (offer.getStartAvailability() != null ? offer.getStartAvailability()
                                                : LocalDateTime.now());

                LocalDateTime windowEnd = request.getPickupWindowEnd() != null
                                ? request.getPickupWindowEnd()
                                : (request.getPickupTime() != null
                                                ? request.getPickupTime()
                                                : (offer.getEndAvailability() != null
                                                                ? offer.getEndAvailability()
                                                                : (offer.getPickupDeadline() != null
                                                                                ? offer.getPickupDeadline()
                                                                                : LocalDateTime.now().plusHours(2))));

                Reservation reservation = Reservation.builder()
                                .buyer(buyer)
                                .offer(offer)
                                .offerTitle(offer.getTitle())
                                .unitPrice(resolvedUnitPrice)
                                .restaurantId(offer.getRestaurant().getId())
                                .restaurantName(resolvedRestaurantName)
                                .restaurantAddress(resolvedRestaurantAddress)
                                .restaurantPhone(offer.getRestaurantPhone())
                                .requesterId(buyer.getId())
                                .requesterName(resolvedRequesterName)
                                .requesterRole(resolvedRequesterRole)
                                .requestedQuantity(request.getRequestedQuantity())
                                .unit(resolvedUnit)
                                .totalAmount(resolvedUnitPrice * request.getRequestedQuantity())
                                .pickupWindowStart(windowStart)
                                .pickupWindowEnd(windowEnd)
                                .pickupTime(request.getPickupTime() != null ? request.getPickupTime() : windowEnd)
                                .build();

                return toResponse(reservationRepository.save(reservation));
        }

        @Transactional
        public ReservationResponse confirm(String id, String restaurantId) {
                return confirm(id, restaurantId, null);
        }

        @Transactional
        public ReservationResponse confirm(String id, String restaurantId, String pickupInstructions) {
                Reservation reservation = getAndCheckRestaurantOwner(id, restaurantId);
                if (reservation.getStatus() != ReservationStatus.PENDING) {
                        throw new BusinessException("Seules les réservations en attente peuvent être confirmées");
                }
                reservation.setStatus(ReservationStatus.CONFIRMED);
                if (pickupInstructions != null && !pickupInstructions.isBlank()) {
                        reservation.setPickupInstructions(pickupInstructions.trim());
                } else if (reservation.getPickupInstructions() == null
                                || reservation.getPickupInstructions().isBlank()) {
                        reservation.setPickupInstructions(
                                        "Veuillez vous présenter au restaurant durant la tranche horaire convenue avec votre numéro de réservation.");
                }
                return toResponse(reservationRepository.save(reservation));
        }

        @Transactional
        public ReservationResponse refuse(String id, String restaurantId, String reason) {
                Reservation reservation = getAndCheckRestaurantOwner(id, restaurantId);
                if (reservation.getStatus() != ReservationStatus.PENDING) {
                        throw new BusinessException("Seules les réservations en attente peuvent être refusées");
                }
                reservation.setStatus(ReservationStatus.REFUSED);
                reservation.setCancellationReason(reason);
                reservation.setRejectionReason(reason);
                return toResponse(reservationRepository.save(reservation));
        }

        @Transactional
        public ReservationResponse cancel(String id, String buyerId, String reason) {
                Reservation reservation = reservationRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Réservation introuvable"));
                if (!reservation.getBuyer().getId().equals(buyerId)) {
                        throw new BusinessException("Accès refusé");
                }
                if (reservation.getStatus() == ReservationStatus.COMPLETED
                                || reservation.getStatus() == ReservationStatus.REFUSED) {
                        throw new BusinessException("Cette réservation ne peut plus être annulée");
                }
                reservation.setStatus(ReservationStatus.CANCELLED);
                reservation.setCancellationReason(reason);
                return toResponse(reservationRepository.save(reservation));
        }

        @Transactional
        public ReservationResponse complete(String id, String restaurantId) {
                Reservation reservation = getAndCheckRestaurantOwner(id, restaurantId);
                if (reservation.getStatus() != ReservationStatus.CONFIRMED) {
                        throw new BusinessException(
                                        "Seules les réservations confirmées peuvent être marquées comme récupérées");
                }
                reservation.setStatus(ReservationStatus.COMPLETED);
                return toResponse(reservationRepository.save(reservation));
        }

        private Reservation getAndCheckRestaurantOwner(String id, String restaurantId) {
                Reservation reservation = reservationRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Réservation introuvable"));
                if (!reservation.getOffer().getRestaurant().getId().equals(restaurantId)) {
                        throw new BusinessException("Accès refusé");
                }
                return reservation;
        }

        public ReservationResponse toResponse(Reservation r) {
                String buyerFullName = (r.getRequesterName() != null && !r.getRequesterName().isBlank())
                                ? r.getRequesterName()
                                : ((r.getBuyer().getFirstName() != null ? r.getBuyer().getFirstName() : "") + " " +
                                                (r.getBuyer().getLastName() != null ? r.getBuyer().getLastName() : ""))
                                                .trim();

                String restName = (r.getRestaurantName() != null && !r.getRestaurantName().isBlank())
                                ? r.getRestaurantName()
                                : r.getOffer().getRestaurant().getRestaurantName();

                String restAddress = r.getRestaurantAddress() != null
                                ? r.getRestaurantAddress()
                                : r.getOffer().getRestaurant().getAddress();

                return ReservationResponse.builder()
                                .id(r.getId())
                                .buyerId(r.getBuyer().getId())
                                .buyerName(buyerFullName)
                                .requesterId(r.getRequesterId() != null ? r.getRequesterId() : r.getBuyer().getId())
                                .requesterName(buyerFullName)
                                .requesterRole(r.getRequesterRole())
                                .offerId(r.getOffer().getId())
                                .offerTitle(r.getOfferTitle() != null ? r.getOfferTitle() : r.getOffer().getTitle())
                                .restaurantId(r.getRestaurantId() != null ? r.getRestaurantId()
                                                : r.getOffer().getRestaurant().getId())
                                .restaurantName(restName)
                                .restaurantAddress(restAddress)
                                .restaurantPhone(r.getRestaurantPhone())
                                .unitPrice(r.getUnitPrice())
                                .requestedQuantity(r.getRequestedQuantity())
                                .unit(r.getUnit() != null ? r.getUnit() : r.getOffer().getUnit())
                                .totalAmount(r.getTotalAmount())
                                .status(r.getStatus())
                                .pickupTime(r.getPickupTime())
                                .pickupWindowStart(r.getPickupWindowStart())
                                .pickupWindowEnd(r.getPickupWindowEnd())
                                .pickupInstructions(r.getPickupInstructions())
                                .cancellationReason(r.getCancellationReason())
                                .rejectionReason(r.getRejectionReason())
                                .createdAt(r.getCreatedAt())
                                .updatedAt(r.getUpdatedAt())
                                .build();
        }
}