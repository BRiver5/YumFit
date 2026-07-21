from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_device_uuid

router = APIRouter(prefix="/presets", tags=["presets"])


def _to_out(preset: models.Preset) -> schemas.PresetOut:
    ingredients = [
        schemas.PresetIngredientOut(
            food_id=ing.food_id,
            food_name=ing.food.name,
            food_icon=ing.food.icon,
            quantity=ing.quantity,
            kcal=ing.food.kcal * ing.quantity,
        )
        for ing in preset.ingredients
    ]
    total_kcal = sum(i.kcal for i in ingredients)
    total_carbs = sum(ing.food.carbs_g * ing.quantity for ing in preset.ingredients)
    total_protein = sum(ing.food.protein_g * ing.quantity for ing in preset.ingredients)
    total_fat = sum(ing.food.fat_g * ing.quantity for ing in preset.ingredients)
    return schemas.PresetOut(
        id=preset.id,
        name=preset.name,
        icon=preset.icon,
        ingredients=ingredients,
        total_kcal=total_kcal,
        total_carbs_g=total_carbs,
        total_protein_g=total_protein,
        total_fat_g=total_fat,
    )


@router.get("", response_model=list[schemas.PresetOut])
def list_presets(
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    presets = (
        db.query(models.Preset)
        .filter(models.Preset.device_uuid == device_uuid)
        .order_by(models.Preset.id.desc())
        .all()
    )
    return [_to_out(p) for p in presets]


@router.post("", response_model=schemas.PresetOut)
def create_preset(
    payload: schemas.PresetCreate,
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    for ing in payload.ingredients:
        if db.get(models.Food, ing.food_id) is None:
            raise HTTPException(status_code=404, detail=f"Food {ing.food_id} not found")

    preset = models.Preset(device_uuid=device_uuid, name=payload.name, icon=payload.icon)
    preset.ingredients = [
        models.PresetIngredient(food_id=ing.food_id, quantity=ing.quantity)
        for ing in payload.ingredients
    ]
    db.add(preset)
    db.commit()
    db.refresh(preset)
    return _to_out(preset)


@router.put("/{preset_id}", response_model=schemas.PresetOut)
def update_preset(
    preset_id: int,
    payload: schemas.PresetCreate,
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    preset = db.get(models.Preset, preset_id)
    if preset is None or preset.device_uuid != device_uuid:
        raise HTTPException(status_code=404, detail="Preset not found")

    for ing in payload.ingredients:
        if db.get(models.Food, ing.food_id) is None:
            raise HTTPException(status_code=404, detail=f"Food {ing.food_id} not found")

    preset.name = payload.name
    preset.icon = payload.icon
    preset.ingredients = [
        models.PresetIngredient(food_id=ing.food_id, quantity=ing.quantity)
        for ing in payload.ingredients
    ]
    db.commit()
    db.refresh(preset)
    return _to_out(preset)


@router.delete("/{preset_id}")
def delete_preset(
    preset_id: int,
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    preset = db.get(models.Preset, preset_id)
    if preset is None or preset.device_uuid != device_uuid:
        raise HTTPException(status_code=404, detail="Preset not found")
    db.delete(preset)
    db.commit()
    return {"ok": True}


@router.post("/{preset_id}/log", response_model=schemas.LogListOut)
def log_preset(
    preset_id: int,
    device_uuid: str = Depends(get_device_uuid),
    db: Session = Depends(get_db),
):
    from .logs import _to_out as log_to_out

    preset = db.get(models.Preset, preset_id)
    if preset is None or preset.device_uuid != device_uuid:
        raise HTTPException(status_code=404, detail="Preset not found")

    created = []
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    for ing in preset.ingredients:
        entry = models.LogEntry(
            device_uuid=device_uuid,
            food_id=ing.food_id,
            quantity=ing.quantity,
            logged_at=now,
            kcal=ing.food.kcal * ing.quantity,
            carbs_g=ing.food.carbs_g * ing.quantity,
            protein_g=ing.food.protein_g * ing.quantity,
            fat_g=ing.food.fat_g * ing.quantity,
        )
        db.add(entry)
        created.append(entry)
    db.commit()
    for entry in created:
        db.refresh(entry)

    total = sum(e.kcal for e in created)
    return schemas.LogListOut(entries=[log_to_out(e) for e in created], total_kcal=total)
