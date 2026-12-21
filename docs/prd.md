# Product Requirements Document (PRD)

## Document Metadata

- **Product/Application:** Simple To-Do List
- **Version:** 1.0

---

## 1. Executive Summary

Build one feature for a small business: a personal to-do list where one person can capture work tasks, see what remains open, and mark tasks done or reopen them. The list stays in one browser on one device, with no sign-in or sync.

## 2. Problem Statement

Work tasks are scattered across notes and messages, making them easy to forget. The intended user has noticed tasks slipping through but has not yet counted how often it happens.

## 3. Product Vision

Give one person a single place to capture work tasks as they come up and quickly see what still needs attention.

## 4. Goals and Success Measures

### 4.1 Goals

- Make it easy to capture a work task before it gets lost in notes or messages.
- Make open and completed work easy to distinguish, even after closing and reopening the browser.

### 4.2 Success Measures

| ID | Measure | Baseline | Target | Measurement Method |
|---|---|---:|---:|---|
| KPI-001 | Forgotten work tasks per typical workweek | Count from one typical workweek before launch; not yet measured | Fewer than baseline | The user manually counts forgotten tasks during the baseline week and one typical workweek using the list. Count a task only if the user remembers it after they meant to do it; exclude deliberate postponements. |

## 5. Scope

### 5.1 In Scope

- One personal list: add and view tasks, mark them done, and reopen them.
- Save task titles and statuses in the same browser; show clear messages for invalid input and failed saves.

### 5.2 Out of Scope

- Shared lists, collaboration, accounts, and cross-device sync.
- Editing or deleting tasks, due dates, reminders, and importing tasks from notes or messages.

## 6. Personas and Users

### PERSONA-001 — Individual Work-Task Owner

- **Description:** One person at a small business managing their own work tasks.
- **Primary Need:** Capture tasks in one place and see which ones are still open.
- **Key Pain Point:** Tasks get forgotten when they are spread across notes and messages.

## 7. Assumptions and Dependencies

### Assumptions

- ASM-001 — The user can identify two typical workweeks and manually tally forgotten tasks (assumption).

### Dependencies

- DEP-001 — Persistence depends on the browser allowing local storage and retaining the saved data.

## 8. Functional Requirements

### PRD-FR-001 — Add and View Tasks

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001

**Requirement**

The system shall let the user add a task by title and display each saved task with its current status. New tasks start open. Empty and whitespace-only titles are rejected with a short message asking for a title.

**Business Rationale**

One list gives the user a place to capture tasks that would otherwise stay scattered across notes and messages.

**Acceptance Criteria**

1. Submitting `Send invoice` adds a visible task titled `Send invoice` with an open status.
2. Submitting an empty or spaces-only title adds no task and shows a message asking for a task title.

---

### PRD-FR-002 — Complete and Reopen Tasks

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001

**Requirement**

The system shall let the user mark an open task done and reopen a completed task, with both statuses visibly distinguishable in the list.

**Acceptance Criteria**

1. Marking an open task done leaves it visible and displays it as done without changing any other task.
2. Reopening that task displays it as open again without changing its title.

### PRD-FR-003 — Retain Saved Changes and Handle Save Failures

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001

**Requirement**

The system shall retain saved tasks and statuses across browser refreshes and restarts. If an add, completion, or reopening cannot be saved, it shall show a clear error and leave the list in its prior state.

**Acceptance Criteria**

1. After adding two tasks and marking one done, refreshing the page and then closing and reopening the same browser preserves both titles and their respective statuses.
2. When a storage write fails during an add, the error indicates that the task was not saved and no new task appears.
3. When a storage write fails during completion or reopening, the error indicates that the change was not saved and the task retains its previous status.

## 9. Non-Functional Requirements

### PRD-NFR-001 — Keep Task Data in the Browser

- **Category:** Privacy
- **Priority:** Must

**Requirement**

The system shall store task titles and statuses only in the browser and shall not transmit them to a server.

**Acceptance Criteria**

1. Inspecting network traffic while adding, viewing, completing, and reopening tasks shows no outgoing task titles or statuses. All four actions are usable without signing in.

## 10. User Journeys

### JOURNEY-001 — Capture and Finish a Work Task

1. The user opens the list and adds a task from a note or message.
2. The task appears as open. After doing the work, the user marks it done.
3. When the user returns in the same browser, the task still appears as done. If the work needs more attention, the user reopens it.

**Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-NFR-001

## 11. Feature Breakdown

### FEAT-001 — Personal To-Do List

- **Summary:** Capture and track work tasks in a single list that stays in one browser.
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-NFR-001

**Implementation Tasks**

- [ ] **TASK-001:** Build the single-list view and show each task’s open or done status. (PRD-FR-001, PRD-FR-002)
- [ ] **TASK-002:** Add the task-title form and the validation message for blank or whitespace-only submissions. (PRD-FR-001)
- [ ] **TASK-003:** Add controls to mark a task done and reopen it. (PRD-FR-002)
- [ ] **TASK-004:** Save and load task data locally; show an error without applying a change when a write fails. (PRD-FR-003, PRD-NFR-001)
- [ ] **TASK-005:** Verify the acceptance criteria, including persistence after a browser restart, failed saves, and no transmission of task data. (PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-NFR-001)

## 12. Constraints

- CON-001 — The first release serves one person using one browser on one device, with no sign-in or sync.
- CON-002 — No additional budget, deadline, or compliance constraints are known.

## 13. Risks

| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| RISK-001 | Clearing browser data removes the saved list. | Saved tasks may be lost. | Not assessed | Explain that tasks stay in the browser and can be lost if its data is cleared. |
| RISK-002 | The baseline week has zero forgotten tasks. | The comparison cannot demonstrate a reduction. | Not assessed | Record both counts and report that the comparison could not show a reduction; do not treat zero in both weeks as improvement. |

## 14. Open Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| — | No open product decisions for the first release. | Not applicable | None | Not applicable |

## 15. Release and Rollout Considerations

- **Target Release:** First release; no date specified.
- **Rollout Approach:** Record a typical workweek baseline, then release the list to the intended user and measure one typical workweek of use.
- **Migration Considerations:** No automated import; the user can manually add any open tasks from existing notes or messages.
- **Training/Support Considerations:** Explain the add, complete, and reopen controls and the limits of browser-only storage.

## 16. Definition of Product Success

The product is successful when:

- The user records fewer forgotten tasks during the workweek using the list than during the baseline workweek.
- All Must-priority requirements are accepted.
- Required quality, security, and compliance outcomes are evidenced: acceptance checks pass, including verification that task data is not transmitted. No additional compliance requirements are known.