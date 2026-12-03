-- ==========================================
-- V4__fix_seed_data.sql - Correction des données de seed pour alignement
-- ==========================================

-- Mettre à jour les rôles utilisateurs pour correspondre à l'enum UserRole
UPDATE users SET role = 'RESTAURANT' WHERE role = 'PROFESSIONNEL';

-- Ajouter les informations restaurant directement dans la table users
UPDATE users SET restaurant_name = 'Le Jardin Gourmand', address = '14, Avenue Hassan II, Casablanca', phone = '+212 5 22 34 56 78'
WHERE id = 'usr_pro_01';

-- Ajouter buyer_id dans les réservations (si null)
UPDATE reservations SET buyer_id = requester_id WHERE buyer_id IS NULL;

-- Ajouter original_price et discounted_price dans surplus_offers si null
UPDATE surplus_offers SET original_price = initial_price WHERE original_price IS NULL OR original_price = 0;
UPDATE surplus_offers SET discounted_price = reduced_price WHERE discounted_price IS NULL OR discounted_price = 0;

-- Ajout pickup_deadline dans les offres
UPDATE surplus_offers SET pickup_deadline = end_availability WHERE pickup_deadline IS NULL;

-- Mettre à jour les statuts des offres pour correspondre à OfferStatus
UPDATE surplus_offers SET status = 'ACTIVE' WHERE status = 'PUBLIEE';
UPDATE surplus_offers SET status = 'CLOSED' WHERE status NOT IN ('ACTIVE', 'RESERVED', 'EXPIRED', 'CLOSED');

-- Mettre à jour les statuts des réservations pour correspondre à ReservationStatus
UPDATE reservations SET status = 'PENDING'    WHERE status = 'EN_ATTENTE';
UPDATE reservations SET status = 'CONFIRMED'  WHERE status = 'CONFIRMEE';
UPDATE reservations SET status = 'REFUSED'    WHERE status = 'REFUSEE';
UPDATE reservations SET status = 'CANCELLED'  WHERE status = 'ANNULEE';
UPDATE reservations SET status = 'COMPLETED'  WHERE status = 'RECUEILLI';

-- Ajout reference_id dans notifications depuis item_id
UPDATE notifications SET reference_id = item_id WHERE reference_id IS NULL AND item_id IS NOT NULL;
