-- ==========================================
-- V3__align_schema.sql - Alignement du schéma avec les entités JPA
-- Ce script modifie les tables existantes pour correspondre aux entités JPA.
-- ==========================================

-- ===== TABLE users =====
-- Ajout des colonnes manquantes (restaurant info sur la table users)
ALTER TABLE users ADD COLUMN IF NOT EXISTS restaurant_name VARCHAR(150);
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS address VARCHAR(255);

-- Renommer first_name, last_name si les colonnes existent déjà (compatibilité)
-- Les colonnes first_name et last_name sont déjà présentes dans V1 : OK

-- ===== TABLE inventory_items =====
-- Renommer conservation_mode (OK), s'assurer que purchase_date existe
ALTER TABLE inventory_items ADD COLUMN IF NOT EXISTS purchase_date DATE;
ALTER TABLE inventory_items ADD COLUMN IF NOT EXISTS notes VARCHAR(500);

-- Les colonnes conservation_mode, expiration_date, quantity, unit, name, category sont déjà OK

-- ===== TABLE surplus_offers =====
-- Harmoniser les colonnes avec l'entité SurplusOffer :
-- original_price (au lieu de initial_price), discounted_price (au lieu de reduced_price)
-- condition (état de l'aliment), pickup_deadline, expiration_date, status (enum OfferStatus)
ALTER TABLE surplus_offers ADD COLUMN IF NOT EXISTS original_price NUMERIC(10,2) DEFAULT 0;
ALTER TABLE surplus_offers ADD COLUMN IF NOT EXISTS discounted_price NUMERIC(10,2) DEFAULT 0;
ALTER TABLE surplus_offers ADD COLUMN IF NOT EXISTS condition VARCHAR(50);
ALTER TABLE surplus_offers ADD COLUMN IF NOT EXISTS pickup_deadline TIMESTAMP;
ALTER TABLE surplus_offers ADD COLUMN IF NOT EXISTS expiration_date DATE;

-- Copier les valeurs existantes
UPDATE surplus_offers SET original_price = initial_price WHERE original_price = 0;
UPDATE surplus_offers SET discounted_price = reduced_price WHERE discounted_price = 0;
UPDATE surplus_offers SET pickup_deadline = end_availability WHERE pickup_deadline IS NULL;

-- ===== TABLE reservations =====
-- Harmoniser buyer_id (au lieu de requester_id), pickup_time, cancellation_reason, status (ReservationStatus)
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS buyer_id VARCHAR(36) REFERENCES users(id);
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS pickup_time TIMESTAMP;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;

-- Copier requester_id -> buyer_id pour les enregistrements existants
UPDATE reservations SET buyer_id = requester_id WHERE buyer_id IS NULL;

-- ===== TABLE notifications =====
-- Ajout de reference_id (au lieu de item_id) pour la déduplication
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS reference_id VARCHAR(100);
UPDATE notifications SET reference_id = item_id WHERE reference_id IS NULL;

-- Index pour la déduplication des rappels
CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_dedup
    ON notifications(user_id, reference_id, type)
    WHERE reference_id IS NOT NULL;
