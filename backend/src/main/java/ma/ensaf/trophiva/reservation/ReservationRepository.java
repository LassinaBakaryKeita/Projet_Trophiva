package ma.ensaf.trophiva.reservation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, String> {
    List<Reservation> findByBuyerId(String buyerId);

    List<Reservation> findByOfferId(String offerId);

    @Query("SELECT SUM(r.requestedQuantity) FROM Reservation r WHERE r.offer.id = :offerId AND r.status IN ('PENDING', 'CONFIRMED')")
    Integer sumReservedQuantityByOfferId(@Param("offerId") String offerId);
}
