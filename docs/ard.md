# Architecture Requirements Document (ARD)

## Document Metadata

- **Product/Application:** Simple To-Do List
- **Version:** 1.0

---

## 1. Architecture Summary

Build one feature for one person at a small business. React displays and updates the personal task list. The browser’s `localStorage` is the only system of record for tasks. FastAPI serves the compiled React app from a stable, managed HTTPS origin; it does not receive task data or expose a task API. No database, account, sign-in, or sync is needed.

The core reliability rule is **save before showing a change**. If a write fails, the list remains unchanged. If existing data cannot be read, the app disables changes rather than replacing it with an empty list.

## 2. Architecture Drivers

- **PRD-FR-001** — Add and view tasks in one place. New tasks start open; blank and whitespace-only titles are rejected.
- **PRD-FR-002** — Mark individual tasks done or reopen them. Both statuses remain visible and distinguishable.
- **PRD-FR-003** — Preserve saved titles and statuses across browser refreshes and restarts. Failed saves must not change the list.
- **PRD-NFR-001** — Keep task titles and statuses in the browser. Never transmit them to a server.
- **CON-001** — Support one person on one browser and device, without sign-in or sync.
- **CON-002** — No additional budget, deadline, or compliance constraints are known.

## 3. Architecture Principles

1. Keep task data in the browser; the server delivers the application, not the user’s data.
2. Show a task change only after it saves, and protect stored data when it cannot be read.
3. Reuse established repository and platform patterns where appropriate.
4. Keep presentation, orchestration, domain, integration, and persistence concerns separated.

## 4. System Context

### 4.1 Actors

- **PERSONA-001 — Individual Work-Task Owner:** Opens the app in the intended browser; adds and views work tasks, marks them done, and reopens them.
- **Small business:** Owns the hosting account and stable production address and receives hosting alerts.
- **Implementation team:** Recommends the managed hosting provider and implements and verifies the application.

### 4.2 External Systems

| ID | System | Purpose | Interface | Owner |
|---|---|---|---|---|
| EXT-001 | Managed HTTPS host; provider TBD (ARC-OQ-001) | Runs FastAPI, terminates HTTPS, and provides service logs and uptime alerts | HTTPS reads of the app entry point and assets; provider console for logs and alerts | Small business owns the account and production address |
| EXT-002 | User’s browser | Runs React and provides origin-scoped persistence | Web Storage API (`localStorage`); no network transfer for storage | Individual work-task owner controls the browser profile and site data |

## 5. Technology Stack

| Layer | Technology | Version/Constraint | Rationale |
|---|---|---|---|
| Frontend | React | Use the repository-supported React stack | Standard frontend technology stack for generated applications. |
| Backend | FastAPI | Use the repository-supported FastAPI stack | Standard backend technology stack; serves the React app without a task API. |
| Data | Browser `localStorage` | One origin-scoped record for the entire list; requires available browser storage | Meets persistence needs without sending task data to a server. |
| Hosting | Managed HTTPS host | Stable production origin; provider TBD (ARC-OQ-001) | Serves the app from one address and provides service logs and uptime alerts. |

## 6. Logical Architecture

### 6.1 Components

#### COMP-001 — React Task List

- **Responsibility:** Render the title form and task list; validate input; coordinate add, complete, and reopen actions; show validation and storage errors.
- **Inputs:** User actions, loaded tasks, and storage outcomes.
- **Outputs:** Visible task titles and statuses, storage commands, and user-facing errors.
- **Dependencies:** COMP-002 for persistence and COMP-003 for initial application delivery.
- **Repository Area:** Frontend; exact path TBD (ARC-OQ-002).

#### COMP-002 — Browser Storage Adapter

- **Responsibility:** Load, decode, and validate the saved record; write the entire next list as one record; distinguish a missing record from an unreadable one.
- **Inputs:** A load request or a candidate list snapshot.
- **Outputs:** A valid saved list, an empty list if no record exists, write success, or a storage error.
- **Dependencies:** EXT-002 and DATA-001.
- **Repository Area:** Frontend persistence module; exact path TBD (ARC-OQ-002).

#### COMP-003 — FastAPI Static Host

- **Responsibility:** Serve the compiled React entry point and static assets from the production origin; do not process task data.
- **Inputs:** HTTP GET requests for the entry point and assets; the compiled React build.
- **Outputs:** HTML and static assets, or an HTTP error.
- **Dependencies:** EXT-001 and the compiled frontend build.
- **Repository Area:** Backend; exact path TBD (ARC-OQ-002).

