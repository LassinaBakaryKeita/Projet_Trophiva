package ma.ensaf.trophiva.foodmonitoring;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ensaf.trophiva.inventory.InventoryItem;
import ma.ensaf.trophiva.inventory.InventoryRepository;
import ma.ensaf.trophiva.notification.NotificationService;
import ma.ensaf.trophiva.notification.NotificationType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class FoodMonitoringTask {

    private final InventoryRepository inventoryRepository;
    private final NotificationService notificationService;

    @Scheduled(cron = "${trophiva.reminders.cron}")
    public void checkExpirations() {
        log.info("Vérification des dates d'expiration des aliments...");
        List<InventoryItem> allItems = inventoryRepository.findAll();
        LocalDate today = LocalDate.now();

        for (InventoryItem item : allItems) {
            if (item.getExpirationDate() == null) continue;
            LocalDate expDate = item.getExpirationDate();
            long daysLeft = today.until(expDate).getDays();

            if (daysLeft < 0) {
                // Aliment expiré
                sendReminder(item, NotificationType.EXPIRED,
                        "⚠️ Aliment expiré",
                        "Votre aliment « " + item.getName() + " » a expiré. Pensez à le jeter ou à l'utiliser immédiatement.");
            } else if (daysLeft == 1) {
                sendReminder(item, NotificationType.EXPIRATION_J1,
                        "🔴 Expire demain",
                        "Votre aliment « " + item.getName() + " » expire demain. Utilisez-le aujourd'hui !");
            } else if (daysLeft == 3) {
                sendReminder(item, NotificationType.EXPIRATION_J3,
                        "🟠 Expire dans 3 jours",
                        "Votre aliment « " + item.getName() + " » expire dans 3 jours.");
            } else if (daysLeft == 10) {
                sendReminder(item, NotificationType.EXPIRATION_J10,
                        "🟡 Expire dans 10 jours",
                        "Votre aliment « " + item.getName() + " » expire dans 10 jours.");
            }
        }
        log.info("Vérification terminée.");
    }

    private void sendReminder(InventoryItem item, NotificationType type, String title, String message) {
        // referenceId = itemId + "_" + type pour unicité par aliment et par type
        String referenceId = item.getId() + "_" + item.getExpirationDate();
        notificationService.createNotification(item.getUser(), title, message, type, referenceId);
    }
}
