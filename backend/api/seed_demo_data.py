"""Create isolated preview task fixtures for verification harnesses."""

from __future__ import annotations

import json
import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT_PATH = BACKEND_ROOT / ".buildiq" / "preview-task-list.json"

PREVIEW_TASKS = [
    {
        "id": "task-confirm-delivery-supplier",
        "title": "Confirm delivery with the supplier",
        "status": "open",
    },
    {
        "id": "task-prepare-staff-schedule",
        "title": "Prepare next week’s staff schedule",
        "status": "open",
    },
    {
        "id": "task-send-greenfield-invoice",
        "title": "Send invoice to Greenfield Studio",
        "status": "done",
    },
]


def write_preview_tasks(output_path: Path = DEFAULT_OUTPUT_PATH) -> bool:
    """Write preview tasks once and leave existing fixtures unchanged."""
    if output_path.exists():
        return False

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(PREVIEW_TASKS, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return True


def main() -> int:
    """Run the preview fixture seed command."""
    try:
        created = write_preview_tasks()
    except OSError as exc:
        print(
            "Unable to write preview task fixture at "
            f"{DEFAULT_OUTPUT_PATH}: {exc}",
            file=sys.stderr,
        )
        return 1

    if created:
        print(f"Created preview task fixture at {DEFAULT_OUTPUT_PATH}")
    else:
        print(f"Preview task fixture already exists at {DEFAULT_OUTPUT_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
