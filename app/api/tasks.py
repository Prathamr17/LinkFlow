
from fastapi import APIRouter
from pydantic import BaseModel

from celery.result import AsyncResult

from app.core.celery_app import celery_app
from app.tasks.demo import process_message

from app.tasks.analytics import generate_analytics_report

router = APIRouter(
    prefix="/api/v1/tasks",
    tags=["Background Tasks"],
)


class TaskRequest(BaseModel):
    message: str

class AnalyticsReportRequest(BaseModel):
    analytics_data: list[dict]

@router.post("/demo", status_code=202)
def submit_demo_task(payload: TaskRequest):

    task = process_message.delay(payload.message)

    return {
        "message": "Background task submitted successfully",
        "task_id": task.id,
        "status": "PENDING",
    }


@router.get("/{task_id}")
def get_task_status(task_id: str):

    task_result = AsyncResult(
        task_id,
        app=celery_app,
    )

    response = {
        "task_id": task_id,
        "status": task_result.status,
    }

    if task_result.successful():
        response["result"] = task_result.result

    elif task_result.failed():
        response["error"] = str(task_result.result)

    return response

@router.post("/analytics", status_code=202)
def submit_analytics_report(payload: AnalyticsReportRequest):
    task = generate_analytics_report.delay(payload.analytics_data)

    return {
        "message": "Analytics report job submitted successfully",
        "task_id": task.id,
        "status": "PENDING",
    }