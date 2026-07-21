from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_device_uuid, get_or_create_device
from ..utils import range_bounds, days_in_range

router = APIRouter(prefix="/stats", tags=["stats"])

# Balanced macro split used to translate a kcal target into recommended grams.
CARB_RATIO = 0.40
PROTEIN_RATIO = 0.30
FAT_RATIO = 0.30


def _recommended_macros(kcal_target: float) -> schemas.MacroSplit:
    return schemas.MacroSplit(
        carbs_g=round((kcal_target * CARB_RATIO) / 4, 1),
        protein_g=round((kcal_target * PROTEIN_RATIO) / 4, 1),
        fat_g=round((kcal_target * FAT_RATIO) / 9, 1),
    )


@router.get("", response_model=schemas.StatsOut)
def get_stats(
    range: str = Query(default="day", pattern="^(day|week|month)$"),
    date_: date = Query(default_factory=date.today, alias="date"),
    device_uuid: str = Depends(get_device_uuid),
    device: models.Device = Depends(get_or_create_device),
    db: Session = Depends(get_db),
):
    start_dt, end_dt = range_bounds(range, date_)
    n_days = days_in_range(range, date_)

    entries = (
        db.query(models.LogEntry)
        .filter(
            models.LogEntry.device_uuid == device_uuid,
            models.LogEntry.logged_at >= start_dt,
            models.LogEntry.logged_at <= end_dt,
        )
        .all()
    )

    metrics = (
        db.query(models.DailyMetric)
        .filter(
            models.DailyMetric.device_uuid == device_uuid,
            models.DailyMetric.date >= start_dt.date(),
            models.DailyMetric.date <= end_dt.date(),
        )
        .order_by(models.DailyMetric.date.asc())
        .all()
    )

    kcal_total = sum(e.kcal for e in entries)
    carbs_total = sum(e.carbs_g for e in entries)
    protein_total = sum(e.protein_g for e in entries)
    fat_total = sum(e.fat_g for e in entries)

    exercise_minutes = sum(m.exercise_minutes for m in metrics)
    latest_weight = None
    for m in metrics:
        if m.weight is not None:
            latest_weight = m.weight
    if latest_weight is None:
        fallback = (
            db.query(models.DailyMetric)
            .filter(
                models.DailyMetric.device_uuid == device_uuid,
                models.DailyMetric.date <= end_dt.date(),
                models.DailyMetric.weight.isnot(None),
            )
            .order_by(models.DailyMetric.date.desc())
            .first()
        )
        if fallback is not None:
            latest_weight = fallback.weight

    kcal_target_period = device.daily_kcal_target * n_days
    has_data = len(entries) > 0 or any(
        (m.steps or m.water_glasses or m.exercise_minutes or m.weight) for m in metrics
    )

    return schemas.StatsOut(
        range=range,
        date=date_,
        has_data=has_data,
        kcal_total=kcal_total,
        kcal_target=kcal_target_period,
        target_range=schemas.TargetRange(
            min=kcal_target_period * 0.92, max=kcal_target_period
        ),
        macros_actual=schemas.MacroSplit(
            carbs_g=round(carbs_total, 1),
            protein_g=round(protein_total, 1),
            fat_g=round(fat_total, 1),
        ),
        macros_recommended=_recommended_macros(kcal_target_period),
        exercise_minutes=exercise_minutes,
        weight=latest_weight,
    )
