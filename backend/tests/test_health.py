"""Tests for the BuildIQ preview health endpoint."""

import asyncio
from unittest import TestCase

from httpx import ASGITransport, AsyncClient, Response

from api.main import app

CHECKS = TestCase()


async def _request(path: str) -> Response:
    transport = ASGITransport(app=app)
    async with AsyncClient(
        transport=transport,
        base_url="http://testserver",
    ) as client:
        return await client.get(path)


def test_health_endpoint_returns_ok() -> None:
    """feature_id=f620a61389924f75ba4cf5c206a533ed task_id=TASK-001
    acceptance_criterion=AC-001 Verifies /api/health returns status ok.
    """
    response = asyncio.run(_request("/api/health"))

    CHECKS.assertEqual(response.status_code, 200)
    CHECKS.assertEqual(response.json(), {"status": "ok"})
