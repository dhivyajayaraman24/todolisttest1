# Task List Release Verification

This document keeps release verification evidence separate from feature
acceptance criteria and Gherkin. Record only observed evidence here. Do not mark
privacy, responsiveness, audits, or manual release checks as feature AC passes.

## Status

- Intended browser/device: not identified in task input.
- Release persistence verification: not executed in this builder run.
- ARD-OPS-003 privacy verification: not executed in this builder run.
- ARD-OPS-002 responsiveness verification: not executed in this builder run.
- Quality gates: BuildIQ harness-owned gates are expected after builder output.

The v1 implementation assumes one active tab. The owner and implementation team
must resolve ARC-OQ-004 before finalizing any multi-tab storage behavior.

## Persistence Release Evidence Procedure

Use one persistent browser profile and the same origin for the full check. Use
synthetic task titles only.

1. Open the compiled app through the BuildIQ preview entry point.
2. Verify the foundation contract remains intact: `/` serves the app,
   same-origin static assets load, and `/api/health` responds from FastAPI.
3. Add at least three distinctive synthetic titles.
4. Mark one task done, leave one task open, and reopen one previously done task.
5. Capture the raw `simple-to-do-list:tasks:v1` record before reload.
6. Reload the page and verify open, done, and reopened states persist.
7. Close the browser completely, reopen the same profile and origin, and verify
   the same states persist.
8. Inject a write failure and compare raw record snapshots before and after the
   failed add, complete, and reopen attempts. Record the displayed state and raw
   stored state.
9. Clear site data only after evidence capture, noting that clearing site data
   loses the list by design.

Evidence table:

| Date | Device | Browser | Origin | Titles | Raw before | Raw after | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Not executed | Not identified | Not identified | Not run | Not run | Not run | Not run | Pending owner input |

## ARD-OPS-003 Privacy Verification

Use browser developer tools or an equivalent proxy while viewing, adding,
completing, and reopening distinctive synthetic titles. Do not sign in.

Verify outgoing URLs, headers, and bodies. No task title, task status, task ID,
raw storage snapshot, or storage error detail should be sent to a backend or
third-party service during task operations.

Evidence table:

| Date | Device | Browser | Observed requests | Task data sent | Storage errors sent | Result |
| --- | --- | --- | --- | --- | --- | --- |
| Not executed | Not identified | Not identified | Not run | Not run | Not run | Pending owner input |

## ARD-OPS-002 Responsiveness Verification

For each mutation type, start from a fresh fixture containing 100 tasks. Measure
from the input event to the paint that reflects a successful save, including the
localStorage write. Use a real browser on the intended device and record
conditions.

Mutation types:

- Add a task.
- Mark an open task done.
- Reopen a done task.

Target: each measured operation completes within 200 ms.

Evidence table:

| Date | Device | Browser | Conditions | Mutation | Measured ms | Result |
| --- | --- | --- | --- | --- | --- | --- |
| Not executed | Not identified | Not identified | Not run | Not run | Not run | Pending owner input |
