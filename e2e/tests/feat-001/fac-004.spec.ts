import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import {
  addTaskWithButton,
  expectTaskStatus,
  expectTotals,
  markDone,
  openTodoList,
  prepareStorage,
  reopenTask,
  taskScenarioCase,
  tasksByIds
} from "../../support/taskList";

async function reopenWithSameProfile(page: Page, context: BrowserContext): Promise<Page> {
  await page.close();
  const nextPage = await context.newPage();
  await openTodoList(nextPage);
  return nextPage;
}

test("Saved tasks survive refresh and a browser restart", { tag: ["@FEAT-001", "@FAC-004"] }, async ({ page, context }) => {
  let activePage = page;
  const seedCase = taskScenarioCase("FAC-004", "case-fac004-refresh-and-restart");

  await test.step("Given a fresh browser has no saved tasks", async () => {
    await prepareStorage(activePage, { rawValue: null });
    await openTodoList(activePage);
  });

  await test.step("When the visitor adds Send invoice", async () => {
    await addTaskWithButton(activePage, "Send invoice");
  });

  await test.step("And the visitor adds Prepare weekly plan", async () => {
    await addTaskWithButton(activePage, "Prepare weekly plan");
  });

  await test.step("And the visitor marks Send invoice done", async () => {
    await markDone(activePage, seedCase.taskToCompleteTitle ?? "Send invoice");
  });

  await test.step("And the visitor refreshes the page", async () => {
    await activePage.reload();
  });

  await test.step("Then Send invoice appears as Done", async () => {
    await expectTaskStatus(activePage, "Send invoice", "Done");
  });

  await test.step("And Prepare weekly plan appears as Open", async () => {
    await expectTaskStatus(activePage, "Prepare weekly plan", "Open");
  });

  await test.step("And the totals show 1 open and 1 done", async () => {
    await expectTotals(activePage, 1, 1);
  });

  await test.step("When the visitor fully closes and reopens the browser with the same profile and origin", async () => {
    activePage = await reopenWithSameProfile(activePage, context);
  });

  await test.step("Then Send invoice still appears as Done", async () => {
    await expectTaskStatus(activePage, "Send invoice", "Done");
  });

  await test.step("And Prepare weekly plan still appears as Open", async () => {
    await expectTaskStatus(activePage, "Prepare weekly plan", "Open");
  });

  await test.step("And the totals still show 1 open and 1 done", async () => {
    await expectTotals(activePage, 1, 1);
  });
});

test("Reopened tasks stay reopened after refresh and restart", { tag: ["@FEAT-001", "@FAC-004"] }, async ({ page, context }) => {
  let activePage = page;
  const seedCase = taskScenarioCase("FAC-004", "case-fac004-reopened-task-persists");

  await test.step("Given the saved list has one done task and one open task", async () => {
    await prepareStorage(activePage, { tasks: tasksByIds(seedCase.initialTaskIds) });
    await openTodoList(activePage);
  });

  await test.step("When the visitor reopens Renew parking permit", async () => {
    await reopenTask(activePage, "Renew parking permit");
  });

  await test.step("And the visitor refreshes the page", async () => {
    await activePage.reload();
  });

  await test.step("Then Renew parking permit appears as Open", async () => {
    await expectTaskStatus(activePage, "Renew parking permit", "Open");
  });

  await test.step("And Send invoice appears as Open", async () => {
    await expectTaskStatus(activePage, "Send invoice", "Open");
  });

  await test.step("And the totals show 2 open and 0 done", async () => {
    await expectTotals(activePage, 2, 0);
  });

  await test.step("When the visitor fully closes and reopens the browser with the same profile and origin", async () => {
    activePage = await reopenWithSameProfile(activePage, context);
  });

  await test.step("Then Renew parking permit still appears as Open", async () => {
    await expectTaskStatus(activePage, "Renew parking permit", "Open");
  });

  await test.step("And Send invoice still appears as Open", async () => {
    await expectTaskStatus(activePage, "Send invoice", "Open");
  });

  await test.step("And the totals still show 2 open and 0 done", async () => {
    await expectTotals(activePage, 2, 0);
  });
});
