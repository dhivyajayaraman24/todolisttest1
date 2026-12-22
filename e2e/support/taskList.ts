import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Locator, type Page } from "@playwright/test";

export type TaskStatus = "open" | "done";

export type TaskSeedRecord = {
  id: string;
  title: string;
  status: TaskStatus;
};

type TaskSeedCase = {
  id: string;
  initialTaskIds?: string[];
  invalidRawStorageValue?: string;
  recoveryTaskIds?: string[];
  storedRecordMustRemainTaskIds?: string[];
  targetTaskId?: string;
  titleInputAfterLaunch?: string;
};

type TaskSeedFile = {
  storageKey: string;
  tasks: TaskSeedRecord[];
  cases: TaskSeedCase[];
  scenarios: Record<string, string[]>;
};

type StorageSetup = {
  failReads?: boolean;
  failWrites?: boolean;
  rawValue?: string | null;
  tasks?: TaskSeedRecord[];
};

const seedPath = path.resolve(
  __dirname,
  "../fixtures/feat-001-personal-to-do-list.seed.json"
);

export function loadTaskSeed(): TaskSeedFile {
  return JSON.parse(readFileSync(seedPath, "utf-8")) as TaskSeedFile;
}

export function taskScenarioCase(facId: string, id: string): TaskSeedCase {
  const seed = loadTaskSeed();
  const linkedCaseIds = seed.scenarios[facId] ?? [];
  if (!linkedCaseIds.includes(id)) {
    throw new Error(`Seed case ${id} is not linked to ${facId}`);
  }

  const seedCase = seed.cases.find((candidate) => candidate.id === id);
  if (!seedCase) {
    throw new Error(`Seed case not found: ${id}`);
  }

  return seedCase;
}

export function tasksByIds(taskIds: string[] = []): TaskSeedRecord[] {
  const seed = loadTaskSeed();
  return taskIds.map((taskId) => {
    const task = seed.tasks.find((candidate) => candidate.id === taskId);
    if (!task) {
      throw new Error(`Seed task not found: ${taskId}`);
    }
    return task;
  });
}

export async function prepareStorage(page: Page, setup: StorageSetup = {}) {
  const seed = loadTaskSeed();
  const rawValue = setup.rawValue === undefined
    ? JSON.stringify(setup.tasks ?? [])
    : setup.rawValue;

  await page.addInitScript(
    ({ failReads, failWrites, rawValue: initialRawValue, storageKey }) => {
      const seedMarkerKey = `${storageKey}:e2e-seeded`;
      const originalGetItem = Storage.prototype.getItem;
      const originalSetItem = Storage.prototype.setItem;
      const originalRemoveItem = Storage.prototype.removeItem;
      const state = {
        failReads: Boolean(failReads),
        failWrites: Boolean(failWrites),
      };

      Object.defineProperty(window, "__todoStorageControl", {
        configurable: true,
        value: {
          getRaw() {
            return originalGetItem.call(window.localStorage, storageKey);
          },
          setRaw(value: string | null) {
            if (value === null) {
              originalRemoveItem.call(window.localStorage, storageKey);
              return;
            }

            originalSetItem.call(window.localStorage, storageKey, value);
          },
          setFailReads(value: boolean) {
            state.failReads = value;
          },
          setFailWrites(value: boolean) {
            state.failWrites = value;
          },
        },
      });

      if (originalGetItem.call(window.localStorage, seedMarkerKey) !== "1") {
        if (initialRawValue === null) {
          originalRemoveItem.call(window.localStorage, storageKey);
        } else {
          originalSetItem.call(window.localStorage, storageKey, initialRawValue);
        }

        originalSetItem.call(window.localStorage, seedMarkerKey, "1");
      }

      Storage.prototype.getItem = function getItem(key: string) {
        if (key === storageKey && state.failReads) {
          throw new Error("Simulated localStorage read failure");
        }

        return originalGetItem.call(this, key);
      };

      Storage.prototype.setItem = function setItem(key: string, value: string) {
        if (key === storageKey && state.failWrites) {
          throw new Error("Simulated localStorage write failure");
        }

        return originalSetItem.call(this, key, value);
      };
    },
    {
      failReads: Boolean(setup.failReads),
      failWrites: Boolean(setup.failWrites),
      rawValue,
      storageKey: seed.storageKey,
    }
  );
}

export async function openTodoList(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your work tasks" })).toBeVisible();
}

export function taskTitleField(page: Page): Locator {
  return page.getByLabel("Task title");
}

export function taskRow(page: Page, title: string): Locator {
  return page.getByRole("listitem").filter({ has: page.getByText(title, { exact: true }) });
}

export async function addTaskWithButton(page: Page, title: string) {
  await taskTitleField(page).fill(title);
  await page.getByRole("button", { name: "Add task" }).click();
}

export async function addTaskWithEnter(page: Page, title: string) {
  await taskTitleField(page).fill(title);
  await page.keyboard.press("Enter");
}

export async function expectTotals(page: Page, open: number, done: number) {
  await expect(page.getByLabel(`${open} open, ${done} done`)).toBeVisible();
}

export async function expectTaskStatus(page: Page, title: string, status: "Open" | "Done") {
  const row = taskRow(page, title);
  await expect(row).toBeVisible();
  await expect(row.getByText(status, { exact: true })).toBeVisible();
}

export async function expectTaskAction(page: Page, title: string, action: "Mark done" | "Reopen") {
  await expect(page.getByRole("button", { name: `${action}: ${title}` })).toBeVisible();
}

export async function markDone(page: Page, title: string) {
  await page.getByRole("button", { name: `Mark done: ${title}` }).click();
}

export async function reopenTask(page: Page, title: string) {
  await page.getByRole("button", { name: `Reopen: ${title}` }).click();
}

export async function expectStoredTasks(page: Page, expectedTasks: TaskSeedRecord[]) {
  const seed = loadTaskSeed();
  const rawValue = await page.evaluate((storageKey) => (
    window.__todoStorageControl.getRaw() ?? window.localStorage.getItem(storageKey)
  ), seed.storageKey);

  expect(rawValue).not.toBeNull();
  expect(JSON.parse(rawValue as string)).toEqual(expectedTasks);
}

export async function expectStoredTitleCount(page: Page, title: string, expectedCount: number) {
  const seed = loadTaskSeed();
  const rawValue = await page.evaluate((storageKey) => (
    window.__todoStorageControl.getRaw() ?? window.localStorage.getItem(storageKey)
  ), seed.storageKey);
  const tasks = JSON.parse(rawValue as string) as TaskSeedRecord[];

  expect(tasks.filter((task) => task.title === title)).toHaveLength(expectedCount);
}

export async function setStorageFailure(page: Page, kind: "read" | "write", enabled: boolean) {
  await page.evaluate(({ enabled: nextEnabled, kind: failureKind }) => {
    if (failureKind === "read") {
      window.__todoStorageControl.setFailReads(nextEnabled);
      return;
    }

    window.__todoStorageControl.setFailWrites(nextEnabled);
  }, { enabled, kind });
}

export async function replaceStoredTasks(page: Page, tasks: TaskSeedRecord[]) {
  await page.evaluate((nextTasks) => {
    window.__todoStorageControl.setRaw(JSON.stringify(nextTasks));
  }, tasks);
}

declare global {
  interface Window {
    __todoStorageControl: {
      getRaw: () => string | null;
      setRaw: (value: string | null) => void;
      setFailReads: (value: boolean) => void;
      setFailWrites: (value: boolean) => void;
    };
  }
}
