from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_device_uuid

router = APIRouter(prefix="/metrics", tags=["metrics"])


def _get_or_create(db: Session, device_uuid: str, date_: date) -> models.DailyMetric:
    metric = db.get(models.DailyMetric, {"device_uuid": device_uuid, "date": date_})
    if metric is None:
        metric = models.DailyMetric(device_uuid=device_uuid, date=date_)
        db.add(metric)
        db.commit()
        db.refresh(metric)
    return metric


@router.get("", response_model=schemas.DailyMetricOut)
def get_metric(
    date_: date = Query(default_factory=date.today, alias="date"),
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    return _get_or_create(db, device_uuid, date_)


@router.put("", response_model=schemas.DailyMetricOut)
def update_metric(
    payload: schemas.DailyMetricUpdate,
    date_: date = Query(default_factory=date.today, alias="date"),
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    metric = _get_or_create(db, device_uuid, date_)
    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(metric, key, value)
    db.commit()
    db.refresh(metric)
    return metric
