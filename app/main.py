from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.routers.jobs import router as job_router
from app.routers.auth import router as auth_router
from app.routers.dashboard import router as dashboard_router


app = FastAPI(title="Job Tracker API")

app.include_router(job_router)
app.include_router(auth_router)
app.include_router(dashboard_router)


@app.get("/")
def root(db: Session = Depends(get_db)):
    result = db.execute(text("SELECT 1"))
    return {"database": result.scalar_one()}
