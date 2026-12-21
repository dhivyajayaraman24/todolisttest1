"""FastAPI entrypoint for the BuildIQ preview backend."""

from fastapi import FastAPI
from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Health check response body."""

    status: str


app = FastAPI(title="Simple To-Do List API")


@app.get(
    "/api/health",
    response_model=HealthResponse,
    summary="Check API readiness",
)
async def health() -> HealthResponse:
    """Return readiness status without external dependencies."""
    return HealthResponse(status="ok")
