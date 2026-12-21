"""Static delivery contract tests for the compiled React build."""

import asyncio
from html.parser import HTMLParser
from pathlib import Path
from unittest import TestCase

from httpx import ASGITransport, AsyncClient, Response

from api import main

CHECKS = TestCase()


class StylesheetParser(HTMLParser):
    """Extract stylesheet assets referenced by the compiled entry point."""

    def __init__(self) -> None:
        super().__init__()
        self.hrefs: list[str] = []

    def handle_starttag(
        self,
        tag: str,
        attrs: list[tuple[str, str | None]],
    ) -> None:
        if tag != "link":
            return

        values = dict(attrs)
        if values.get("rel") == "stylesheet" and values.get("href"):
            self.hrefs.append(values["href"])


async def _request(path: str) -> Response:
    transport = ASGITransport(app=main.app)
    async with AsyncClient(
        transport=transport,
        base_url="http://testserver",
    ) as client:
        return await client.get(path)


def _create_compiled_build(dist_path: Path) -> None:
    assets_path = dist_path / "assets"
    assets_path.mkdir(parents=True)
    (dist_path / "index.html").write_text(
        """<!doctype html>
<html lang="en">
<head>
<link rel="stylesheet" href="/assets/app.css">
</head>
<body>
<div id="root"></div>
<script type="module" src="/assets/app.js"></script>
</body>
</html>""",
        encoding="utf-8",
    )
    (assets_path / "app.css").write_text(
        "body { color: #172554; }\n",
        encoding="utf-8",
    )
    (assets_path / "app.js").write_text(
        "document.body.dataset.ready = 'true';\n",
        encoding="utf-8",
    )


def test_compiled_html_asset_404_and_readiness(
    tmp_path: Path,
    monkeypatch,
) -> None:
    """feature_id=f620a61389924f75ba4cf5c206a533ed task_id=TASK-002
    acceptance_criterion=AC-002 Verifies compiled HTML and one referenced
    asset return 200 with matching media types, while a missing asset returns
    404 without affecting /api/health readiness.
    """
    dist_path = tmp_path / "frontend" / "dist"
    _create_compiled_build(dist_path)
    monkeypatch.setattr(main, "FRONTEND_DIST", dist_path)
    monkeypatch.setattr(main, "FRONTEND_ASSETS", dist_path / "assets")

    index_response = asyncio.run(_request("/"))
    index_body = index_response.text
    parser = StylesheetParser()
    parser.feed(index_body)

    CHECKS.assertEqual(index_response.status_code, 200)
    CHECKS.assertTrue(
        index_response.headers["content-type"].startswith("text/html"),
    )
    CHECKS.assertEqual(parser.hrefs, ["/assets/app.css"])

    asset_response = asyncio.run(_request(parser.hrefs[0]))
    CHECKS.assertEqual(asset_response.status_code, 200)
    CHECKS.assertTrue(
        asset_response.headers["content-type"].startswith("text/css"),
    )
    CHECKS.assertEqual(asset_response.content, b"body { color: #172554; }\n")

    missing_response = asyncio.run(_request("/assets/missing.css"))
    CHECKS.assertEqual(missing_response.status_code, 404)
    CHECKS.assertNotIn(b'<div id="root"></div>', missing_response.content)

    health_response = asyncio.run(_request("/api/health"))
    CHECKS.assertEqual(health_response.status_code, 200)
    CHECKS.assertEqual(health_response.json(), {"status": "ok"})
