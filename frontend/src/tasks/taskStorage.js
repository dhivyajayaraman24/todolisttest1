import { validateTaskSnapshot } from './taskModel.js';

const TASKS_STORAGE_KEY = 'simple-to-do-list:tasks:v1';

const unavailable = () => ({
  ok: false,
  message: 'Tasks are unavailable because browser storage could not be read.',
});

export function readTaskSnapshot(storage = window.localStorage) {
  try {
    const storedValue = storage.getItem(TASKS_STORAGE_KEY);

    if (storedValue === null) {
      return { ok: true, tasks: [] };
    }

    const parsedValue = JSON.parse(storedValue);
    const validation = validateTaskSnapshot(parsedValue);

    if (!validation.ok) {
      return unavailable();
    }

    return { ok: true, tasks: validation.tasks };
  } catch {
    return unavailable();
  }
}

export function writeTaskSnapshot(tasks, storage = window.localStorage) {
  try {
    const serializedTasks = JSON.stringify(tasks);
    storage.setItem(TASKS_STORAGE_KEY, serializedTasks);
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: 'Tasks could not be saved. Browser storage is unavailable.',
    };
  }
}

export { TASKS_STORAGE_KEY };
