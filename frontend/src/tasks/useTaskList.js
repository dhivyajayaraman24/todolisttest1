import { useState } from 'react';

import { addTask, toggleTaskStatus } from './taskModel.js';
import { readTaskSnapshot, writeTaskSnapshot } from './taskStorage.js';

const getInitialTaskState = () => {
  const snapshot = readTaskSnapshot();

  if (snapshot.ok) {
    return {
      status: 'ready',
      tasks: snapshot.tasks,
      message: '',
    };
  }

  return {
    status: 'unavailable',
    tasks: [],
    message: snapshot.message,
  };
};

const generateTaskId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `task-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

export default function useTaskList() {
  const [taskState, setTaskState] = useState(getInitialTaskState);

  const saveTasks = (tasks) => {
    const writeResult = writeTaskSnapshot(tasks);

    if (!writeResult.ok) {
      setTaskState((currentState) => ({
        ...currentState,
        status: 'unavailable',
        message: writeResult.message,
      }));
      return false;
    }

    setTaskState({
      status: 'ready',
      tasks,
      message: '',
    });
    return true;
  };

  const createTask = (title) => {
    if (taskState.status !== 'ready') {
      return { ok: false, message: 'Tasks are unavailable right now.' };
    }

    const nextTasks = addTask(taskState.tasks, title, generateTaskId());

    if (nextTasks === null) {
      return { ok: false, message: 'Enter a task title before adding it.' };
    }

    const didSave = saveTasks(nextTasks);

    return {
      ok: didSave,
      message: didSave ? 'Task added.' : 'Tasks could not be saved.',
    };
  };

  const toggleTask = (taskId) => {
    if (taskState.status !== 'ready') {
      return { ok: false, message: 'Tasks are unavailable right now.' };
    }

    const currentTask = taskState.tasks.find((task) => task.id === taskId);

    if (!currentTask) {
      return { ok: false, message: 'Task could not be found.' };
    }

    const nextTasks = toggleTaskStatus(taskState.tasks, taskId);
    const didSave = saveTasks(nextTasks);

    return {
      ok: didSave,
      message: didSave
        ? `${currentTask.title} ${currentTask.status === 'done' ? 'reopened' : 'marked done'}.`
        : 'Tasks could not be saved.',
    };
  };

  return {
    ...taskState,
    createTask,
    toggleTask,
  };
}
