from typing import Generator, List
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.engine import Connection
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from backend.app.core.config import settings

_is_sqlite = settings.DATABASE_URL.lower().startswith("sqlite")
_engine_kwargs = {"pool_pre_ping": True}
if _is_sqlite:
    _engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    _engine_kwargs.update({
        "pool_size": 20,
        "max_overflow": 40,
        "pool_recycle": 1800,
        "pool_timeout": 30,
    })

engine = create_engine(settings.DATABASE_URL, **_engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def ensure_phase13_schema_columns(bind_engine=None) -> List[str]:
    """Idempotently add additive Phase 13 columns on SQLite and PostgreSQL without data loss."""
    target_engine = bind_engine or engine
    inspector = inspect(target_engine)
    existing_tables = set(inspector.get_table_names())
    dialect_name = target_engine.dialect.name.lower()

    float_type = "DOUBLE PRECISION" if dialect_name == "postgresql" else "FLOAT"
    dt_type = "TIMESTAMP" if dialect_name == "postgresql" else "DATETIME"

    migrations = {
        "salons": [
            ("audience", "VARCHAR(20) NOT NULL DEFAULT 'unisex'"),
            ("city", "VARCHAR(100) NOT NULL DEFAULT 'Mumbai'"),
            ("lat", float_type),
            ("lng", float_type),
            ("is_active", "BOOLEAN NOT NULL DEFAULT TRUE"),
        ],
        "professional_profiles": [
            ("audience", "VARCHAR(20) NOT NULL DEFAULT 'unisex'"),
            ("city", "VARCHAR(100) NOT NULL DEFAULT 'Mumbai'"),
            ("area", "VARCHAR(255)"),
            ("lat", float_type),
            ("lng", float_type),
        ],
        "services": [
            ("audience", "VARCHAR(20) NOT NULL DEFAULT 'unisex'"),
            ("service_cities", "VARCHAR(255) NOT NULL DEFAULT 'Bengaluru'"),
            ("salon_id", "VARCHAR(50)"),
            ("professional_id", "INTEGER"),
        ],
        "bookings": [
            ("arrival_otp", "VARCHAR(16)"),
            ("arrival_verified_at", dt_type),
            ("addons_json", "TEXT"),
        ],
        "orders": [
            ("wallet_credit_applied", f"{float_type} NOT NULL DEFAULT 0.0"),
        ],
        "users": [
            ("reset_token_hash", "VARCHAR(128)"),
            ("reset_token_expires_at", dt_type),
            ("reset_attempts", "INTEGER NOT NULL DEFAULT 0"),
            ("otp_code_hash", "VARCHAR(128)"),
            ("otp_expires_at", dt_type),
            ("otp_attempts", "INTEGER NOT NULL DEFAULT 0"),
            ("referral_code", "VARCHAR(32)"),
            ("wallet_credits", f"{float_type} NOT NULL DEFAULT 0.0"),
        ],
    }

    migrations["products"] = [("audience", "VARCHAR(20) NOT NULL DEFAULT 'unisex'")]
    migrations["partner_drafts"] = [("application_data_json", "TEXT")]
    migrations["whatsapp_login_challenges"] = [("failure_reason", "VARCHAR(255)")]
    migrations["coupons"] = [
        ("min_order_amount", f"{float_type} NOT NULL DEFAULT 0.0"),
        ("description", "VARCHAR(255)"),
        ("expires_at", dt_type),
    ]
    migrations["seller_escrow_records"] = [
        ("payout_reference", "VARCHAR(120)"),
    ]

    blob_type = "BYTEA" if dialect_name == "postgresql" else "BLOB"
    id_pk_type = "SERIAL PRIMARY KEY" if dialect_name == "postgresql" else "INTEGER PRIMARY KEY AUTOINCREMENT"
    create_table_stmts: List[str] = []
    if "partner_uploads" not in existing_tables:
        create_table_stmts.append(
            f"""
            CREATE TABLE IF NOT EXISTS partner_uploads (
                id VARCHAR(40) PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                category VARCHAR(60) NOT NULL,
                filename VARCHAR(255) NOT NULL,
                content_type VARCHAR(120) NOT NULL,
                size_bytes INTEGER NOT NULL,
                is_public BOOLEAN NOT NULL DEFAULT FALSE,
                data {blob_type} NOT NULL,
                created_at {dt_type} NOT NULL
            )
            """
        )
    if "whatsapp_login_challenges" not in existing_tables:
        create_table_stmts.append(
            f"""
            CREATE TABLE IF NOT EXISTS whatsapp_login_challenges (
                id {id_pk_type},
                session_id VARCHAR(64) NOT NULL UNIQUE,
                code VARCHAR(16) NOT NULL UNIQUE,
                status VARCHAR(20) NOT NULL DEFAULT 'pending',
                verified_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                verified_phone VARCHAR(50),
                failure_reason VARCHAR(255),
                expires_at {dt_type} NOT NULL,
                created_at {dt_type} NOT NULL,
                verified_at {dt_type}
            )
            """
        )
    if "device_push_tokens" not in existing_tables:
        create_table_stmts.append(
            f"""
            CREATE TABLE IF NOT EXISTS device_push_tokens (
                id {id_pk_type},
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                token VARCHAR(255) NOT NULL UNIQUE,
                platform VARCHAR(32) NOT NULL DEFAULT 'android',
                device_name VARCHAR(120),
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at {dt_type} NOT NULL,
                updated_at {dt_type} NOT NULL
            )
            """
        )
    if "app_telemetry_events" not in existing_tables:
        create_table_stmts.append(
            f"""
            CREATE TABLE IF NOT EXISTS app_telemetry_events (
                id {id_pk_type},
                user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                event_type VARCHAR(32) NOT NULL,
                event_name VARCHAR(100) NOT NULL,
                platform VARCHAR(32) NOT NULL DEFAULT 'web',
                screen VARCHAR(100),
                metadata_json TEXT,
                created_at {dt_type} NOT NULL
            )
            """
        )
    if "deleted_user_audits" not in existing_tables:
        create_table_stmts.append(
            f"""
            CREATE TABLE IF NOT EXISTS deleted_user_audits (
                id {id_pk_type},
                original_user_id INTEGER NOT NULL,
                full_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                phone VARCHAR(50),
                role VARCHAR(50) NOT NULL,
                deleted_by VARCHAR(20) NOT NULL,
                deleted_by_admin_id INTEGER,
                source_panel VARCHAR(50) NOT NULL DEFAULT 'profile',
                reason TEXT,
                original_created_at {dt_type},
                deleted_at {dt_type} NOT NULL
            )
            """
        )
    if "broadcast_campaigns" not in existing_tables:
        create_table_stmts.append(
            f"""
            CREATE TABLE IF NOT EXISTS broadcast_campaigns (
                id {id_pk_type},
                admin_id INTEGER,
                title VARCHAR(150) NOT NULL,
                body TEXT NOT NULL,
                target VARCHAR(50) NOT NULL,
                channels_json TEXT NOT NULL DEFAULT '["push"]',
                recipient_count INTEGER NOT NULL DEFAULT 0,
                push_sent INTEGER NOT NULL DEFAULT 0,
                push_failed INTEGER NOT NULL DEFAULT 0,
                in_app_sent INTEGER NOT NULL DEFAULT 0,
                email_sent INTEGER NOT NULL DEFAULT 0,
                email_failed INTEGER NOT NULL DEFAULT 0,
                created_at {dt_type} NOT NULL
            )
            """
        )
    if "support_inquiries" not in existing_tables:
        create_table_stmts.append(
            f"""
            CREATE TABLE IF NOT EXISTS support_inquiries (
                id {id_pk_type},
                user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                name VARCHAR(150) NOT NULL,
                email VARCHAR(255) NOT NULL,
                phone VARCHAR(50),
                category VARCHAR(50) NOT NULL DEFAULT 'general',
                subject VARCHAR(200) NOT NULL,
                message TEXT NOT NULL,
                status VARCHAR(30) NOT NULL DEFAULT 'open',
                admin_reply TEXT,
                resolved_by_admin_id INTEGER,
                created_at {dt_type} NOT NULL,
                updated_at {dt_type} NOT NULL
            )
            """
        )
    if "site_settings" not in existing_tables:
        create_table_stmts.append(
            f"""
            CREATE TABLE IF NOT EXISTS site_settings (
                key VARCHAR(100) PRIMARY KEY,
                value TEXT NOT NULL DEFAULT '',
                updated_by_admin_id INTEGER,
                updated_at {dt_type} NOT NULL
            )
            """
        )

    pending = []
    for table_name, columns in migrations.items():
        if table_name not in existing_tables:
            continue
        existing_cols = {col["name"] for col in inspector.get_columns(table_name)}
        for col_name, col_def in columns:
            if col_name not in existing_cols:
                pending.append((table_name, col_name, f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_def}"))

    audience_tables = [t for t in ("services", "salons", "products", "professional_profiles") if t in existing_tables]
    normalize_stmts = [
        f"UPDATE {t} SET audience = 'unisex' WHERE audience IS NULL OR audience = '' OR audience = 'unspecified'"
        for t in audience_tables
    ]
    if dialect_name == "postgresql" and "device_push_tokens" in existing_tables:
        normalize_stmts.append("ALTER TABLE device_push_tokens ALTER COLUMN user_id DROP NOT NULL")

    if not pending and not normalize_stmts and not create_table_stmts:
        return []

    added: List[str] = []
    if isinstance(target_engine, Connection):
        for ddl in create_table_stmts:
            target_engine.execute(text(ddl))
            added.append("partner_uploads")
        for table_name, col_name, ddl in pending:
            target_engine.execute(text(ddl))
            added.append(f"{table_name}.{col_name}")
        for sql in normalize_stmts:
            target_engine.execute(text(sql))
    else:
        with target_engine.begin() as conn:
            for ddl in create_table_stmts:
                conn.execute(text(ddl))
                added.append("partner_uploads")
            for table_name, col_name, ddl in pending:
                conn.execute(text(ddl))
                added.append(f"{table_name}.{col_name}")
            for sql in normalize_stmts:
                conn.execute(text(sql))

    return added


def ensure_performance_indexes(bind_engine=None) -> List[str]:
    """Idempotently create hot-path composite and lookup indexes on PostgreSQL and SQLite."""
    target_engine = bind_engine or engine
    inspector = inspect(target_engine)
    existing_tables = set(inspector.get_table_names())

    index_specs = [
        ("salons", "idx_salons_city_audience", "CREATE INDEX IF NOT EXISTS idx_salons_city_audience ON salons (city, audience)"),
        ("services", "idx_services_active_aud_cat", "CREATE INDEX IF NOT EXISTS idx_services_active_aud_cat ON services (is_active, audience, category)"),
        ("products", "idx_products_active_aud_cat", "CREATE INDEX IF NOT EXISTS idx_products_active_aud_cat ON products (is_active, audience, category)"),
        ("bookings", "idx_bookings_customer_created", "CREATE INDEX IF NOT EXISTS idx_bookings_customer_created ON bookings (customer_id, created_at)"),
        ("bookings", "idx_bookings_pro_slot", "CREATE INDEX IF NOT EXISTS idx_bookings_pro_slot ON bookings (professional, date, time)"),
        ("orders", "idx_orders_customer_created", "CREATE INDEX IF NOT EXISTS idx_orders_customer_created ON orders (customer_id, created_at)"),
        ("notifications", "idx_notifications_user_read_created", "CREATE INDEX IF NOT EXISTS idx_notifications_user_read_created ON notifications (user_id, is_read, created_at)"),
        ("users", "idx_users_phone", "CREATE INDEX IF NOT EXISTS idx_users_phone ON users (phone)"),
        ("device_push_tokens", "idx_push_tokens_user_active", "CREATE INDEX IF NOT EXISTS idx_push_tokens_user_active ON device_push_tokens (user_id, is_active)"),
        ("app_telemetry_events", "idx_telemetry_type_created", "CREATE INDEX IF NOT EXISTS idx_telemetry_type_created ON app_telemetry_events (event_type, created_at)"),
        ("whatsapp_login_challenges", "idx_wa_login_session", "CREATE INDEX IF NOT EXISTS idx_wa_login_session ON whatsapp_login_challenges (session_id)"),
        ("whatsapp_login_challenges", "idx_wa_login_code", "CREATE INDEX IF NOT EXISTS idx_wa_login_code ON whatsapp_login_challenges (code)"),
    ]

    stmts = [(name, ddl) for table, name, ddl in index_specs if table in existing_tables]
    if not stmts:
        return []

    ensured: List[str] = []
    if isinstance(target_engine, Connection):
        for name, ddl in stmts:
            target_engine.execute(text(ddl))
            ensured.append(name)
    else:
        with target_engine.begin() as conn:
            for name, ddl in stmts:
                conn.execute(text(ddl))
                ensured.append(name)
    return ensured


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
