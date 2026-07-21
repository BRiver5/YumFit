from datetime import datetime, date
from typing import Optional, List

from pydantic import BaseModel, ConfigDict, Field


class FoodBase(BaseModel):
    name: str
    icon: str = "🍽️"
    serving_desc: str
    kcal: float
    carbs_g: float = 0
    protein_g: float = 0
    fat_g: float = 0


class FoodCreate(FoodBase):
    pass


class FoodOut(FoodBase):
    id: int
    is_custom: bool

    model_config = ConfigDict(from_attributes=True)


class LogEntryCreate(BaseModel):
    food_id: int
    quantity: float = 1


class LogEntryOut(BaseModel):
    id: int
    food_id: int
    food_name: str
    food_icon: str
    serving_desc: str
    quantity: float
    logged_at: datetime
    kcal: float
    carbs_g: float
    protein_g: float
    fat_g: float

    model_config = ConfigDict(from_attributes=True)


class LogListOut(BaseModel):
    entries: List[LogEntryOut]
    total_kcal: float


class PresetIngredientIn(BaseModel):
    food_id: int
    quantity: float = 1


class PresetIngredientOut(BaseModel):
    food_id: int
    food_name: str
    food_icon: str
    quantity: float
    kcal: float

    model_config = ConfigDict(from_attributes=True)


class PresetCreate(BaseModel):
    name: str
    icon: str = "🥗"
    ingredients: List[PresetIngredientIn]


class PresetOut(BaseModel):
    id: int
    name: str
    icon: str
    ingredients: List[PresetIngredientOut]
    total_kcal: float
    total_carbs_g: float
    total_protein_g: float
    total_fat_g: float

    model_config = ConfigDict(from_attributes=True)


class DailyMetricOut(BaseModel):
    date: date
    steps: int
    water_glasses: int
    exercise_minutes: int
    weight: Optional[float] = None

    model_config = ConfigDict(from_attributes=True)


class DailyMetricUpdate(BaseModel):
    steps: Optional[int] = None
    water_glasses: Optional[int] = None
    exercise_minutes: Optional[int] = None
    weight: Optional[float] = None


class MacroSplit(BaseModel):
    carbs_g: float
    protein_g: float
    fat_g: float


class TargetRange(BaseModel):
    min: float
    max: float


class StatsOut(BaseModel):
    range: str
    date: date
    has_data: bool
    kcal_total: float
    kcal_target: float
    target_range: TargetRange
    macros_actual: MacroSplit
    macros_recommended: MacroSplit
    exercise_minutes: int
    weight: Optional[float] = None


class DeviceOut(BaseModel):
    uuid: str
    daily_kcal_target: int
    units: str
    nickname: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class DeviceUpdate(BaseModel):
    daily_kcal_target: Optional[int] = Field(default=None, ge=500, le=10000)
    units: Optional[str] = None
    nickname: Optional[str] = None
