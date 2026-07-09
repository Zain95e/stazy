-- Stazy database schema (PostgreSQL 15+)
-- Mirrors the TypeORM entities in backend/src/**/entities.
-- Run with: psql -U <user> -d stazy_db -f schema.sql
-- Note: if TypeORM's `synchronize: true` is enabled (development only), it will
-- create/update these tables automatically. Use this file for production setups
-- where you manage schema/migrations explicitly.

CREATE EXTENSION IF NOT EXISTS "pgcrypto"; -- for gen_random_uuid()

CREATE TYPE user_role AS ENUM ('student', 'manager', 'admin');
CREATE TYPE user_verification_status AS ENUM ('pending', 'verified', 'suspended');
CREATE TYPE hostel_status AS ENUM ('pending_verification', 'active', 'rejected');
CREATE TYPE booking_status AS ENUM ('pending_approval', 'approved', 'rejected', 'cancelled', 'expired');

CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name           VARCHAR(120) NOT NULL,
    email               VARCHAR(255) NOT NULL UNIQUE,
    phone               VARCHAR(30),
    password_hash       TEXT NOT NULL,
    role                user_role NOT NULL DEFAULT 'student',
    verification_status user_verification_status NOT NULL DEFAULT 'pending',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE hostels (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                        VARCHAR(150) NOT NULL,
    description                 TEXT NOT NULL,
    city                        VARCHAR(60) NOT NULL,
    address                     VARCHAR(255) NOT NULL,
    latitude                    DOUBLE PRECISION NOT NULL,
    longitude                   DOUBLE PRECISION NOT NULL,
    nearest_university          VARCHAR(120) NOT NULL,
    distance_to_university_km   DOUBLE PRECISION NOT NULL DEFAULT 0,
    amenities                   TEXT[] NOT NULL DEFAULT '{}',
    image_urls                  TEXT[] NOT NULL DEFAULT '{}',
    status                      hostel_status NOT NULL DEFAULT 'pending_verification',
    has_unreviewed_edits        BOOLEAN NOT NULL DEFAULT false,
    rejection_reason            TEXT,
    manager_id                  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_hostels_status ON hostels(status);
CREATE INDEX idx_hostels_city ON hostels(city);
CREATE INDEX idx_hostels_distance ON hostels(distance_to_university_km);

CREATE TABLE rooms (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_type         VARCHAR(60) NOT NULL,
    price_per_month   NUMERIC(10, 2) NOT NULL,
    total_capacity    INTEGER NOT NULL DEFAULT 1,
    available_count   INTEGER NOT NULL DEFAULT 1,
    hostel_id         UUID NOT NULL REFERENCES hostels(id) ON DELETE CASCADE
);
CREATE INDEX idx_rooms_price ON rooms(price_per_month);
CREATE INDEX idx_rooms_hostel ON rooms(hostel_id);

CREATE TABLE bookings (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    room_id           UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    status            booking_status NOT NULL DEFAULT 'pending_approval',
    move_in_date      DATE NOT NULL,
    respond_by_date   TIMESTAMPTZ NOT NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_bookings_student ON bookings(student_id);
CREATE INDEX idx_bookings_status ON bookings(status);

CREATE TABLE reviews (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    hostel_id     UUID NOT NULL REFERENCES hostels(id) ON DELETE CASCADE,
    rating        SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment       TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_reviews_hostel ON reviews(hostel_id);
