const {
  TASK_LOAD_STATUS,
  TASK_STORAGE_KEY,
  TASK_WRITE_STATUS,
  createTaskStorage,
  loadTasks,
  saveTasks,
} = require('./taskStorage.js');

const createStorage = (initialValue = null) => {
  let savedValue = initialValue;

  return {
    getItem: jest.fn(() => savedValue),
    setItem: jest.fn((key, value) => {
      savedValue = value;
    }),
    readSavedValue: () => savedValue,
  };
};

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies a missing DATA-001 value loads as an empty ready list with no writes.
 */
test('loads a missing storage record as an empty ready list', () => {
  const storage = createStorage(null);

  const result = loadTasks(() => storage);

  expect(result).toEqual({
    status: TASK_LOAD_STATUS.READY,
    tasks: [],
  });
  expect(storage.getItem).toHaveBeenCalledWith(TASK_STORAGE_KEY);
  expect(storage.setItem).not.toHaveBeenCalled();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies inaccessible storage and invalid persisted records are unavailable and side-effect free.
 */
test('reports inaccessible or invalid storage as unavailable without mutating storage', () => {
  const malformedJson = createStorage('{');
  const duplicateIds = createStorage(JSON.stringify([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
    { id: 'task-a', title: 'Call supplier', status: 'done' },
  ]));

  expect(loadTasks(() => {
    throw new Error('blocked');
  })).toMatchObject({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
  });
  expect(loadTasks(() => malformedJson)).toMatchObject({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
  });
  expect(loadTasks(() => duplicateIds)).toMatchObject({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
  });
  expect(malformedJson.setItem).not.toHaveBeenCalled();
  expect(duplicateIds.setItem).not.toHaveBeenCalled();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies valid DATA-001 records load without exposing unsupported persisted fields.
 */
test('rejects stored records that include unsupported fields', () => {
  const storage = createStorage(JSON.stringify([
    {
      id: 'task-a',
      title: 'Send invoice',
      status: 'open',
      owner: 'operations',
    },
  ]));

  const result = loadTasks(() => storage);

  expect(result).toMatchObject({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
  });
  expect(storage.setItem).not.toHaveBeenCalled();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies write failures are caught, report failure, and leave the saved value unchanged.
 */
test('reports write failure without changing the saved value', () => {
  const storage = createStorage('[]');
  storage.setItem.mockImplementation(() => {
    throw new Error('quota');
  });

  const result = saveTasks([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
  ], () => storage);

  expect(result).toEqual({
    status: TASK_WRITE_STATUS.FAILURE,
    reason: 'write-failed',
  });
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(storage.readSavedValue()).toBe('[]');
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies invalid candidate writes fail before serializing or mutating storage.
 */
test('rejects invalid candidate writes before obtaining storage', () => {
  const getStorage = jest.fn(() => createStorage('[]'));

  const result = saveTasks([
    { id: 'task-a', title: 'Send invoice', status: 'open', owner: 'ops' },
  ], getStorage);

  expect(result).toEqual({
    status: TASK_WRITE_STATUS.FAILURE,
    reason: 'invalid-data',
  });
  expect(getStorage).not.toHaveBeenCalled();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies successful saves serialize exactly once and write the configured DATA-001 key.
 */
test('serializes and writes a valid task snapshot once', () => {
  const storage = createStorage(null);

  const result = saveTasks([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
  ], () => storage);

  expect(result).toEqual({
    status: TASK_WRITE_STATUS.SUCCESS,
  });
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(storage.setItem).toHaveBeenCalledWith(
    TASK_STORAGE_KEY,
    JSON.stringify([{ id: 'task-a', title: 'Send invoice', status: 'open' }]),
  );
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies unavailable storage paths fail closed for reads and writes.
 */
test('reports unavailable storage when storage cannot be accessed', () => {
  expect(loadTasks(() => null)).toMatchObject({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
    reason: 'storage-unavailable',
  });
  expect(loadTasks(() => ({
    getItem: () => {
      throw new Error('blocked');
    },
  }))).toMatchObject({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
    reason: 'storage-unavailable',
  });
  expect(saveTasks([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
  ], () => {
    throw new Error('blocked');
  })).toMatchObject({
    status: TASK_WRITE_STATUS.FAILURE,
    reason: 'storage-unavailable',
  });
  expect(saveTasks([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
  ], () => null)).toMatchObject({
    status: TASK_WRITE_STATUS.FAILURE,
    reason: 'storage-unavailable',
  });
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies the storage adapter uses the injected storage boundary for load and save.
 */
test('creates an injected task storage adapter', () => {
  const storage = createStorage(JSON.stringify([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
  ]));
  const adapter = createTaskStorage(() => storage);

  expect(adapter.load()).toEqual({
    status: TASK_LOAD_STATUS.READY,
    tasks: [{ id: 'task-a', title: 'Send invoice', status: 'open' }],
  });
  expect(adapter.save([
    { id: 'task-b', title: 'Call supplier', status: 'done' },
  ])).toEqual({
    status: TASK_WRITE_STATUS.SUCCESS,
  });
  expect(storage.readSavedValue()).toBe(JSON.stringify([
    { id: 'task-b', title: 'Call supplier', status: 'done' },
  ]));
});
