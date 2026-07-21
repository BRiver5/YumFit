from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine, SessionLocal
from . import models
from .seed_data import FOODS
from .routers import foods, logs, presets, metrics, stats, device

Base.metadata.create_all(bind=engine)


def _seed_foods() -> None:
    db = SessionLocal()
    try:
        if db.query(models.Food).filter(models.Food.owner_uuid.is_(None)).count() == 0:
            db.bulk_save_objects([models.Food(**f, is_custom=False, owner_uuid=None) for f in FOODS])
            db.commit()
    finally:
        db.close()


_seed_foods()

app = FastAPI(title="YumFit API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(foods.router)
app.include_router(logs.router)
app.include_router(presets.router)
app.include_router(metrics.router)
app.include_router(stats.router)
app.include_router(device.router)


@app.get("/health")
def health():
    return {"status": "ok"}
