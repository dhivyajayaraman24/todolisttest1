"""Tests for the BuildIQ preview health endpoint."""

import asyncio
import json

from api.main import app


async def _request(path: str) -> list[dict]:
    messages: list[dict] = []

    async def receive() -> dict:
        return {
            "type": "http.request",
            "body": b"",
            "more_body": False,
        }

    async def send(message: dict) -> None:
        messages.append(message)

    scope = {
        "type": "http",
        "asgi": {"version": "3.0"},
        "http_version": "1.1",
        "method": "GET",
        "scheme": "http",
        "path": path,
        "raw_path": path.encode(),
        "query_string": b"",
        "headers": [],
        "client": ("127.0.0.1", 12345),
        "server": ("testserver", 80),
    }
    await app(scope, receive, send)
    return messages


def _body(messages: list[dict]) -> bytes:
    return b"".join(
        message.get("body", b"")
        for message in messages
        if message["type"] == "http.response.body"
    )


def test_health_endpoint_returns_ok() -> None:
    """feature_id=f620a61389924f75ba4cf5c206a533ed task_id=TASK-001
    acceptance_criterion=AC-001 Verifies /api/health returns status ok.
    """
    messages = asyncio.run(_request("/api/health"))
    start_message = next(
        message
        for message in messages
        if message["type"] == "http.response.start"
    )

    assert start_message["status"] == 200
    assert json.loads(_body(messages)) == {"status": "ok"}