### 6.2 Data Flow

1. The browser requests the application and its assets from FastAPI over HTTPS. Those requests carry no task titles or statuses.
2. React asks the storage adapter to load the list. A missing record starts an empty list. A failed read, invalid JSON, or invalid record shows an error and disables changes without overwriting existing data. Changes can resume after the list can be read successfully.
3. On add, React rejects blank or whitespace-only titles and asks for a title. A valid title becomes a candidate open task. On complete or reopen, React prepares a change to the selected task’s status without modifying its title or any other task.
4. The adapter writes the entire candidate list to `localStorage`. React displays the new list only after the write succeeds. On failure, React shows that the change was not saved and retains the prior list.

## 7. Architecture Decisions

### ARD-DEC-001 — Same-Origin Application Hosting

- **Status:** Accepted
- **Related Requirements:** PRD-NFR-001

**Decision**

Deploy React and FastAPI together on a managed HTTPS host. FastAPI serves the React build. The small business owns the account and production address; the implementation team recommends a provider.

**Rationale**

One stable origin supports browser-local persistence and gives the business a single address to own and monitor.

**Consequences**

- A change to scheme, hostname, or port makes the previous origin’s saved list unavailable from the new address.
- FastAPI needs no task endpoints, database, or user accounts.

**Alternatives Considered**

- Company-managed HTTPS server — Not selected; the user chose managed hosting.
- Localhost-only deployment — Not selected; the user chose a managed HTTPS address rather than running FastAPI on the device.

### ARD-DEC-002 — One Browser-Local List Record

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-NFR-001

**Decision**

Store the complete list as one `localStorage` record. Keep open and completed tasks with no application-managed expiration.

**Rationale**

One record meets the needs of a personal list without a server data store or per-task database operations.

**Consequences**

- Each successful change rewrites the record. Browser quota and storage settings affect writes.
- The list is available only in the same browser profile and origin. Clearing site data removes it.

**Alternatives Considered**

- IndexedDB with one record per task — Not selected; the agreed storage model is one `localStorage` record.
- Automatic expiry of completed tasks — Not selected; the user wants to retain both statuses indefinitely.

### ARD-DEC-003 — Save Before Display and Protect Unreadable Data

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003

**Decision**

Display only successfully saved changes. On a write failure, show an error and leave the prior list unchanged. On a read or decode failure, show an error and disable mutations until a successful read; do not reset the record.

**Rationale**

A visible change should not imply it was saved when it was not. An unreadable record should not be mistaken for a first visit.

**Consequences**

- Storage problems may temporarily prevent updates or make the list unavailable. The app does not delete the record to recover.

**Alternatives Considered**

- Show unsaved changes for the session — Rejected because displayed changes could be lost on restart.
- Offer a destructive reset after a read failure — Rejected to protect existing tasks.

### ARD-DEC-004 — Local Verification and Production Monitoring

- **Status:** Accepted
- **Related Requirements:** PRD-FR-003, PRD-NFR-001

**Decision**

Use local development and testing plus managed production, without hosted staging. Use provider service logs and uptime alerts for hosting; show storage errors only to the user.

**Rationale**

The business can detect hosting problems without collecting task activity or operating a separate hosted environment.

**Consequences**

- Hosting alerts can detect an unavailable application entry point, not a user’s browser storage failure.

**Alternatives Considered**

- Separate hosted staging — Not selected for the first release.
- Manual availability checks only — Not selected; provider uptime alerts were chosen.

## 8. API and Integration Architecture

### ARD-API-001 — Static Application Delivery

- **Type:** File
- **Operation/Topic:** `GET /` and `GET` for same-origin asset URLs referenced by the build.
- **Provider:** COMP-003.
- **Consumers:** EXT-002.
- **Authentication:** None; only application files are served.
- **Versioning:** Deliver the HTML and assets as a matching build; there is no versioned task API.

**Request/Input Contract**

Bodyless GET requests for the entry point or application assets. The app does not place task IDs, titles, or statuses in request URLs, headers, or bodies.

**Response/Output Contract**

Successful requests return the React HTML entry point or the referenced static asset with its appropriate media type. Responses contain no user task data. The only persistence interface is the client-side Web Storage API through COMP-002; DATA-001 defines the stored record.

**Error Handling**

Missing assets return `404`; other delivery failures use normal HTTP error responses. GET requests are read-only and safe to retry through browser reload. Loading the app does not mutate the saved list.

## 9. Data Architecture

### DATA-001 — Personal Task List

