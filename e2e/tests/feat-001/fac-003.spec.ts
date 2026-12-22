import { expect, test } from "@playwright/test";
import {
  expectTaskAction,
  expectTaskStatus,
  expectTotals,
  markDone,
  openTodoList,
  prepareStorage,
  reopenTask,
  taskRow,
  taskScenarioCase,
  tasksByIds
} from "../../support/taskList";

test("Mark done changes only the chosen open task", { tag: ["@FEAT-001", "@FAC-003"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-003", "case-fac003-mark-done");

  await test.step("Given the saved list has two open tasks", async () => {
    await prepareStorage(page, { tasks: tasksByIds(seedCase.initialTaskIds) });
    await openTodoList(page);
  });

  await test.step("When the visitor marks Send invoice done", async () => {
    await markDone(page, "Send invoice");
  });

  await test.step("Then Send invoice remains visible as Done", async () => {
    await expectTaskStatus(page, "Send invoice", "Done");
  });

  await test.step("And Send invoice uses the completed title treatment", async () => {
    await expect(taskRow(page, "Send invoice").getByText("Send invoice", { exact: true })).toHaveCSS("text-decoration-line", /line-through/);
  });

  await test.step("And Send invoice offers Reopen", async () => {
    await expectTaskAction(page, "Send invoice", "Reopen");
  });

  await test.step("And Prepare weekly plan remains Open", async () => {
    await expectTaskStatus(page, "Prepare weekly plan", "Open");
  });

  await test.step("And the totals show 1 open and 1 done", async () => {
    await expectTotals(page, 1, 1);
  });
});

test("Reopen restores only the chosen completed task", { tag: ["@FEAT-001", "@FAC-003"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-003", "case-fac003-reopen");

  await test.step("Given the saved list has one done task and one open task", async () => {
    await prepareStorage(page, { tasks: tasksByIds(seedCase.initialTaskIds) });
    await openTodoList(page);
  });

  await test.step("When the visitor reopens Renew parking permit", async () => {
    await reopenTask(page, "Renew parking permit");
  });

  await test.step("Then Renew parking permit remains visible as Open", async () => {
    await expectTaskStatus(page, "Renew parking permit", "Open");
  });

  await test.step("And Renew parking permit keeps the same title", async () => {
    await expect(taskRow(page, "Renew parking permit")).toHaveCount(1);
  });

  await test.step("And Renew parking permit offers Mark done", async () => {
    await expectTaskAction(page, "Renew parking permit", "Mark done");
  });

  await test.step("And Send invoice remains Open", async () => {
    await expectTaskStatus(page, "Send invoice", "Open");
  });

  await test.step("And the totals show 2 open and 0 done", async () => {
    await expectTotals(page, 2, 0);
  });
});
