import { expect, test } from "@playwright/test";
import {
  addTaskWithButton,
  expectTaskStatus,
  expectTotals,
  openTodoList,
  prepareStorage,
  taskRow,
  taskScenarioCase,
  taskTitleField
} from "../../support/taskList";

test("Empty task titles are rejected and can be corrected", { tag: ["@FEAT-001", "@FAC-002"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-002", "case-fac002-empty-title");

  await test.step("Given a fresh browser has no saved tasks", async () => {
    await prepareStorage(page, { rawValue: null });
    await openTodoList(page);
  });

  await test.step("When the visitor submits an empty task title", async () => {
    await page.getByRole("button", { name: "Add task" }).click();
  });

  await test.step("Then no task is added", async () => {
    await expect(taskRow(page, "Send invoice")).toHaveCount(0);
    await expect(page.getByText("No tasks yet", { exact: true })).toBeVisible();
  });

  await test.step("And the form says Enter a task title.", async () => {
    await expect(page.getByRole("alert")).toContainText("Enter a task title.");
  });

  await test.step("And the invalid task title field is focused", async () => {
    await expect(taskTitleField(page)).toBeFocused();
    await expect(taskTitleField(page)).toHaveAttribute("aria-invalid", "true");
  });

  await test.step("When the visitor corrects the title to Send invoice and adds it", async () => {
    await addTaskWithButton(page, seedCase.correctedTitleInput ?? "Send invoice");
  });

  await test.step("Then the validation feedback is cleared", async () => {
    await expect(page.getByText("Enter a task title.", { exact: true })).toHaveCount(0);
  });

  await test.step("And Send invoice appears as Open", async () => {
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And the totals show 1 open and 0 done", async () => {
    await expectTotals(page, 1, 0);
  });
});

test("Spaces-only task titles are rejected and can be corrected", { tag: ["@FEAT-001", "@FAC-002"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-002", "case-fac002-spaces-title");

  await test.step("Given a fresh browser has no saved tasks", async () => {
    await prepareStorage(page, { rawValue: null });
    await openTodoList(page);
  });

  await test.step("When the visitor submits a task title containing only spaces", async () => {
    await taskTitleField(page).fill(seedCase.rawTitleInput ?? "   ");
    await page.getByRole("button", { name: "Add task" }).click();
  });

  await test.step("Then no task is added", async () => {
    await expect(taskRow(page, "Renew parking permit")).toHaveCount(0);
    await expect(page.getByText("No tasks yet", { exact: true })).toBeVisible();
  });

  await test.step("And the form says Enter a task title.", async () => {
    await expect(page.getByRole("alert")).toContainText("Enter a task title.");
  });

  await test.step("And the invalid task title field is focused", async () => {
    await expect(taskTitleField(page)).toBeFocused();
    await expect(taskTitleField(page)).toHaveAttribute("aria-invalid", "true");
  });

  await test.step("When the visitor corrects the title to Renew parking permit and adds it", async () => {
    await addTaskWithButton(page, seedCase.correctedTitleInput ?? "Renew parking permit");
  });

  await test.step("Then the validation feedback is cleared", async () => {
    await expect(page.getByText("Enter a task title.", { exact: true })).toHaveCount(0);
  });

  await test.step("And Renew parking permit appears as Open", async () => {
    await expectTaskStatus(page, "Renew parking permit", "Open");
  });

  await test.step("And the totals show 1 open and 0 done", async () => {
    await expectTotals(page, 1, 0);
  });
});