- **Purpose:** Store one list of work tasks, each with a stable local ID, a nonblank title, and an `open` or `done` status. New tasks start `open`.
- **System of Record:** One JSON record in `localStorage` for the production origin in the intended browser profile. React state reflects the saved list and is not the system of record.
- **Classification:** Internal — routine work reminders only; no sensitive customer, employee, or financial details.
- **Retention:** Keep both statuses indefinitely with no automatic expiry, subject to the browser retaining site data. There is no in-app deletion in this release.
- **Key Relationships:** One list contains multiple tasks. Local IDs distinguish tasks within that list; there are no account or external-system references.

### Data Migration

- **Required:** No.
- **Approach:** No automated import or transfer. The user can manually add open tasks from existing notes and messages. Preserve the production origin across releases so the same browser can continue to read the saved record.

## 10. Security Architecture

### ARD-SEC-001 — Keep Task Data Within the Browser

- **Related Requirements:** PRD-NFR-001

The implementation must:

- Serve the production app over HTTPS and keep task records within the browser’s origin-scoped storage.
- Present task titles as text, not executable markup, and explain that the list is for routine internal reminders only.

The implementation must not:

- Send task titles or statuses to FastAPI, the hosting provider, or any external service.
- Include task data in URLs, analytics, traces, error reports, or logs. Do not load third-party runtime scripts that could access the list.

### Security Controls

- **Authentication:** No app sign-in; application files contain no user data. Hosting administration is separate from app use and controlled by the business-owned provider account.
- **Authorization:** No app roles or server-side task access. The browser’s origin boundary isolates storage from other origins; it does not isolate tasks from someone using the same browser profile.
- **Secrets Management:** No application secrets are needed for the task feature. Hosting credentials remain with the business and provider, outside the browser build and repository.
- **Encryption:** HTTPS protects delivery in transit. Task data never travels over the network. The app does not encrypt `localStorage` at rest or claim browser storage is suitable for sensitive data.
- **Audit Logging:** No task activity audit log. Provider logs cover service operation only and receive no task content or browser storage errors from the app.
- **Dependency/CVE Scanning:** Enforced by BuildIQ's build checks
- **SBOM:** Not in scope for now

## 11. Reliability, Performance, and Scalability

### ARD-OPS-001 — Persistence and Storage Failure Handling

- **Target:** Every successful add, completion, and reopening in the release checks survives both refresh and browser restart. Every failed write leaves the prior saved and displayed list unchanged and shows an error. An unreadable record disables changes without overwriting data.
- **Validation Method:** On the intended browser, add multiple tasks, complete one, reopen it, and verify titles and statuses after refresh and after closing and reopening the browser. Inject write failures for each mutation and compare both the displayed list and the stored record to their prior states. Test inaccessible storage and an invalid saved record; confirm changes are disabled and the app does not write. Restore readable data and verify the app can load the list again.

### ARD-OPS-002 — Interaction Responsiveness

- **Target:** Add, complete, and reopen each update the screen within 200 ms on the intended device and browser with a 100-task test list. The fixture size is not a product limit.
- **Validation Method:** Seed the 100-task fixture for each interaction. Use browser performance tooling to measure from the input event to the paint that shows the saved change, including the `localStorage` write. Record the device, browser, and result for each action.

### ARD-OPS-003 — No Task Data Transfer

- **Target:** Zero outbound requests containing task titles or statuses during add, view, complete, and reopen. All four actions work without signing in.
- **Validation Method:** Perform all four actions with synthetic test titles and inspect the browser network capture, including URLs, headers, and bodies, for task content.

## 12. Observability

- **Logging:** Use the provider’s service logs for production troubleshooting. Show browser storage errors locally; do not report them to the provider.
- **Metrics:** Use the provider’s uptime signal for the application entry point. Do not collect task counts or task interaction metrics in the app. The product’s before-and-after measure remains a manual tally.
- **Tracing:** No application tracing for the first release.
- **Alerting:** Provider uptime alerts notify the business when the production entry point is unavailable. Provider-specific settings are TBD (ARC-OQ-001).
- **Sensitive Data Restrictions:** Operational tooling must not receive task titles, statuses, saved records, or raw browser storage error reports.

## 13. Deployment Architecture

