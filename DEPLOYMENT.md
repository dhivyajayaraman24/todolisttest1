# Deployment

## Local Launch

Install the frontend dependencies and run the React dev server from
`frontend/`:

```sh
npm install
npm run dev
```

Run the API from `backend/`:

```sh
pip install -r requirements.txt
uvicorn api.main:app --host 0.0.0.0 --port 8000
```

The readiness endpoint is `GET /api/health` and returns
`{"status":"ok"}` without user data or external dependencies.

## Compiled Build

Build the browser application before serving it through FastAPI:

```sh
cd frontend
npm run build
```

FastAPI resolves `frontend/dist` from the repository layout, independent
of the process working directory. `GET /` serves the compiled
`index.html`, and `GET /assets/{asset_path}` serves files from the same
build output with their normal media types. Missing builds or assets
return normal HTTP errors; missing assets do not fall back to the HTML
shell.

## Managed Production

Use the BuildIQ Preview Contract v1 paths unchanged: FastAPI starts from
`backend/` with `api.main:app`, and the health path remains
`/api/health`. Configure the selected managed provider to build
`frontend/dist` before starting FastAPI.

The business-owned provider account should configure TLS, keep the public
scheme, hostname and port stable across releases, retain provider runtime
logs, and run an uptime check against `GET /`. Send uptime alerts to the
business-designated alert recipient. Provider choice, production address
and alert destination remain deployment decisions outside the application
code.

## Preview Task Fixture

BuildIQ previews may seed isolated browser verification data by running
this command from `backend/`:

```sh
python -m api.seed_demo_data
```

The command writes `.buildiq/preview-task-list.json` only when the file is
missing and leaves existing records unchanged on rerun. The file is a
local harness artifact, ignored by version control, outside the frontend
build, and not served by FastAPI.

An isolated browser verification harness may read just that JSON artifact
and install it into its own browser storage under
`simple-to-do-list:tasks:v1` before visiting `/`. The application itself
does not fetch this file, run the seed command during startup, or preload
these records.
