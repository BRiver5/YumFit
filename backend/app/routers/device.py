from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_device_uuid, get_or_create_device

router = APIRouter(prefix="/device", tags=["device"])


@router.get("", response_model=schemas.DeviceOut)
def get_device(device: models.Device = Depends(get_or_create_device)):
    return device


@router.put("", response_model=schemas.DeviceOut)
def update_device(
    payload: schemas.DeviceUpdate,
    device: models.Device = Depends(get_or_create_device),
    db: Session = Depends(get_db),
):
    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(device, key, value)
    db.commit()
    db.refresh(device)
    return device


@router.post("/reset")
def reset_device_data(
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    db.query(models.LogEntry).filter(models.LogEntry.device_uuid == device_uuid).delete()
    db.query(models.PresetIngredient).filter(
        models.PresetIngredient.preset_id.in_(
            db.query(models.Preset.id).filter(models.Preset.device_uuid == device_uuid)
        )
    ).delete(synchronize_session=False)
    db.query(models.Preset).filter(models.Preset.device_uuid == device_uuid).delete()
    db.query(models.DailyMetric).filter(models.DailyMetric.device_uuid == device_uuid).delete()
    db.query(models.Food).filter(models.Food.owner_uuid == device_uuid).delete()
    db.commit()
    return {"ok": True}
