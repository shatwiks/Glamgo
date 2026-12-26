"""add_phase13_schema

Revision ID: 07d4a6f8b201
Revises: 06c3f5e92d34
Create Date: 2026-12-26 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op


revision: str = "07d4a6f8b201"
down_revision: Union[str, Sequence[str], None] = "06c3f5e92d34"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("""
        ALTER TABLE salons ADD COLUMN IF NOT EXISTS audience VARCHAR(20) NOT NULL DEFAULT 'unisex';
        ALTER TABLE salons ADD COLUMN IF NOT EXISTS city VARCHAR(100) NOT NULL DEFAULT 'Mumbai';
        ALTER TABLE salons ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION;
        ALTER TABLE salons ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

        ALTER TABLE professional_profiles ADD COLUMN IF NOT EXISTS audience VARCHAR(20) NOT NULL DEFAULT 'unisex';
        ALTER TABLE professional_profiles ADD COLUMN IF NOT EXISTS city VARCHAR(100) NOT NULL DEFAULT 'Mumbai';
        ALTER TABLE professional_profiles ADD COLUMN IF NOT EXISTS area VARCHAR(255);
        ALTER TABLE professional_profiles ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION;
        ALTER TABLE professional_profiles ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

        ALTER TABLE services ADD COLUMN IF NOT EXISTS audience VARCHAR(20) NOT NULL DEFAULT 'unisex';
        ALTER TABLE services ADD COLUMN IF NOT EXISTS service_cities VARCHAR(255) NOT NULL DEFAULT 'Mumbai,Bengaluru,Delhi';
        ALTER TABLE services ADD COLUMN IF NOT EXISTS salon_id VARCHAR(50);
        ALTER TABLE services ADD COLUMN IF NOT EXISTS professional_id INTEGER;

        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS arrival_otp VARCHAR(16);
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS addons_json TEXT;
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS wallet_credit_applied DOUBLE PRECISION NOT NULL DEFAULT 0.0;

        ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_hash VARCHAR(128);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires_at TIMESTAMP;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_attempts INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_code_hash VARCHAR(128);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_expires_at TIMESTAMP;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_attempts INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code VARCHAR(32);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS wallet_credits DOUBLE PRECISION NOT NULL DEFAULT 0.0;

        ALTER TABLE products ADD COLUMN IF NOT EXISTS audience VARCHAR(20) NOT NULL DEFAULT 'unisex';
        ALTER TABLE partner_drafts ADD COLUMN IF NOT EXISTS application_data_json TEXT;

        CREATE TABLE IF NOT EXISTS partner_uploads (
            id VARCHAR(40) PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            category VARCHAR(60) NOT NULL,
            filename VARCHAR(255) NOT NULL,
            content_type VARCHAR(120) NOT NULL,
            size_bytes INTEGER NOT NULL,
            is_public BOOLEAN NOT NULL DEFAULT FALSE,
            data BYTEA NOT NULL,
            created_at TIMESTAMP NOT NULL
        );
        CREATE TABLE IF NOT EXISTS device_push_tokens (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            token VARCHAR(255) NOT NULL UNIQUE,
            platform VARCHAR(32) NOT NULL DEFAULT 'android',
            device_name VARCHAR(120),
            is_active BOOLEAN NOT NULL DEFAULT TRUE,
            created_at TIMESTAMP NOT NULL,
            updated_at TIMESTAMP NOT NULL
        );
        CREATE TABLE IF NOT EXISTS app_telemetry_events (
            id SERIAL PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
            event_type VARCHAR(32) NOT NULL,
            event_name VARCHAR(100) NOT NULL,
            platform VARCHAR(32) NOT NULL DEFAULT 'web',
            screen VARCHAR(100),
            metadata_json TEXT,
            created_at TIMESTAMP NOT NULL
        );
    """)


def downgrade() -> None:
    op.execute("""
        DROP TABLE IF EXISTS app_telemetry_events;
        DROP TABLE IF EXISTS device_push_tokens;
        DROP TABLE IF EXISTS partner_uploads;

        ALTER TABLE partner_drafts DROP COLUMN IF EXISTS application_data_json;
        ALTER TABLE products DROP COLUMN IF EXISTS audience;
        ALTER TABLE users DROP COLUMN IF EXISTS wallet_credits;
        ALTER TABLE users DROP COLUMN IF EXISTS referral_code;
        ALTER TABLE users DROP COLUMN IF EXISTS otp_attempts;
        ALTER TABLE users DROP COLUMN IF EXISTS otp_expires_at;
        ALTER TABLE users DROP COLUMN IF EXISTS otp_code_hash;
        ALTER TABLE users DROP COLUMN IF EXISTS reset_attempts;
        ALTER TABLE users DROP COLUMN IF EXISTS reset_token_expires_at;
        ALTER TABLE users DROP COLUMN IF EXISTS reset_token_hash;
        ALTER TABLE orders DROP COLUMN IF EXISTS wallet_credit_applied;
        ALTER TABLE bookings DROP COLUMN IF EXISTS addons_json;
        ALTER TABLE bookings DROP COLUMN IF EXISTS arrival_otp;
        ALTER TABLE services DROP COLUMN IF EXISTS professional_id;
        ALTER TABLE services DROP COLUMN IF EXISTS salon_id;
        ALTER TABLE services DROP COLUMN IF EXISTS service_cities;
        ALTER TABLE services DROP COLUMN IF EXISTS audience;
        ALTER TABLE professional_profiles DROP COLUMN IF EXISTS lng;
        ALTER TABLE professional_profiles DROP COLUMN IF EXISTS lat;
        ALTER TABLE professional_profiles DROP COLUMN IF EXISTS area;
        ALTER TABLE professional_profiles DROP COLUMN IF EXISTS city;
        ALTER TABLE professional_profiles DROP COLUMN IF EXISTS audience;
        ALTER TABLE salons DROP COLUMN IF EXISTS lng;
        ALTER TABLE salons DROP COLUMN IF EXISTS lat;
        ALTER TABLE salons DROP COLUMN IF EXISTS city;
        ALTER TABLE salons DROP COLUMN IF EXISTS audience;
    """)
