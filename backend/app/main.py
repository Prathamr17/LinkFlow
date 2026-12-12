import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy.exc import SQLAlchemyError
from starlette.concurrency import run_in_threadpool

from app.api.urls import router as url_router
from app.api.auth import router as auth_router

from app.api.tasks import router as tasks_router

from app.api.webhooks import router as webhooks_router

from app.api.retry_demo import router as retry_demo_router

from app.api.timeout_demo import router as timeout_demo_router

from app.api.realtime import router as realtime_router
from app.core.database import warm_write_pool

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await run_in_threadpool(warm_write_pool)
    except SQLAlchemyError as error:
        logger.warning("Write pool warm-up failed (%s)", type(error).__name__)
    yield


app = FastAPI(
    title = "Linkflow API",
    description = "A production-oriented URL shortener backend",
    version = "1.0.0",
    lifespan=lifespan,
)

app.include_router(url_router)
app.include_router(auth_router)
app.include_router(tasks_router)
app.include_router(webhooks_router)
app.include_router(retry_demo_router)
app.include_router(timeout_demo_router)
app.include_router(realtime_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to Linkflow API",
        "status": "running"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "Linkflow API"
    }
