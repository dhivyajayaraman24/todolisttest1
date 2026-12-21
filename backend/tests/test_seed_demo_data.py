"""Tests for isolated preview task fixture seeding."""

import json
from pathlib import Path
from unittest import TestCase

from api.seed_demo_data import write_preview_tasks

CHECKS = TestCase()


def test_seed_demo_data_fresh_run_writes_valid_open_and_done_fixture(
    tmp_path: Path,
) -> None:
    """feature_id=f620a61389924f75ba4cf5c206a533ed task_id=TASK-003
    acceptance_criterion=AC-003 Verifies a fresh seed run writes distinct
    nonblank open and done preview records to an isolated fixture path.
    """
    output_path = tmp_path / ".buildiq" / "preview-task-list.json"

    created = write_preview_tasks(output_path)
    records = json.loads(output_path.read_text(encoding="utf-8"))

    CHECKS.assertTrue(created)
    CHECKS.assertIsInstance(records, list)
    CHECKS.assertGreaterEqual(len(records), 3)
    CHECKS.assertIn(
        {
            "id": "task-confirm-delivery-supplier",
            "title": "Confirm delivery with the supplier",
            "status": "open",
        },
        records,
    )
    CHECKS.assertIn(
        {
            "id": "task-prepare-staff-schedule",
            "title": "Prepare next week’s staff schedule",
            "status": "open",
        },
        records,
    )
    CHECKS.assertIn(
        {
            "id": "task-send-greenfield-invoice",
            "title": "Send invoice to Greenfield Studio",
            "status": "done",
        },
        records,
    )

    ids = [record["id"] for record in records]
    CHECKS.assertEqual(len(ids), len(set(ids)))
    CHECKS.assertTrue(all(isinstance(item, str) and item for item in ids))
    CHECKS.assertTrue(
        all(
            isinstance(record["title"], str)
            and record["title"]
            and "demo" not in record["title"].lower()
            and "sample" not in record["title"].lower()
            and "preview" not in record["title"].lower()
            for record in records
        ),
    )
    CHECKS.assertEqual(
        {record["status"] for record in records},
        {"open", "done"},
    )


def test_seed_demo_data_rerun_leaves_existing_records_unchanged(
    tmp_path: Path,
) -> None:
    """feature_id=f620a61389924f75ba4cf5c206a533ed task_id=TASK-003
    acceptance_criterion=AC-003 Verifies rerunning the seed command preserves
    an existing isolated fixture exactly as written.
    """
    output_path = tmp_path / ".buildiq" / "preview-task-list.json"
    output_path.parent.mkdir(parents=True)
    original_records = [
        {
            "id": "kept-user-authored-task",
            "title": "Review the updated maintenance calendar",
            "status": "open",
        },
    ]
    output_path.write_text(
        json.dumps(original_records, indent=2) + "\n",
        encoding="utf-8",
    )
    original_body = output_path.read_text(encoding="utf-8")

    created = write_preview_tasks(output_path)

    CHECKS.assertFalse(created)
    CHECKS.assertEqual(output_path.read_text(encoding="utf-8"), original_body)
