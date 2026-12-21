import { expect, test } from "@playwright/test";
import {
  expectedMediaType,
  firstReferencedAssetPath,
  requestById
} from "../../support/seed";

test("Unsigned clients receive the React entry point and build assets", { tag: ["@FEAT-000", "@FAC-002"] }, async ({ page }) => {
  const entryRequest = requestById("FAC-002", "react-entry-point");
  const assetRequest = requestById("FAC-002", "referenced-application-asset");
  let entryResponse: Awaited<ReturnType<typeof page.request.get>>;
  let entryHtml = "";
  let assetPath = "";
  let assetResponse: Awaited<ReturnType<typeof page.request.get>>;

  await test.step("Given the preview service has a compiled React build", async () => {
    const healthResponse = await page.request.get("/api/health");
    expect(healthResponse.ok()).toBeTruthy();
  });

  await test.step("When an unsigned client sends a GET request to the application root", async () => {
    expect(entryRequest.method).toBe("GET");
    expect(entryRequest.path).toBe("/");
    entryResponse = await page.request.get(entryRequest.path);
  });

  await test.step("Then the response status is 200", async () => {
    expect(entryResponse.status()).toBe(200);
  });

  await test.step("And the response media type is text/html", async () => {
    expect(entryResponse.headers()["content-type"]).toContain("text/html");
  });

  await test.step("And the response is the React HTML entry point", async () => {
    entryHtml = await entryResponse.text();
    expect(entryHtml).toContain("<!doctype html>");
    expect(entryHtml).toContain('id="root"');
    expect(entryHtml).toMatch(/\b(?:href|src)=["']\/assets\/[^"']+["']/);
  });

  await test.step("When the client requests an application asset referenced by that entry point", async () => {
    const source = assetRequest.assetFromEntryPoint;
    expect(source?.requestId).toBe("react-entry-point");
    expect(source?.attribute).toBe("href-or-src");
    assetPath = firstReferencedAssetPath(entryHtml, source?.pathPrefix ?? "/assets/");
    assetResponse = await page.request.get(assetPath);
  });

  await test.step("Then the asset response status is 200", async () => {
    expect(assetResponse.status()).toBe(200);
  });

  await test.step("And the asset response media type matches the referenced asset type", async () => {
    expect(assetResponse.headers()["content-type"]).toMatch(expectedMediaType(assetPath));
  });
});

test("Missing compiled assets return not found", { tag: ["@FEAT-000", "@FAC-002"] }, async ({ page }) => {
  const missingAssetRequest = requestById("FAC-002", "missing-application-asset");
  let response: Awaited<ReturnType<typeof page.request.get>>;
  let body = "";

  await test.step("Given the preview service has a compiled React build", async () => {
    const entryResponse = await page.request.get("/");
    expect(entryResponse.status()).toBe(200);
    expect(await entryResponse.text()).toMatch(/\b(?:href|src)=["']\/assets\/[^"']+["']/);
  });

  await test.step("When a client sends a GET request for a missing compiled asset", async () => {
    expect(missingAssetRequest.method).toBe("GET");
    expect(missingAssetRequest.path).toBe("/assets/asset-that-does-not-exist.css");
    response = await page.request.get(missingAssetRequest.path);
  });

  await test.step("Then the response status is 404", async () => {
    expect(response.status()).toBe(404);
  });

  await test.step("And the response is not the React HTML entry point", async () => {
    body = await response.text();
    expect(response.headers()["content-type"]).not.toContain("text/html");
    expect(body).not.toContain('id="root"');
    expect(body).not.toMatch(/\b(?:href|src)=["']\/assets\/[^"']+["']/);
  });
});
