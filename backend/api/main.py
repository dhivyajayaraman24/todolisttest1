"""FastAPI entrypoint for the BuildIQ preview backend."""

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

PROJECT_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_DIST = PROJECT_ROOT / "frontend" / "dist"
FRONTEND_ASSETS = FRONTEND_DIST / "assets"


class HealthResponse(BaseModel):
    """Health check response body."""

    status: str


app = FastAPI(title="Simple To-Do List API")


def _static_file(root: Path, relative_path: str) -> Path:
    root_path = root.resolve()
    file_path = (root_path / relative_path).resolve()

    if root_path != file_path and root_path not in file_path.parents:
        raise HTTPException(status_code=404, detail="Static file not found")
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="Static file not found")
    return file_path


@app.get(
    "/api/health",
    response_model=HealthResponse,
    summary="Check API readiness",
)
async def health() -> HealthResponse:
    """Return readiness status without external dependencies."""
    return HealthResponse(status="ok")


@app.get("/", include_in_schema=False)
def react_index() -> FileResponse:
    """Serve the compiled React entry point when a build is available."""
    return FileResponse(
        _static_file(FRONTEND_DIST, "index.html"),
        media_type="text/html",
    )


@app.get("/assets/{asset_path:path}", include_in_schema=False)
def react_asset(asset_path: str) -> FileResponse:
    """Serve compiled React assets without falling back to the HTML shell."""
    return FileResponse(_static_file(FRONTEND_ASSETS, asset_path))