- **Environments:** Local development and testing, plus managed production. No separate hosted staging site. Use synthetic tasks in verification.
- **Deployment Model:** Compile React and deploy its assets with FastAPI as one application at the business-owned HTTPS origin. No separately deployed task service or database.
- **Configuration Management:** Keep the production address, TLS settings, and uptime check in the business-owned hosting account. Keep hosting credentials out of the application bundle and source. Provider and production origin are TBD (ARC-OQ-001).
- **Rollback:** Not in scope for now
- **Infrastructure as Code:** Not in scope for now

## 14. Testing Architecture

Required test levels:

- **Unit tests:** Verify title validation, initial open status, targeted completion and reopening, and distinction between missing and invalid records.
- **Integration tests:** Verify the React–storage boundary: successful saves become visible; failed writes leave the prior list unchanged; failed reads block writes.
- **Contract tests:** Verify `ARD-API-001` serves the entry point and assets and returns an error for missing files. Verify the storage adapter accepts a valid `DATA-001` record and rejects malformed or invalid data without overwriting it.
- **End-to-end tests:** Exercise the approved task workflow, blank submission, refresh and restart persistence, and storage error messages in the intended browser.
- **Security tests:** Verify no task data leaves the browser, no app sign-in is needed, and task titles render as text.
- **Performance tests:** Measure each mutation using the 100-task fixture and 200 ms target in ARD-OPS-002.

Minimum quality expectations:

- **Coverage Threshold:** Enforced by BuildIQ's build checks
- **Blocking Security Severity:** Enforced by BuildIQ's build checks
- **Required Build/Lint Checks:** Enforced by BuildIQ's build checks

## 15. Architecture Constraints

- **ARC-CON-001** — The implementation must follow the mandated technology stack in Section 5: React for the frontend and FastAPI for the backend.
- **ARC-CON-002** — The first release serves one person in one browser on one device. No accounts, collaboration, or sync. Preserves CON-001.
- **ARC-CON-003** — Task data stays in one browser-local record at the stable production origin. There is no server-side task storage, task API, or task telemetry.
- **ARC-CON-004** — Production runs on managed HTTPS in the business-owned hosting account. Use local development and testing, with no separate hosted staging site. No additional budget, deadline, or compliance constraints are known, per CON-002.
- **ARC-CON-005** — Scope is limited to adding, viewing, completing, and reopening tasks, plus persistence and error handling. No task editing, deletion, due dates, reminders, or automated import.
- **ARC-CON-006** — Task titles are limited to routine work reminders. Do not enter sensitive customer, employee, or financial details.

## 16. Risks and Trade-offs

| ID | Risk/Trade-off | Impact | Mitigation |
|---|---|---|---|
| ARC-RISK-001 | Site data is cleared or the browser profile is lost. | The app has no server copy from which to restore the list. | Explain where data is stored and that clearing site data removes it. |
| ARC-RISK-002 | The production origin changes. | The existing list is unavailable from the new address. | Use the stable business-owned origin across releases. |
| ARC-RISK-003 | Storage is unavailable, full, or unreadable. | The user may be unable to see or update the list. | Report errors locally. Preserve the prior list on failed writes and block changes on failed reads. |
| ARC-RISK-004 | Another person can access the same browser profile. | They may be able to view the list; there is no app-level access control or encryption at rest. | Restrict titles to routine internal reminders and explain the browser-profile boundary. |
| ARC-RISK-005 | Multiple tabs work from different copies of the same record. | One tab could overwrite changes saved by another. | Use one active tab for v1 (assumption); concurrent editing behavior is TBD (ARC-OQ-004). |

## 17. Open Architecture Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| ARC-OQ-001 | Which managed provider, production origin, and provider-specific alert settings will the business use? Selection is TBD. | Implementation team recommends; small business owns the final selection and account | Open | TBD; resolve before production deployment |
| ARC-OQ-002 | What exact repository paths contain the React app, browser persistence module, and FastAPI service? Paths are TBD. | Implementation team | Open | TBD; resolve during implementation planning |
| ARC-OQ-003 | Which browser and device will serve as the acceptance test environment? The exact browser and device are TBD. | Individual work-task owner identifies them; implementation team verifies | Open | TBD; resolve before release verification |
| ARC-OQ-004 | Must the app protect changes across multiple open tabs in the same browser? One active task-list tab is the v1 working assumption (assumption). | Implementation team with the individual work-task owner | Open | TBD; resolve before finalizing storage behavior |

## 18. Feature Mapping

| Feature | Relevant Components | Decision IDs | Interface IDs | Security IDs |
|---|---|---|---|---|
| FEAT-001 | COMP-001, COMP-002, COMP-003 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-003, ARD-DEC-004 | ARD-API-001 | ARD-SEC-001 |