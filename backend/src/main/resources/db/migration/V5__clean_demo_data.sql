-- ==========================================
-- V5__clean_demo_data.sql - Suppression des données fictives de démo
-- ==========================================

DELETE FROM notifications WHERE user_id IN ('usr_part_01', 'usr_pro_01', 'usr_ach_01', 'usr_asso_01');
DELETE FROM reservations WHERE buyer_id IN ('usr_part_01', 'usr_pro_01', 'usr_ach_01', 'usr_asso_01')
   OR requester_id IN ('usr_part_01', 'usr_pro_01', 'usr_ach_01', 'usr_asso_01');
DELETE FROM surplus_offers WHERE restaurant_id IN ('usr_part_01', 'usr_pro_01', 'usr_ach_01', 'usr_asso_01');
DELETE FROM inventory_items WHERE user_id IN ('usr_part_01', 'usr_pro_01', 'usr_ach_01', 'usr_asso_01');
DELETE FROM users WHERE id IN ('usr_part_01', 'usr_pro_01', 'usr_ach_01', 'usr_asso_01');
