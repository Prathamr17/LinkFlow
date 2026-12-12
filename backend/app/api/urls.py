
from fastapi import (
    APIRouter,
    HTTPException,
    Depends,
    status
)
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_current_user_id, unauthorized_error
from app.core.config import settings
from app.core.database import get_db, read_database
from app.core.rate_limiter import rate_limit_url_creation
from app.models.url import URL
from app.models.user import User
from app.schemas.url import URLCreate, URLResponse
from app.services.url_service import (
    create_short_url,
    delete_user_url,
    get_url_by_code,
    get_user_urls,
)

router = APIRouter(
    prefix="/api/v1/urls",
    tags=["URL Management"]
)


def short_url_response(url: URL) -> URLResponse:
    public_prefix = str(settings.PUBLIC_SHORT_URL_PREFIX).rstrip("/")
    return URLResponse(
        short_code=url.short_code,
        short_url=f"{public_prefix}/{url.short_code}",
        original_url=url.original_url,
    )


@router.post("", response_model=URLResponse)
@router.post(
    "",
    response_model=URLResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit_url_creation)],
)
def create_url(
    url_data: URLCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    url_record = create_short_url(
        db=db,
        original_url=str(url_data.original_url),
        user_id=current_user.id
    )

    return short_url_response(url_record)

@router.get("/my", response_model=list[URLResponse])
def list_my_urls(
    user_id: int = Depends(get_current_user_id),
):
    urls = read_database(lambda db: get_user_urls(db, user_id))
    if urls is None:
        raise unauthorized_error()

    return [short_url_response(url) for url in urls]

@router.delete("/{short_code}")
def remove_url(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    deleted = delete_user_url(
        db=db,
        short_code=short_code,
        user_id=current_user.id
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="URL not found"
        )

    return {
        "message": "URL deleted successfully",
        "short_code": short_code
    }


@router.get("/{short_code}")
def redirect_url(
    short_code: str,
):
    original_url = get_url_by_code(short_code)

    if original_url is None:
        raise HTTPException(
            status_code=404,
            detail="URL not found"
        )

    return RedirectResponse(
        url=original_url,
        status_code=307
    )
