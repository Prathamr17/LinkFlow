
from unittest.mock import Mock

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app import main
from app.main import app

client = TestClient(app)


def test_openapi_schema():
    response = client.get("/openapi.json")

    assert response.status_code == 200

    data = response.json()

    assert "openapi" in data
    assert "paths" in data


def test_startup_warms_write_pool(monkeypatch):
    warm_up = Mock()
    monkeypatch.setattr(main, "warm_write_pool", warm_up)

    with TestClient(app) as running_app:
        warm_up.assert_called_once_with()
        assert running_app.get("/health").status_code == 200


def test_health_remains_available_if_write_pool_warm_up_fails(monkeypatch):
    warm_up = Mock(side_effect=OperationalError("SELECT 1", {}, Exception("unavailable")))
    monkeypatch.setattr(main, "warm_write_pool", warm_up)

    with TestClient(app) as running_app:
        warm_up.assert_called_once_with()
        assert running_app.get("/health").status_code == 200
