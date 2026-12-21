import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:4173",
    headless: true,
    trace: "on",
    screenshot: "on",
    video: "on"
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ],
  webServer: [
    {
      command:
        "bash -lc 'cd frontend && ([ -d node_modules ] || npm ci) && npm run build && cd ../backend && python -m pip install -r requirements.txt && python -m uvicorn api.main:app --host 127.0.0.1 --port 4173'",
      cwd: "..",
      url: "http://127.0.0.1:4173/api/health",
      reuseExistingServer: false,
      timeout: 180000
    }
  ]
});
