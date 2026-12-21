import { expect, test } from "@playwright/test";
import { requestById } from "../../support/seed";

test("Preview health endpoint reports readiness", { tag: ["@FEAT-000", "@FAC-001"] }, async ({ page }) => {
  const healthRequest = requestById("FAC-001", "preview-health");
  let response: Awaited<ReturnType<typeof page.request.get>>;
  let body: unknown;

  await test.step("Given the preview service is available", async () => {
    response = await page.request.get("/api/health");
    expect(response.ok()).toBeTruthy();
  });

  await test.step("When a client sends a GET request to the preview health endpoint", async () => {
    expect(healthRequest.method).toBe("GET");
    expect(healthRequest.path).toBe("/api/health");
    response = await page.request.get(healthRequest.path);
  });

  await test.step("Then the response status is 200", async () => {
    expect(response.status()).toBe(200);
  });

  await test.step("And the response body is JSON with status ok", async () => {
    expect(response.headers()["content-type"]).toContain("application/json");
    body = await response.json();
    expect(body).toMatchObject({ status: "ok" });
  });

  await test.step("And the response does not include user data", async () => {
    expect(Object.keys(body as Record<string, unknown>).sort()).toEqual(["status"]);
  });
});
