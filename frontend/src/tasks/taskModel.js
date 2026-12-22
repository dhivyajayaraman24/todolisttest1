export const TASK_STATUS = Object.freeze({
  OPEN: 'open',
  DONE: 'done',
});

export const TASK_MODEL_ERROR = Object.freeze({
  DUPLICATE_ID: 'duplicate-id',
  INVALID_ID: 'invalid-id',
  INVALID_STATUS: 'invalid-status',
  INVALID_TASK: 'invalid-task',
  INVALID_TITLE: 'invalid-title',
  TITLE_REQUIRED: 'title-required',
});

const LOCAL_ID_PREFIX = 'task';
const MAX_ID_ATTEMPTS = 25;

const isPlainObject = (value) => (
  typeof value === 'object'
  && value !== null
  && !Array.isArray(value)
);

const hasValidStatus = (status) => (
  status === TASK_STATUS.OPEN || status === TASK_STATUS.DONE
);

const isNonblankString = (value) => (
  typeof value === 'string' && value.trim() !== ''
);

const hasTaskRecordFieldsOnly = (task) => {
  const keys = Object.keys(task);

  return (
    keys.length === 3
    && keys.includes('id')
    && keys.includes('title')
    && keys.includes('status')
  );
};

export function trimTaskTitle(rawTitle) {
  if (typeof rawTitle !== 'string') {
    return {
      ok: false,
      error: TASK_MODEL_ERROR.INVALID_TITLE,
    };
  }

  const title = rawTitle.trim();

  if (title === '') {
    return {
      ok: false,
      error: TASK_MODEL_ERROR.TITLE_REQUIRED,
    };
  }

  return {
    ok: true,
    title,
  };
}

export function validateTaskSnapshot(candidate) {
  if (!Array.isArray(candidate)) {
    return {
      ok: false,
      error: TASK_MODEL_ERROR.INVALID_TASK,
    };
  }

  const ids = new Set();

  for (const task of candidate) {
    if (!isPlainObject(task) || !hasTaskRecordFieldsOnly(task)) {
      return {
        ok: false,
        error: TASK_MODEL_ERROR.INVALID_TASK,
      };
    }

    if (!isNonblankString(task.id)) {
      return {
        ok: false,
        error: TASK_MODEL_ERROR.INVALID_ID,
      };
    }

    if (ids.has(task.id)) {
      return {
        ok: false,
        error: TASK_MODEL_ERROR.DUPLICATE_ID,
      };
    }

    if (!isNonblankString(task.title)) {
      return {
        ok: false,
        error: TASK_MODEL_ERROR.INVALID_TITLE,
      };
    }

    if (!hasValidStatus(task.status)) {
      return {
        ok: false,
        error: TASK_MODEL_ERROR.INVALID_STATUS,
      };
    }

    ids.add(task.id);
  }

  return {
    ok: true,
    tasks: candidate.map((task) => ({
      id: task.id,
      title: task.title,
      status: task.status,
    })),
  };
}

export function createLocalTaskId(existingTasks, createToken) {
  const validation = validateTaskSnapshot(existingTasks);

  if (!validation.ok) {
    return validation;
  }

  const existingIds = new Set(validation.tasks.map((task) => task.id));

  if (typeof createToken !== 'function') {
    for (let attempt = 1; attempt <= existingIds.size + 1; attempt += 1) {
      const token = String(attempt).padStart(3, '0');
      const id = `${LOCAL_ID_PREFIX}-${token}`;

      if (!existingIds.has(id)) {
        return {
          ok: true,
          id,
        };
      }
    }

    return {
      ok: false,
      error: TASK_MODEL_ERROR.DUPLICATE_ID,
    };
  }

  for (let attempt = 0; attempt < MAX_ID_ATTEMPTS; attempt += 1) {
    const tokenValue = createToken(attempt);
    const token = String(tokenValue).trim();
    const id = `${LOCAL_ID_PREFIX}-${token}`;

    if (token !== '' && !existingIds.has(id)) {
      return {
        ok: true,
        id,
      };
    }
  }

  return {
    ok: false,
    error: TASK_MODEL_ERROR.DUPLICATE_ID,
  };
}

export function appendOpenTask(existingTasks, rawTitle, createToken) {
  const validation = validateTaskSnapshot(existingTasks);

  if (!validation.ok) {
    return validation;
  }

  const titleResult = trimTaskTitle(rawTitle);

  if (!titleResult.ok) {
    return titleResult;
  }

  const idResult = createLocalTaskId(validation.tasks, createToken);

  if (!idResult.ok) {
    return idResult;
  }

  return {
    ok: true,
    tasks: [
      ...validation.tasks,
      {
        id: idResult.id,
        title: titleResult.title,
        status: TASK_STATUS.OPEN,
      },
    ],
  };
}

export function updateTaskStatus(existingTasks, targetId, status) {
  const validation = validateTaskSnapshot(existingTasks);

  if (!validation.ok) {
    return validation;
  }

  if (!isNonblankString(targetId)) {
    return {
      ok: false,
      error: TASK_MODEL_ERROR.INVALID_ID,
    };
  }

  if (!hasValidStatus(status)) {
    return {
      ok: false,
      error: TASK_MODEL_ERROR.INVALID_STATUS,
    };
  }

  let matched = false;
  const tasks = validation.tasks.map((task) => {
    if (task.id !== targetId) {
      return task;
    }

    matched = true;
    return {
      ...task,
      status,
    };
  });

  if (!matched) {
    return {
      ok: false,
      error: TASK_MODEL_ERROR.INVALID_ID,
    };
  }

  return {
    ok: true,
    tasks,
  };
}
