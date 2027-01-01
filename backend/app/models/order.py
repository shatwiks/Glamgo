from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, Enum
)
from sqlalchemy.orm import relationship
from backend.app.core.database import Base
from backend.app.models.user import OrderStatus


class Coupon(Base):
    __tablename__ = "coupons"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    discount_percent = Column(Float, default=10.0)
    max_discount = Column(Float, default=300.0)
    min_order_amount = Column(Float, default=0.0, nullable=False)
    description = Column(String(255), nullable=True)
    expires_at = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)


class Order(Base):
    __tablename__ = "orders"

    id = Column(String(50), primary_key=True, index=True)  # e.g. GG1234567
    customer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date = Column(String(20), nullable=False)
    subtotal = Column(Float, nullable=False)
    discount = Column(Float, default=0.0)
    shipping_fee = Column(Float, default=0.0, nullable=False)
    total = Column(Float, nullable=False)
    status = Column(Enum(OrderStatus), default=OrderStatus.PLACED, nullable=False)
    payment_method = Column(String(50), default="UPI", nullable=False)
    payment_status = Column(String(50), default="pending", nullable=False)
    razorpay_order_id = Column(String(100), index=True, nullable=True)
    reservation_token = Column(String(64), index=True, nullable=True)
    idempotency_key = Column(String(100), index=True, nullable=True)
    request_fingerprint = Column(String(128), nullable=True)
    payment_expires_at = Column(DateTime, index=True, nullable=True)
    address_label = Column(String(100), default="Home")
    address_text = Column(Text, nullable=False)
    coupon_code = Column(String(50), nullable=True)
    wallet_credit_applied = Column(Float, default=0.0, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    customer = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    suborders = relationship("SubOrder", back_populates="parent_order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(String(50), ForeignKey("orders.id", ondelete="CASCADE"), nullable=False)
    suborder_id = Column(String(60), ForeignKey("suborders.id", ondelete="CASCADE"), nullable=True)
    product_id = Column(String(50), ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    seller_listing_id = Column(Integer, ForeignKey("seller_listings.id", ondelete="SET NULL"), nullable=True)
    seller_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    seller_name = Column(String(255), default="", server_default="", nullable=False)
    sku = Column(String(100), default="", server_default="", nullable=False)
    variant_name = Column(String(100), default="", server_default="", nullable=False)
    name = Column(String(255), nullable=False)
    qty = Column(Integer, nullable=False, default=1)
    price = Column(Float, nullable=False)
    allocated_discount = Column(Float, default=0.0, server_default="0", nullable=False)

    order = relationship("Order", back_populates="items")
    suborder = relationship("SubOrder", back_populates="items")
    product = relationship("Product", back_populates="order_items")
    seller_listing = relationship("SellerListing", back_populates="order_items")
