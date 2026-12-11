
import logging
import time

from app.core.celery_app import celery_app


logger = logging.getLogger(__name__)


@celery_app.task(name="app.tasks.demo.process_message")
def process_message(message: str):

    logger.info("Starting task: %s", message)

    # Simulate a slow background operation
    # time.sleep(5)

    logger.info("Completed task: %s", message)

    return {
        "status": "completed",
        "message": message,
    }
