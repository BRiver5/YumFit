from datetime import datetime, timezone, date as date_type


def _utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)

from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    Boolean,
    ForeignKey,
    DateTime,
    Date,
    ForeignKeyConstraint,
)
from sqlalchemy.orm import relationship

from .database import Base


class Device(Base):
    __tablename__ = "devices"

    uuid = Column(String, primary_key=True, index=True)
    daily_kcal_target = Column(Integer, nullable=False, default=2000)
    units = Column(String, nullable=False, default="kg")
    nickname = Column(String, nullable=True)


class Food(Base):
    __tablename__ = "foods"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    icon = Column(String, nullable=False, default="🍽️")
    serving_desc = Column(String, nullable=False)
    kcal = Column(Float, nullable=False)
    carbs_g = Column(Float, nullable=False, default=0)
    protein_g = Column(Float, nullable=False, default=0)
    fat_g = Column(Float, nullable=False, default=0)
    is_custom = Column(Boolean, nullable=False, default=False)
    owner_uuid = Column(String, ForeignKey("devices.uuid"), nullable=True, index=True)


class LogEntry(Base):
    __tablename__ = "log_entries"

    id = Column(Integer, primary_key=True, index=True)
    device_uuid = Column(String, ForeignKey("devices.uuid"), nullable=False, index=True)
    food_id = Column(Integer, ForeignKey("foods.id"), nullable=False)
    quantity = Column(Float, nullable=False, default=1)
    logged_at = Column(DateTime, nullable=False, default=_utcnow)
    kcal = Column(Float, nullable=False)
    carbs_g = Column(Float, nullable=False, default=0)
    protein_g = Column(Float, nullable=False, default=0)
    fat_g = Column(Float, nullable=False, default=0)

    food = relationship("Food")


class Preset(Base):
    __tablename__ = "presets"

    id = Column(Integer, primary_key=True, index=True)
    device_uuid = Column(String, ForeignKey("devices.uuid"), nullable=False, index=True)
    name = Column(String, nullable=False)
    icon = Column(String, nullable=False, default="🥗")

    ingredients = relationship(
        "PresetIngredient", cascade="all, delete-orphan", back_populates="preset"
    )


class PresetIngredient(Base):
    __tablename__ = "preset_ingredients"

    id = Column(Integer, primary_key=True, index=True)
    preset_id = Column(Integer, ForeignKey("presets.id"), nullable=False, index=True)
    food_id = Column(Integer, ForeignKey("foods.id"), nullable=False)
    quantity = Column(Float, nullable=False, default=1)

    preset = relationship("Preset", back_populates="ingredients")
    food = relationship("Food")


class DailyMetric(Base):
    __tablename__ = "daily_metrics"
    __table_args__ = (ForeignKeyConstraint(["device_uuid"], ["devices.uuid"]),)

    device_uuid = Column(String, primary_key=True)
    date = Column(Date, primary_key=True, default=date_type.today)
    steps = Column(Integer, nullable=False, default=0)
    water_glasses = Column(Integer, nullable=False, default=0)
    exercise_minutes = Column(Integer, nullable=False, default=0)
    weight = Column(Float, nullable=True)
