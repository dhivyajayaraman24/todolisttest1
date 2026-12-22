import { expect, test } from "@playwright/test";
import {
  expectTaskStatus,
  openTodoList,
  prepareStorage,
  taskScenarioCase,
  taskTitleField,
  tasksByIds
} from "../../support/taskList";

test("Theme switching keeps pending input and saved tasks", { tag: ["@FEAT-001", "@FAC-008"] }, async ({ page }) => {
  const seedCase = taskScenarioCase("FAC-008", "case-fac008-theme-switching");

  await test.step("Given the saved list has one open task", async () => {
    await prepareStorage(page, { tasks: tasksByIds(seedCase.initialTaskIds) });
    await openTodoList(page);
  });

  await test.step("When the visitor enters Send invoice without adding it", async () => {
    await taskTitleField(page).fill(seedCase.titleInputAfterLaunch ?? "Send invoice");
  });

  await test.step("And the visitor switches to the dark theme", async () => {
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
  });

  await test.step("Then the page uses the dark theme", async () => {
    await expect(page.locator(".task-page")).toHaveAttribute("data-theme", "dark");
  });

  await test.step("And the pending title Send invoice remains in the field", async () => {
    await expect(taskTitleField(page)).toHaveValue("Send invoice");
  });

  await test.step("And Prepare weekly plan remains Open", async () => {
    await expectTaskStatus(page, "Prepare weekly plan", "Open");
  });

  await test.step("When the visitor switches to the light theme", async () => {
    await page.getByRole("button", { name: "Switch to light theme" }).click();
  });

  await test.step("Then the page uses the light theme", async () => {
    await expect(page.locator(".task-page")).toHaveAttribute("data-theme", "light");
  });

  await test.step("And the pending title Send invoice remains in the field", async () => {
    await expect(taskTitleField(page)).toHaveValue("Send invoice");
  });

  await test.step("And Prepare weekly plan remains Open", async () => {
    await expectTaskStatus(page, "Prepare weekly plan", "Open");
  });
});

test("Skip link moves keyboard focus to the task area", { tag: ["@FEAT-001", "@FAC-008"] }, async ({ page }) => {
  taskScenarioCase("FAC-008", "case-fac008-keyboard-skip-link");

  await test.step("Given the visitor opens the to-do list", async () => {
    await prepareStorage(page, { rawValue: null });
    await openTodoList(page);
  });

  await test.step("When the visitor follows the skip link from the keyboard", async () => {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to your tasks" })).toBeFocused();
    await page.keyboard.press("Enter");
  });

  await test.step("Then focus moves to the main task area", async () => {
    await expect(page.getByRole("main")).toBeFocused();
  });

  await test.step("And the visitor remains on the to-do list page", async () => {
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: "Your work tasks" })).toBeVisible();
  });
});
