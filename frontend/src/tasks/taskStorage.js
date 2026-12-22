import { validateTaskSnapshot } from './taskModel.js';

export const TASK_STORAGE_KEY = 'simple-to-do-list:tasks:v1';

export const TASK_LOAD_STATUS = Object.freeze({
  READY: 'ready',
  UNAVAILABLE: 'unavailable',
});

export const TASK_WRITE_STATUS = Object.freeze({
  SUCCESS: 'success',
  FAILURE: 'failure',
});

export const TASK_STORAGE_REASON = Object.freeze({
  INVALID_DATA: 'invalid-data',
  STORAGE_UNAVAILABLE: 'storage-unavailable',
  WRITE_FAILED: 'write-failed',
});

const ready = (tasks) => ({
  status: TASK_LOAD_STATUS.READY,
  tasks,
});

const unavailable = (reason) => ({
  status: TASK_LOAD_STATUS.UNAVAILABLE,
  reason,
});

const failure = (reason) => ({
  status: TASK_WRITE_STATUS.FAILURE,
  reason,
});

const getBrowserLocalStorage = () => globalThis.window?.localStorage ?? null;

export function loadTasks(getStorage = getBrowserLocalStorage) {
  let storage;

  try {
    storage = getStorage();
  } catch {
    return unavailable(TASK_STORAGE_REASON.STORAGE_UNAVAILABLE);
  }

  if (!storage) {
    return unavailable(TASK_STORAGE_REASON.STORAGE_UNAVAILABLE);
  }

  let storedValue;

  try {
    storedValue = storage.getItem(TASK_STORAGE_KEY);
  } catch {
    return unavailable(TASK_STORAGE_REASON.STORAGE_UNAVAILABLE);
  }

  if (storedValue === null) {
    return ready([]);
  }

  let parsed;

  try {
    parsed = JSON.parse(storedValue);
  } catch {
    return unavailable(TASK_STORAGE_REASON.INVALID_DATA);
  }

  const validation = validateTaskSnapshot(parsed);

  if (!validation.ok) {
    return unavailable(TASK_STORAGE_REASON.INVALID_DATA);
  }

  return ready(validation.tasks);
}

export function saveTasks(candidateTasks, getStorage = getBrowserLocalStorage) {
  const validation = validateTaskSnapshot(candidateTasks);

  if (!validation.ok) {
    return failure(TASK_STORAGE_REASON.INVALID_DATA);
  }

  let serialized;

  try {
    serialized = JSON.stringify(validation.tasks);
  } catch {
    return failure(TASK_STORAGE_REASON.INVALID_DATA);
  }

  let storage;

  try {
    storage = getStorage();
  } catch {
    return failure(TASK_STORAGE_REASON.STORAGE_UNAVAILABLE);
  }

  if (!storage) {
    return failure(TASK_STORAGE_REASON.STORAGE_UNAVAILABLE);
  }

  try {
    storage.setItem(TASK_STORAGE_KEY, serialized);
  } catch {
    return failure(TASK_STORAGE_REASON.WRITE_FAILED);
  }

  return {
    status: TASK_WRITE_STATUS.SUCCESS,
  };
}

export function createTaskStorage(getStorage = getBrowserLocalStorage) {
  return {
    load: () => loadTasks(getStorage),
    save: (tasks) => saveTasks(tasks, getStorage),
  };
}
