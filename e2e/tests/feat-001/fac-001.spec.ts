import { expect, test } from "@playwright/test";
import {
  addTaskWithButton,
  addTaskWithEnter,
  expectTaskAction,
  expectTaskStatus,
  expectTotals,
  openTodoList,
  prepareStorage,
  taskScenarioCase,
  taskTitleField
} from "../../support/taskList";

test("First use starts empty and adds a task with the add button", { tag: ["@FEAT-001", "@FAC-001"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-001", "case-fac001-first-use-add-by-click");

  await test.step("Given a fresh browser has no saved tasks", async () => {
    await prepareStorage(page, { rawValue: null });
  });

  await test.step("When the visitor opens the to-do list", async () => {
    await openTodoList(page);
  });

  await test.step("Then the list says No tasks yet", async () => {
    await expect(page.getByText("No tasks yet", { exact: true })).toBeVisible();
  });

  await test.step("And the totals show 0 open and 0 done", async () => {
    await expectTotals(page, 0, 0);
  });

  await test.step("When the visitor enters Send invoice and adds it with the add button", async () => {
    await addTaskWithButton(page, seedCase.titleInputAfterLaunch ?? "Send invoice");
  });

  await test.step("Then Send invoice appears as Open", async () => {
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And Send invoice offers Mark done", async () => {
    await expectTaskAction(page, "Send invoice", "Mark done");
  });

  await test.step("And the totals show 1 open and 0 done", async () => {
    await expectTotals(page, 1, 0);
  });

  await test.step("And the task title field is empty and focused", async () => {
    await expect(taskTitleField(page)).toHaveValue("");
    await expect(taskTitleField(page)).toBeFocused();
  });
});

test("First use adds a task with Enter", { tag: ["@FEAT-001", "@FAC-001"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-001", "case-fac001-first-use-add-by-enter");

  await test.step("Given a fresh browser has no saved tasks", async () => {
    await prepareStorage(page, { rawValue: null });
  });

  await test.step("When the visitor opens the to-do list", async () => {
    await openTodoList(page);
  });

  await test.step("And the visitor enters Send invoice and submits it from the keyboard", async () => {
    await addTaskWithEnter(page, seedCase.titleInputAfterLaunch ?? "Send invoice");
  });

  await test.step("Then Send invoice appears as Open", async () => {
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And Send invoice offers Mark done", async () => {
    await expectTaskAction(page, "Send invoice", "Mark done");
  });

  await test.step("And the totals show 1 open and 0 done", async () => {
    await expectTotals(page, 1, 0);
  });

  await test.step("And the task title field is empty and focused", async () => {
    await expect(taskTitleField(page)).toHaveValue("");
    await expect(taskTitleField(page)).toBeFocused();
  });
});
