from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_device_uuid

router = APIRouter(prefix="/foods", tags=["foods"])


@router.get("", response_model=list[schemas.FoodOut])
def list_foods(
    search: Optional[str] = Query(default=None),
    filter: Optional[str] = Query(default="all", pattern="^(all|custom)$"),
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    query = db.query(models.Food)

    if filter == "custom":
        query = query.filter(models.Food.owner_uuid == device_uuid)
    else:
        query = query.filter(
            or_(models.Food.owner_uuid.is_(None), models.Food.owner_uuid == device_uuid)
        )

    if search:
        query = query.filter(models.Food.name.ilike(f"%{search}%"))

    return query.order_by(models.Food.name).all()


@router.post("", response_model=schemas.FoodOut)
def create_custom_food(
    payload: schemas.FoodCreate,
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    food = models.Food(**payload.model_dump(), is_custom=True, owner_uuid=device_uuid)
    db.add(food)
    db.commit()
    db.refresh(food)
    return food
