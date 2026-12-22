import { expect, test } from "@playwright/test";
import {
  expectStoredTasks,
  expectTaskAction,
  expectTaskStatus,
  expectTotals,
  markDone,
  openTodoList,
  prepareStorage,
  reopenTask,
  setStorageFailure,
  taskScenarioCase,
  tasksByIds
} from "../../support/taskList";

test("Failed completion leaves an open task unchanged", { tag: ["@FEAT-001", "@FAC-006"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-006", "case-fac006-complete-write-failure");

  await test.step("Given the saved list has two open tasks", async () => {
    await prepareStorage(page, { failWrites: true, tasks: tasksByIds(seedCase.initialTaskIds) });
    await openTodoList(page);
  });

  await test.step("And the browser cannot save changes", async () => {
    await setStorageFailure(page, "write", true);
  });

  await test.step("When the visitor marks Send invoice done", async () => {
    await markDone(page, "Send invoice");
  });

  await test.step("Then the list says the change was not saved and Send invoice is still open", async () => {
    await expect(page.getByRole("alert")).toContainText("Change not saved. The task is still open.");
  });

  await test.step("And Send invoice remains Open", async () => {
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And Send invoice still offers Mark done", async () => {
    await expectTaskAction(page, "Send invoice", "Mark done");
  });

  await test.step("And Prepare weekly plan remains Open", async () => {
    await expectTaskStatus(page, "Prepare weekly plan", "Open");
  });

  await test.step("And the totals show 2 open and 0 done", async () => {
    await expectTotals(page, 2, 0);
  });

  await test.step("And the saved list is unchanged", async () => {
    await expectStoredTasks(page, tasksByIds(seedCase.storedRecordMustRemainTaskIds));
  });
});

test("Failed reopening leaves a done task unchanged", { tag: ["@FEAT-001", "@FAC-006"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-006", "case-fac006-reopen-write-failure");

  await test.step("Given the saved list has one done task and one open task", async () => {
    await prepareStorage(page, { failWrites: true, tasks: tasksByIds(seedCase.initialTaskIds) });
    await openTodoList(page);
  });

  await test.step("And the browser cannot save changes", async () => {
    await setStorageFailure(page, "write", true);
  });

  await test.step("When the visitor reopens Renew parking permit", async () => {
    await reopenTask(page, "Renew parking permit");
  });

  await test.step("Then the list says the change was not saved and Renew parking permit is still done", async () => {
    await expect(page.getByRole("alert")).toContainText("Change not saved. The task is still done.");
  });

  await test.step("And Renew parking permit remains Done", async () => {
    await expectTaskStatus(page, "Renew parking permit", "Done");
  });

  await test.step("And Renew parking permit still offers Reopen", async () => {
    await expectTaskAction(page, "Renew parking permit", "Reopen");
  });

  await test.step("And Send invoice remains Open", async () => {
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And the totals show 1 open and 1 done", async () => {
    await expectTotals(page, 1, 1);
  });

  await test.step("And the saved list is unchanged", async () => {
    await expectStoredTasks(page, tasksByIds(seedCase.storedRecordMustRemainTaskIds));
  });
});
