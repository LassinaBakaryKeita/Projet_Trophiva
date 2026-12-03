package ma.ensaf.trophiva.reservation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, String> {
    List<Reservation> findByBuyerId(String buyerId);
    List<Reservation> findByOfferId(String offerId);

    @Query("SELECT SUM(r.requestedQuantity) FROM Reservation r WHERE r.offer.id = :offerId AND r.status IN ('PENDING', 'CONFIRMED')")
    Integer sumReservedQuantityByOfferId(String offerId);
}
