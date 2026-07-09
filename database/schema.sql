-- Stazy database schema (PostgreSQL 15+)
-- Mirrors the TypeORM entities in backend/src/**/entities (column names are
-- camelCase, matching TypeORM's default naming strategy - no custom strategy
-- is configured, so this is NOT snake_case).
-- Run with: psql -U <user> -d stazy_db -f schema.sql
-- Note: with `synchronize: true` (backend/src/config/typeorm.config.ts,
-- default outside NODE_ENV=production), TypeORM creates/updates these tables
-- automatically and this file is not required. Use it for a production setup
-- where you manage schema via migrations instead of synchronize.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";  -- for uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS "pg_trgm";    -- typo-tolerant search (HostelsService#browse)

CREATE TYPE users_role_enum AS ENUM ('student', 'manager', 'admin');
CREATE TYPE users_verificationstatus_enum AS ENUM ('pending', 'verified', 'suspended');
CREATE TYPE hostels_status_enum AS ENUM ('pending_verification', 'active', 'rejected');
CREATE TYPE bookings_status_enum AS ENUM ('pending_approval', 'approved', 'rejected', 'cancelled', 'expired');

CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "fullName"          VARCHAR(120) NOT NULL,
    email               VARCHAR NOT NULL UNIQUE,
    phone               VARCHAR,
    "passwordHash"      VARCHAR NOT NULL,
    role                users_role_enum NOT NULL DEFAULT 'student',
    "verificationStatus" users_verificationstatus_enum NOT NULL DEFAULT 'pending',
    "createdAt"         TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt"         TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE hostels (
    id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name                        VARCHAR(150) NOT NULL,
    description                 TEXT NOT NULL,
    city                        VARCHAR(60) NOT NULL,
    address                     VARCHAR(255) NOT NULL,
    latitude                    DOUBLE PRECISION NOT NULL,
    longitude                   DOUBLE PRECISION NOT NULL,
    "nearestUniversity"         VARCHAR(120) NOT NULL,
    "distanceToUniversityKm"    DOUBLE PRECISION NOT NULL DEFAULT 0,
    amenities                   TEXT[] NOT NULL DEFAULT '{}',
    "imageUrls"                 TEXT[] NOT NULL DEFAULT '{}',
    status                      hostels_status_enum NOT NULL DEFAULT 'pending_verification',
    "hasUnreviewedEdits"        BOOLEAN NOT NULL DEFAULT false,
    "rejectionReason"           TEXT,
    "managerId"                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    "createdAt"                 TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt"                 TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_hostels_status ON hostels(status);
CREATE INDEX idx_hostels_city ON hostels(city);
CREATE INDEX idx_hostels_distance ON hostels("distanceToUniversityKm");
-- Trigram indexes speed up the fuzzy/typo-tolerant search in HostelsService#browse.
CREATE INDEX idx_hostels_name_trgm ON hostels USING gin (name gin_trgm_ops);
CREATE INDEX idx_hostels_city_trgm ON hostels USING gin (city gin_trgm_ops);
CREATE INDEX idx_hostels_university_trgm ON hostels USING gin ("nearestUniversity" gin_trgm_ops);

CREATE TABLE rooms (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "roomType"        VARCHAR(60) NOT NULL,
    "pricePerMonth"   NUMERIC(10, 2) NOT NULL,
    "totalCapacity"   INTEGER NOT NULL DEFAULT 1,
    "availableCount"  INTEGER NOT NULL DEFAULT 1,
    "hostelId"        UUID NOT NULL REFERENCES hostels(id) ON DELETE CASCADE
);
CREATE INDEX idx_rooms_price ON rooms("pricePerMonth");
CREATE INDEX idx_rooms_hostel ON rooms("hostelId");

CREATE TABLE bookings (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "studentId"       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    "roomId"          UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    status            bookings_status_enum NOT NULL DEFAULT 'pending_approval',
    "moveInDate"      DATE NOT NULL,
    "respondByDate"   TIMESTAMPTZ NOT NULL,
    "createdAt"       TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt"       TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_bookings_student ON bookings("studentId");
CREATE INDEX idx_bookings_status ON bookings(status);

CREATE TABLE reviews (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "studentId"   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    "hostelId"    UUID NOT NULL REFERENCES hostels(id) ON DELETE CASCADE,
    rating        SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment       TEXT NOT NULL,
    "createdAt"   TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_reviews_hostel ON reviews("hostelId");
