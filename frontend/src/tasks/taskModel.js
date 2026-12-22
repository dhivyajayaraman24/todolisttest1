const TASK_STATUS_OPEN = 'open';
const TASK_STATUS_DONE = 'done';

const isPlainObject = (value) => (
  value !== null
  && typeof value === 'object'
  && !Array.isArray(value)
);

const normalizeTitle = (title) => title.trim();

const hasValidStatus = (status) => (
  status === TASK_STATUS_OPEN || status === TASK_STATUS_DONE
);

export function validateTaskSnapshot(candidate) {
  if (!Array.isArray(candidate)) {
    return { ok: false, reason: 'Stored tasks are unavailable.' };
  }

  const ids = new Set();
  const tasks = [];

  for (const item of candidate) {
    if (!isPlainObject(item)) {
      return { ok: false, reason: 'Stored tasks are unavailable.' };
    }

    if (typeof item.id !== 'string' || typeof item.title !== 'string') {
      return { ok: false, reason: 'Stored tasks are unavailable.' };
    }

    const id = normalizeTitle(item.id);
    const title = normalizeTitle(item.title);

    if (id === '' || title === '' || !hasValidStatus(item.status) || ids.has(id)) {
      return { ok: false, reason: 'Stored tasks are unavailable.' };
    }

    ids.add(id);
    tasks.push({ id, title, status: item.status });
  }

  return { ok: true, tasks };
}

export function createTask(title, id) {
  if (typeof title !== 'string') {
    return null;
  }

  const trimmedTitle = normalizeTitle(title);
  const trimmedId = typeof id === 'string' ? normalizeTitle(id) : '';

  if (trimmedTitle === '' || trimmedId === '') {
    return null;
  }

  return {
    id: trimmedId,
    title: trimmedTitle,
    status: TASK_STATUS_OPEN,
  };
}

export function addTask(tasks, title, id) {
  const task = createTask(title, id);

  if (task === null) {
    return null;
  }

  return [...tasks, task];
}

export function toggleTaskStatus(tasks, taskId) {
  return tasks.map((task) => {
    if (task.id !== taskId) {
      return task;
    }

    return {
      ...task,
      status: task.status === TASK_STATUS_DONE ? TASK_STATUS_OPEN : TASK_STATUS_DONE,
    };
  });
}

export function countTasks(tasks) {
  return tasks.reduce(
    (counts, task) => {
      if (task.status === TASK_STATUS_DONE) {
        return { ...counts, done: counts.done + 1 };
      }

      return { ...counts, open: counts.open + 1 };
    },
    { open: 0, done: 0 },
  );
}

export { TASK_STATUS_DONE, TASK_STATUS_OPEN };
