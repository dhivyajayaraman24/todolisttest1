import { expect, test } from "@playwright/test";
import {
  expectStoredTasks,
  expectTaskStatus,
  openTodoList,
  prepareStorage,
  replaceStoredTasks,
  setStorageFailure,
  taskScenarioCase,
  tasksByIds
} from "../../support/taskList";

test("Unreadable storage disables changes until reload recovery", { tag: ["@FEAT-001", "@FAC-007"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-007", "case-fac007-read-unavailable");
  const recoveryTasks = tasksByIds(seedCase.recoveryTaskIds);

  await test.step("Given the saved list cannot be read", async () => {
    await prepareStorage(page, {
      failReads: true,
      tasks: tasksByIds(seedCase.storedRecordMustRemainTaskIds),
    });
  });

  await test.step("When the visitor opens the to-do list", async () => {
    await openTodoList(page);
  });

  await test.step("Then a load error is shown instead of No tasks yet", async () => {
    await expect(page.getByRole("alert")).toContainText("Saved tasks could not be loaded.");
    await expect(page.getByText("No tasks yet", { exact: true })).toHaveCount(0);
  });

  await test.step("And adding tasks is disabled", async () => {
    await expect(page.getByLabel("Task title")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Add task" })).toBeDisabled();
  });

  await test.step("And changing tasks is disabled", async () => {
    await expect(page.getByRole("button", { name: /Mark done:|Reopen:/ })).toHaveCount(0);
  });

  await test.step("And the saved list is untouched", async () => {
    await expectStoredTasks(page, tasksByIds(seedCase.storedRecordMustRemainTaskIds));
  });

  await test.step("When the browser can read valid saved tasks again", async () => {
    await setStorageFailure(page, "read", false);
    await replaceStoredTasks(page, recoveryTasks);
  });

  await test.step("And the visitor reloads the saved tasks", async () => {
    await page.getByRole("button", { name: "Reload saved tasks" }).click();
  });

  await test.step("Then Send invoice appears as Open", async () => {
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And Renew parking permit appears as Done", async () => {
    await expectTaskStatus(page, "Renew parking permit", "Done");
  });

  await test.step("And adding tasks is enabled", async () => {
    await expect(page.getByLabel("Task title")).toBeEnabled();
    await expect(page.getByRole("button", { name: "Add task" })).toBeEnabled();
  });
});

test("Invalid saved data disables changes until reload recovery", { tag: ["@FEAT-001", "@FAC-007"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-007", "case-fac007-invalid-record");
  const recoveryTasks = tasksByIds(seedCase.recoveryTaskIds);

  await test.step("Given the saved list contains invalid task data", async () => {
    await prepareStorage(page, { rawValue: seedCase.invalidRawStorageValue ?? "[]" });
  });

  await test.step("When the visitor opens the to-do list", async () => {
    await openTodoList(page);
  });

  await test.step("Then a load error is shown instead of No tasks yet", async () => {
    await expect(page.getByRole("alert")).toContainText("Saved tasks could not be loaded.");
    await expect(page.getByText("No tasks yet", { exact: true })).toHaveCount(0);
  });

  await test.step("And adding tasks is disabled", async () => {
    await expect(page.getByLabel("Task title")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Add task" })).toBeDisabled();
  });

  await test.step("And changing tasks is disabled", async () => {
    await expect(page.getByRole("button", { name: /Mark done:|Reopen:/ })).toHaveCount(0);
  });

  await test.step("And the saved list is untouched", async () => {
    const rawValue = await page.evaluate(() => window.__todoStorageControl.getRaw());
    expect(rawValue).toBe(seedCase.invalidRawStorageValue);
  });

  await test.step("When valid saved tasks are available again", async () => {
    await replaceStoredTasks(page, recoveryTasks);
  });

  await test.step("And the visitor reloads the saved tasks", async () => {
    await page.getByRole("button", { name: "Reload saved tasks" }).click();
  });

  await test.step("Then Send invoice appears as Open", async () => {
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And Renew parking permit appears as Done", async () => {
    await expectTaskStatus(page, "Renew parking permit", "Done");
  });

  await test.step("And adding tasks is enabled", async () => {
    await expect(page.getByLabel("Task title")).toBeEnabled();
    await expect(page.getByRole("button", { name: "Add task" })).toBeEnabled();
  });
});
