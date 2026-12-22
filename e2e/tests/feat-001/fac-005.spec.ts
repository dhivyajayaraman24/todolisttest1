import { expect, test } from "@playwright/test";
import {
  addTaskWithButton,
  expectStoredTasks,
  expectStoredTitleCount,
  expectTaskStatus,
  expectTotals,
  openTodoList,
  prepareStorage,
  setStorageFailure,
  taskRow,
  taskScenarioCase,
  taskTitleField,
  tasksByIds
} from "../../support/taskList";

test("Failed add keeps the list and saved record unchanged", { tag: ["@FEAT-001", "@FAC-005"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-005", "case-fac005-add-write-failure");
  const initialTasks = tasksByIds(seedCase.initialTaskIds);

  await test.step("Given the saved list has one open task", async () => {
    await prepareStorage(page, { failWrites: true, tasks: initialTasks });
    await openTodoList(page);
  });

  await test.step("And the browser cannot save changes", async () => {
    await setStorageFailure(page, "write", true);
  });

  await test.step("When the visitor enters Send invoice and adds it", async () => {
    await addTaskWithButton(page, seedCase.titleInputAfterLaunch ?? "Send invoice");
  });

  await test.step("Then the form says the task was not saved", async () => {
    await expect(page.getByRole("alert")).toContainText("Task not saved.");
  });

  await test.step("And the typed title Send invoice remains in the field", async () => {
    await expect(taskTitleField(page)).toHaveValue("Send invoice");
  });

  await test.step("And no Send invoice row appears", async () => {
    await expect(taskRow(page, "Send invoice")).toHaveCount(0);
  });

  await test.step("And Prepare weekly plan remains Open", async () => {
    await expectTaskStatus(page, "Prepare weekly plan", "Open");
  });

  await test.step("And the totals show 1 open and 0 done", async () => {
    await expectTotals(page, 1, 0);
  });

  await test.step("And the saved list is unchanged", async () => {
    await expectStoredTasks(page, tasksByIds(seedCase.storedRecordMustRemainTaskIds));
  });
});

test("Add can be retried after saving recovers", { tag: ["@FEAT-001", "@FAC-005"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-005", "case-fac005-add-retry-after-recovery");

  await test.step("Given an earlier add of Send invoice was not saved", async () => {
    await prepareStorage(page, { failWrites: true, tasks: tasksByIds(seedCase.initialTaskIds) });
    await openTodoList(page);
    await addTaskWithButton(page, seedCase.priorFailedTitleInput ?? "Send invoice");
    await expect(taskTitleField(page)).toHaveValue("Send invoice");
    await expectStoredTasks(page, tasksByIds(seedCase.storedRecordMustRemainTaskIds));
  });

  await test.step("When the browser can save changes again", async () => {
    await setStorageFailure(page, "write", false);
  });

  await test.step("And the visitor retries adding Send invoice", async () => {
    await page.getByRole("button", { name: "Add task" }).click();
  });

  await test.step("Then Send invoice appears once as Open", async () => {
    await expect(taskRow(page, "Send invoice")).toHaveCount(1);
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And Prepare weekly plan remains Open", async () => {
    await expectTaskStatus(page, "Prepare weekly plan", "Open");
  });

  await test.step("And the totals show 2 open and 0 done", async () => {
    await expectTotals(page, 2, 0);
  });

  await test.step("And the saved list contains Send invoice once", async () => {
    await expectStoredTitleCount(page, "Send invoice", 1);
  });
});
