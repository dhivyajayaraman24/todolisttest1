import { useEffect, useState } from 'react';

import { TASK_STATUS, appendOpenTask, updateTaskStatus } from './taskModel.js';
import { TASK_LOAD_STATUS, TASK_WRITE_STATUS, createTaskStorage } from './taskStorage.js';

export const TASK_LIST_STATUS = Object.freeze({
  LOADING: 'loading',
  READY: 'ready',
  UNAVAILABLE: 'unavailable',
});

export const TASK_LIST_MESSAGE = Object.freeze({
  ADD_SAVE_FAILED: 'Task not saved. Check that browser storage is available and try again.',
  CHANGE_STILL_DONE:
    'Change not saved. The task is still done. Check browser storage and try again.',
  CHANGE_STILL_OPEN:
    'Change not saved. The task is still open. Check browser storage and try again.',
  LOAD_FAILED:
    'Saved tasks could not be loaded. Check that browser storage is available and reload to try again.',
  TITLE_REQUIRED: 'Enter a task title.',
  UNAVAILABLE: 'Saved tasks are unavailable right now.',
});

const INITIAL_TASK_STATE = Object.freeze({
  status: TASK_LIST_STATUS.LOADING,
  tasks: [],
  message: '',
  listMessage: '',
});

const createTaskToken = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const cloneTasks = (tasks) => tasks.map((task) => ({ ...task }));

export function createSavedTaskListController({
  createToken = createTaskToken,
  publish = () => {},
  storage = createTaskStorage(),
} = {}) {
  let committedTasks = [];
  let status = TASK_LIST_STATUS.LOADING;
  let message = '';
  let listMessage = '';

  const publishSnapshot = () => {
    publish({
      status,
      tasks: cloneTasks(committedTasks),
      message,
      listMessage,
    });
  };

  const load = () => {
    const loadResult = storage.load();

    if (loadResult.status !== TASK_LOAD_STATUS.READY) {
      status = TASK_LIST_STATUS.UNAVAILABLE;
      committedTasks = [];
      message = TASK_LIST_MESSAGE.LOAD_FAILED;
      listMessage = '';
      publishSnapshot();

      return {
        ok: false,
        message,
      };
    }

    status = TASK_LIST_STATUS.READY;
    committedTasks = cloneTasks(loadResult.tasks);
    message = '';
    listMessage = '';
    publishSnapshot();

    return {
      ok: true,
      tasks: cloneTasks(committedTasks),
    };
  };

  const rejectUnavailable = () => ({
    ok: false,
    message: TASK_LIST_MESSAGE.UNAVAILABLE,
  });

  const addTask = (rawTitle) => {
    if (status !== TASK_LIST_STATUS.READY) {
      return rejectUnavailable();
    }

    const candidateResult = appendOpenTask(committedTasks, rawTitle, createToken);

    if (!candidateResult.ok) {
      return {
        ok: false,
        message: TASK_LIST_MESSAGE.TITLE_REQUIRED,
      };
    }

    const writeResult = storage.save(candidateResult.tasks);

    if (writeResult.status !== TASK_WRITE_STATUS.SUCCESS) {
      return {
        ok: false,
        message: TASK_LIST_MESSAGE.ADD_SAVE_FAILED,
      };
    }

    committedTasks = cloneTasks(candidateResult.tasks);
    message = '';
    listMessage = '';
    publishSnapshot();

    return {
      ok: true,
      message: 'Task added.',
      tasks: cloneTasks(committedTasks),
    };
  };

  const toggleTask = (taskId) => {
    if (status !== TASK_LIST_STATUS.READY) {
      return rejectUnavailable();
    }

    listMessage = '';
    publishSnapshot();

    const currentTask = committedTasks.find((task) => task.id === taskId);

    if (!currentTask) {
      listMessage = TASK_LIST_MESSAGE.CHANGE_STILL_OPEN;
      publishSnapshot();

      return {
        ok: false,
        message: listMessage,
      };
    }

    const nextStatus = currentTask.status === TASK_STATUS.DONE
      ? TASK_STATUS.OPEN
      : TASK_STATUS.DONE;
    const candidateResult = updateTaskStatus(committedTasks, taskId, nextStatus);

    if (!candidateResult.ok) {
      listMessage = currentTask.status === TASK_STATUS.DONE
        ? TASK_LIST_MESSAGE.CHANGE_STILL_DONE
        : TASK_LIST_MESSAGE.CHANGE_STILL_OPEN;
      publishSnapshot();

      return {
        ok: false,
        message: listMessage,
      };
    }

    const writeResult = storage.save(candidateResult.tasks);

    if (writeResult.status !== TASK_WRITE_STATUS.SUCCESS) {
      listMessage = currentTask.status === TASK_STATUS.DONE
        ? TASK_LIST_MESSAGE.CHANGE_STILL_DONE
        : TASK_LIST_MESSAGE.CHANGE_STILL_OPEN;
      publishSnapshot();

      return {
        ok: false,
        message: listMessage,
      };
    }

    committedTasks = cloneTasks(candidateResult.tasks);
    message = '';
    listMessage = '';
    publishSnapshot();

    return {
      ok: true,
      message: `${currentTask.title} ${currentTask.status === TASK_STATUS.DONE ? 'reopened' : 'marked done'}.`,
      tasks: cloneTasks(committedTasks),
    };
  };

  const getSnapshot = () => ({
    status,
    tasks: cloneTasks(committedTasks),
    message,
    listMessage,
  });

  return {
    addTask,
    getSnapshot,
    load,
    toggleTask,
  };
}

export default function useTaskList() {
  const [taskState, setTaskState] = useState(INITIAL_TASK_STATE);
  const [controller] = useState(() => (
    createSavedTaskListController({
      publish: setTaskState,
    })
  ));

  useEffect(() => {
    controller.load();
  }, [controller]);

  return {
    ...taskState,
    createTask: controller.addTask,
    reloadTasks: controller.load,
    toggleTask: controller.toggleTask,
  };
}
