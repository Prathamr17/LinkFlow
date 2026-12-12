from contextlib import nullcontext
from unittest.mock import Mock

import pytest
from sqlalchemy.exc import DBAPIError

from app.core import database


def database_error(disconnected: bool) -> DBAPIError:
    return DBAPIError("SELECT 1", {}, Exception(), connection_invalidated=disconnected)


def test_read_database_retries_a_disconnect_with_a_new_session(monkeypatch):
    first, second = object(), object()
    sessions = Mock(side_effect=[nullcontext(first), nullcontext(second)])
    operation = Mock(side_effect=[database_error(disconnected=True), 42])
    monkeypatch.setattr(database, "ReadSessionLocal", sessions)

    assert database.read_database(operation) == 42
    assert [call.args[0] for call in operation.call_args_list] == [first, second]


@pytest.mark.parametrize("disconnected, expected_attempts", [(False, 1), (True, 2)])
def test_read_database_propagates_errors_after_allowed_attempts(
    monkeypatch, disconnected, expected_attempts
):
    error = database_error(disconnected)
    sessions = Mock(side_effect=lambda: nullcontext(object()))
    operation = Mock(side_effect=error)
    monkeypatch.setattr(database, "ReadSessionLocal", sessions)

    with pytest.raises(DBAPIError) as raised:
        database.read_database(operation)

    assert raised.value is error
    assert operation.call_count == expected_attempts
