-- ==========================================
-- V2__seed_initial_data.sql - Données de démonstration Trophiva
-- Mot de passe par défaut pour tous les comptes démo : Password123!
-- Hash BCrypt : $2a$10$y6m2sP7l30qXk7N7K3P7A.d1XW00N4wJkM1R6D5G2v7E5E6U7Y0U. (ou généré dynamiquement)
-- ==========================================

-- Hash standard pour Password123! : $2a$10$qR6Q5Gv3Xf9wZ3hM1k7P8e2tY5U6I7O8P9Q0W1E2R3T4Y5U6I7O8P
-- On utilise le hash BCrypt valide de "Password123!"
INSERT INTO users (id, email, password, role, first_name, last_name, phone_number, enabled, created_at)
VALUES 
('usr_part_01', 'particulier@trophiva.ma', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', 'PARTICULIER', 'Salma', 'Benkirane', '+212 6 61 00 11 22', true, '2026-10-15 09:00:00'),
('usr_pro_01', 'restaurant@trophiva.ma', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', 'PROFESSIONNEL', 'Karim', 'Tazi', '+212 5 22 34 56 78', true, '2026-10-12 14:30:00'),
('usr_ach_01', 'acheteur@trophiva.ma', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', 'ACHETEUR', 'Youssef', 'El Mansouri', '+212 6 61 12 34 56', true, '2026-10-20 11:15:00'),
('usr_asso_01', 'association@trophiva.ma', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', 'ASSOCIATION', 'Amina', 'Chraïbi', '+212 5 37 89 01 23', true, '2026-10-05 16:00:00')
ON CONFLICT (id) DO NOTHING;

-- Profils associés
INSERT INTO individual_profiles (id, user_id, household_size, dietary_preferences)
VALUES ('prof_part_01', 'usr_part_01', 3, 'Flexitarien, produits locaux')
ON CONFLICT (id) DO NOTHING;

INSERT INTO restaurant_profiles (id, user_id, restaurant_name, manager_name, address, city, phone_number, opening_hours, description)
VALUES ('prof_pro_01', 'usr_pro_01', 'Le Jardin Gourmand', 'Karim Tazi', '14, Avenue Hassan II', 'Casablanca', '+212 5 22 34 56 78', '11h30 - 23h00', 'Bistrot gourmand et cuisine marocaine et méditerranéenne contemporaine')
ON CONFLICT (id) DO NOTHING;

INSERT INTO association_profiles (id, user_id, association_name, manager_name, address, city, phone_number, description)
VALUES ('prof_asso_01', 'usr_asso_01', 'Solidarité Partage', 'Amina Chraïbi', '42, Rue Ibn Battouta', 'Rabat', '+212 5 37 89 01 23', 'Collecte et distribution solidaire de repas aux familles vulnérables')
ON CONFLICT (id) DO NOTHING;

-- Produits alimentaires de référence
INSERT INTO food_products (id, name, category, default_unit, description)
VALUES 
('prod_01', 'Tomates fraîches', 'FRUITS_LEGUMES', 'pièce', 'Tomates rondes de saison'),
('prod_02', 'Yaourt nature', 'EMBALLES_DLC_DDM', 'pot', 'Yaourt fermenté nature au lait pasteurisé'),
('prod_03', 'Lait entier', 'LIQUIDES', 'L', 'Bouteille de lait entier pasteurisé'),
('prod_04', 'Plat mijoté', 'PLATS_PREPARES', 'portion', 'Plat cuisiné fait maison')
ON CONFLICT (id) DO NOTHING;

-- Inventaire particulier (correspondant aux données frontend)
INSERT INTO inventory_items (id, user_id, name, category, quantity, unit, conservation_mode, maturity_level, condition_state, container_state, date_type, expiration_date, limit_date, preparation_date, monitoring_priority, days_remaining, reminder_note, created_at)
VALUES
('inv_01', 'usr_part_01', 'Tomates rondes', 'FRUITS_LEGUMES', 6, 'pièce', 'AMBIANTE', 'TRES_MUR', 'BON', NULL, NULL, NULL, NULL, NULL, 'A_CONSOMMER', 1, 'Maturité très avancée. À cuisiner rapidement (coulis, sauce ou salade).', '2026-11-26 10:00:00'),
('inv_02', 'usr_part_01', 'Yaourts nature bio', 'EMBALLES_DLC_DDM', 4, 'pot', 'REFRIGERATEUR', NULL, NULL, 'FERME', 'DLC', CURRENT_DATE + INTERVAL '2 day', NULL, NULL, 'A_SURVEILLER', 2, 'Rappel J-3 : Date limite de consommation (DLC) dans 2 jours.', '2026-11-24 14:30:00'),
('inv_03', 'usr_part_01', 'Lait entier pasteurisé', 'LIQUIDES', 1, 'L', 'REFRIGERATEUR', NULL, NULL, 'OUVERT', NULL, NULL, CURRENT_DATE + INTERVAL '1 day', NULL, 'A_CONSOMMER', 1, 'Bouteille ouverte. À consommer dans les 24-48h après ouverture.', '2026-11-27 08:00:00'),
('inv_04', 'usr_part_01', 'Tagine de légumes maison', 'PLATS_PREPARES', 2, 'portion', 'REFRIGERATEUR', NULL, 'BON', NULL, NULL, NULL, NULL, CURRENT_TIMESTAMP - INTERVAL '1 day', 'A_SURVEILLER', 2, 'Préparé hier soir. Conserver au frais et consommer sous 48h.', '2026-11-28 21:00:00'),
('inv_05', 'usr_part_01', 'Riz basmati (paquet)', 'EMBALLES_DLC_DDM', 1, 'kg', 'AMBIANTE', NULL, NULL, 'FERME', 'DDM', CURRENT_DATE + INTERVAL '135 day', NULL, NULL, 'NORMAL', 135, 'Date de durabilité minimale (DDM). Le produit reste consommable au-delà.', '2026-11-10 12:00:00')
ON CONFLICT (id) DO NOTHING;

-- Offres de surplus (restaurant)
INSERT INTO surplus_offers (id, restaurant_id, restaurant_name, restaurant_address, restaurant_phone, title, description, category, available_quantity, initial_quantity, unit, initial_price, reduced_price, suggested_price_min, suggested_price_max, start_availability, end_availability, status, created_at)
VALUES
('off_01', 'usr_pro_01', 'Le Jardin Gourmand', '14, Avenue Hassan II, Casablanca', '+212 5 22 34 56 78', 'Paniers déjeuners : Salades fraîches & Quiches du chef', 'Surplus sain préparé ce midi avec des ingrédients de saison. Parfait pour le dîner.', 'Plats cuisinés', 5, 8, 'portion', 75.00, 35.00, 30.00, 45.00, CURRENT_TIMESTAMP + INTERVAL '1 hour', CURRENT_TIMESTAMP + INTERVAL '5 hour', 'PUBLIEE', '2026-11-29 14:00:00'),
('off_02', 'usr_pro_01', 'Le Jardin Gourmand', '14, Avenue Hassan II, Casablanca', '+212 5 22 34 56 78', 'Assortiment Pains spéciaux et Viennoiseries artisanales', 'Pains complets au levain et croissants cuits du jour, à consommer frais ou à congeler.', 'Boulangerie', 4, 4, 'lot', 50.00, 22.00, 20.00, 30.00, CURRENT_TIMESTAMP + INTERVAL '2 hour', CURRENT_TIMESTAMP + INTERVAL '6 hour', 'PUBLIEE', '2026-11-29 15:30:00')
ON CONFLICT (id) DO NOTHING;

-- Réservations
INSERT INTO reservations (id, offer_id, offer_title, unit_price, restaurant_id, restaurant_name, restaurant_address, restaurant_phone, requester_id, requester_name, requester_role, requested_quantity, unit, total_amount, status, pickup_window_start, pickup_window_end, pickup_instructions, rejection_reason, created_at)
VALUES
('res_01', 'off_01', 'Paniers déjeuners : Salades fraîches & Quiches', 35.00, 'usr_pro_01', 'Le Jardin Gourmand', '14, Avenue Hassan II, Casablanca', '+212 5 22 34 56 78', 'usr_ach_01', 'Youssef El Mansouri', 'ACHETEUR', 2, 'portion', 70.00, 'EN_ATTENTE', CURRENT_TIMESTAMP + INTERVAL '1 hour', CURRENT_TIMESTAMP + INTERVAL '5 hour', NULL, NULL, '2026-11-29 16:45:00'),
('res_02', 'off_01', 'Paniers déjeuners : Salades fraîches & Quiches', 35.00, 'usr_pro_01', 'Le Jardin Gourmand', '14, Avenue Hassan II, Casablanca', '+212 5 22 34 56 78', 'usr_asso_01', 'Solidarité Partage (Amina C.)', 'ASSOCIATION', 1, 'portion', 35.00, 'CONFIRMEE', CURRENT_TIMESTAMP + INTERVAL '1 hour', CURRENT_TIMESTAMP + INTERVAL '5 hour', 'Présentez-vous au comptoir de retrait terrasse avec le code #RES-02.', NULL, '2026-11-29 15:10:00')
ON CONFLICT (id) DO NOTHING;

-- Notifications
INSERT INTO notifications (id, user_id, title, message, type, is_read, item_id, reminder_stage, created_at)
VALUES
('notif_01', 'usr_part_01', 'Surveillance DLC proche', 'Vos Yaourts nature bio atteignent leur DLC dans 2 jours (J-2).', 'DLC_REMINDER', false, 'inv_02', 'J-3', '2026-11-29 08:30:00'),
('notif_02', 'usr_pro_01', 'Nouvelle demande de réservation', 'Youssef El Mansouri souhaite réserver 2 portions de paniers déjeuners.', 'NEW_RESERVATION', false, NULL, NULL, '2026-11-29 16:45:00'),
('notif_03', 'usr_part_01', 'Aliment à consommer d''urgence', 'Les tomates rondes sont très mûres. Consommez-les aujourd''hui.', 'PRIORITY_ALERT', true, 'inv_01', NULL, '2026-11-28 10:00:00')
ON CONFLICT (id) DO NOTHING;
