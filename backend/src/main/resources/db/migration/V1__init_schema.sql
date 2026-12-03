-- ==========================================
-- V1__init_schema.sql - Trophiva Database Schema
-- ==========================================

-- 1. Table Utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone_number VARCHAR(50),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- 2. Profil Particulier
CREATE TABLE IF NOT EXISTS individual_profiles (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    household_size INTEGER DEFAULT 1,
    dietary_preferences VARCHAR(255)
);

-- 3. Profil Restaurant
CREATE TABLE IF NOT EXISTS restaurant_profiles (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    restaurant_name VARCHAR(150) NOT NULL,
    manager_name VARCHAR(100),
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100),
    phone_number VARCHAR(50),
    opening_hours VARCHAR(255),
    description TEXT
);

-- 4. Profil Association
CREATE TABLE IF NOT EXISTS association_profiles (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    association_name VARCHAR(150) NOT NULL,
    manager_name VARCHAR(100),
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100),
    phone_number VARCHAR(50),
    description TEXT
);

-- 5. Produits alimentaires de référence
CREATE TABLE IF NOT EXISTS food_products (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    default_unit VARCHAR(30),
    image_url VARCHAR(255),
    description TEXT
);

-- 6. Inventaire domestique (Particuliers)
CREATE TABLE IF NOT EXISTS inventory_items (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL,
    unit VARCHAR(30) NOT NULL,
    conservation_mode VARCHAR(50) NOT NULL,
    photo_url VARCHAR(255),
    maturity_level VARCHAR(30),
    condition_state VARCHAR(30),
    container_state VARCHAR(30),
    date_type VARCHAR(10),
    expiration_date DATE,
    limit_date DATE,
    preparation_date TIMESTAMP,
    monitoring_priority VARCHAR(30) NOT NULL DEFAULT 'NORMAL',
    days_remaining INTEGER,
    reminder_note VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inventory_user_id ON inventory_items(user_id);
CREATE INDEX idx_inventory_category ON inventory_items(category);
CREATE INDEX idx_inventory_expiration ON inventory_items(expiration_date);

-- 7. Offres de surplus (Restaurants)
CREATE TABLE IF NOT EXISTS surplus_offers (
    id VARCHAR(36) PRIMARY KEY,
    restaurant_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    restaurant_name VARCHAR(150) NOT NULL,
    restaurant_address VARCHAR(255),
    restaurant_phone VARCHAR(50),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    available_quantity INTEGER NOT NULL,
    initial_quantity INTEGER NOT NULL,
    unit VARCHAR(30) NOT NULL,
    initial_price NUMERIC(10, 2) NOT NULL,
    reduced_price NUMERIC(10, 2) NOT NULL,
    suggested_price_min NUMERIC(10, 2),
    suggested_price_max NUMERIC(10, 2),
    start_availability TIMESTAMP NOT NULL,
    end_availability TIMESTAMP NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PUBLIEE',
    photo_url VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_offers_restaurant_id ON surplus_offers(restaurant_id);
CREATE INDEX idx_offers_status ON surplus_offers(status);

-- 8. Réservations
CREATE TABLE IF NOT EXISTS reservations (
    id VARCHAR(36) PRIMARY KEY,
    offer_id VARCHAR(36) NOT NULL REFERENCES surplus_offers(id) ON DELETE CASCADE,
    offer_title VARCHAR(200) NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    restaurant_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    restaurant_name VARCHAR(150) NOT NULL,
    restaurant_address VARCHAR(255),
    restaurant_phone VARCHAR(50),
    requester_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    requester_name VARCHAR(150) NOT NULL,
    requester_role VARCHAR(30) NOT NULL,
    requested_quantity INTEGER NOT NULL,
    unit VARCHAR(30) NOT NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'EN_ATTENTE',
    pickup_window_start TIMESTAMP NOT NULL,
    pickup_window_end TIMESTAMP NOT NULL,
    pickup_instructions TEXT,
    rejection_reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reservations_offer_id ON reservations(offer_id);
CREATE INDEX idx_reservations_restaurant_id ON reservations(restaurant_id);
CREATE INDEX idx_reservations_requester_id ON reservations(requester_id);
CREATE INDEX idx_reservations_status ON reservations(status);

-- 9. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    target_url VARCHAR(255),
    item_id VARCHAR(36),
    reminder_stage VARCHAR(20),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_reminder ON notifications(user_id, item_id, reminder_stage);
