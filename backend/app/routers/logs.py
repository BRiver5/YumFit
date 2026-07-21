from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_device_uuid
from ..utils import range_bounds

router = APIRouter(prefix="/logs", tags=["logs"])


def _to_out(entry: models.LogEntry) -> schemas.LogEntryOut:
    return schemas.LogEntryOut(
        id=entry.id,
        food_id=entry.food_id,
        food_name=entry.food.name,
        food_icon=entry.food.icon,
        serving_desc=entry.food.serving_desc,
        quantity=entry.quantity,
        logged_at=entry.logged_at,
        kcal=entry.kcal,
        carbs_g=entry.carbs_g,
        protein_g=entry.protein_g,
        fat_g=entry.fat_g,
    )


@router.get("", response_model=schemas.LogListOut)
def list_logs(
    range: str = Query(default="day", pattern="^(day|week|month)$"),
    date_: date = Query(default_factory=date.today, alias="date"),
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    start_dt, end_dt = range_bounds(range, date_)
    entries = (
        db.query(models.LogEntry)
        .filter(
            models.LogEntry.device_uuid == device_uuid,
            models.LogEntry.logged_at >= start_dt,
            models.LogEntry.logged_at <= end_dt,
        )
        .order_by(models.LogEntry.logged_at.desc())
        .all()
    )
    total = sum(e.kcal for e in entries)
    return schemas.LogListOut(entries=[_to_out(e) for e in entries], total_kcal=total)


@router.post("", response_model=schemas.LogEntryOut)
def create_log(
    payload: schemas.LogEntryCreate,
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    food = db.get(models.Food, payload.food_id)
    if food is None:
        raise HTTPException(status_code=404, detail="Food not found")

    entry = models.LogEntry(
        device_uuid=device_uuid,
        food_id=food.id,
        quantity=payload.quantity,
        logged_at=datetime.now(timezone.utc).replace(tzinfo=None),
        kcal=food.kcal * payload.quantity,
        carbs_g=food.carbs_g * payload.quantity,
        protein_g=food.protein_g * payload.quantity,
        fat_g=food.fat_g * payload.quantity,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return _to_out(entry)


@router.delete("/{entry_id}")
def delete_log(
    entry_id: int,
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    entry = db.get(models.LogEntry, entry_id)
    if entry is None or entry.device_uuid != device_uuid:
        raise HTTPException(status_code=404, detail="Log entry not found")
    db.delete(entry)
    db.commit()
    return {"ok": True}
