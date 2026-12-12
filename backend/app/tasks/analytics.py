
import logging

from app.core.celery_app import celery_app


logger = logging.getLogger(__name__)


@celery_app.task(
    name="app.tasks.analytics.generate_analytics_report"
)
def generate_analytics_report(analytics_data: list):

    logger.info("Starting URL analytics report generation")

    total_urls = len(analytics_data)

    total_clicks = sum(
        item["clicks"] for item in analytics_data
    )

    top_url = max(
        analytics_data,
        key=lambda item: item["clicks"],
        default=None,
    )

    report = {
        "total_urls": total_urls,
        "total_clicks": total_clicks,
        "top_performing_url": top_url,
        "status": "completed",
    }

    logger.info("Analytics report generated successfully")

    return report
