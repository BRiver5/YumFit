from fastapi import Header, Depends, HTTPException
from sqlalchemy.orm import Session

from .database import get_db
from . import models


def get_device_uuid(x_device_id: str = Header(..., alias="X-Device-Id")) -> str:
    if not x_device_id or len(x_device_id) < 8:
        raise HTTPException(status_code=400, detail="Missing or invalid X-Device-Id header")
    return x_device_id


def get_or_create_device(
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
) -> models.Device:
    device = db.get(models.Device, device_uuid)
    if device is None:
        device = models.Device(uuid=device_uuid)
        db.add(device)
        db.commit()
        db.refresh(device)
    return device
