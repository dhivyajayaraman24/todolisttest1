const {
  TASK_LOAD_STATUS,
  TASK_STORAGE_KEY,
  TASK_STORAGE_REASON,
  TASK_WRITE_STATUS,
  loadTasks,
  saveTasks,
} = require('../taskStorage.js');

const createStorageDouble = (initialValue = null) => {
  let savedValue = initialValue;

  return {
    clear: jest.fn(),
    getItem: jest.fn(() => savedValue),
    readSavedValue: () => savedValue,
    removeItem: jest.fn(),
    setItem: jest.fn((key, value) => {
      savedValue = value;
    }),
  };
};

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies missing and valid DATA-001 records load as ready snapshots.
 */
test('loads missing and valid records without writing storage', () => {
  const missingStorage = createStorageDouble(null);
  const validStorage = createStorageDouble(JSON.stringify([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
    { id: 'task-b', title: 'Confirm shipment', status: 'done' },
  ]));

  expect(loadTasks(() => missingStorage)).toEqual({
    status: TASK_LOAD_STATUS.READY,
    tasks: [],
  });
  expect(loadTasks(() => validStorage)).toEqual({
    status: TASK_LOAD_STATUS.READY,
    tasks: [
      { id: 'task-a', title: 'Send invoice', status: 'open' },
      { id: 'task-b', title: 'Confirm shipment', status: 'done' },
    ],
  });
  expect(missingStorage.setItem).not.toHaveBeenCalled();
  expect(validStorage.setItem).not.toHaveBeenCalled();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies malformed JSON, invalid shapes and access exceptions lock storage as unavailable.
 */
test('reports malformed, invalid and inaccessible records as unavailable', () => {
  const malformedStorage = createStorageDouble('{');
  const invalidShapeStorage = createStorageDouble(JSON.stringify([
    { id: 'task-a', title: 'Send invoice', done: false },
  ]));
  const throwingStorage = {
    getItem: jest.fn(() => {
      throw new Error('blocked');
    }),
    setItem: jest.fn(),
  };

  expect(loadTasks(() => malformedStorage)).toEqual({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
    reason: TASK_STORAGE_REASON.INVALID_DATA,
  });
  expect(loadTasks(() => invalidShapeStorage)).toEqual({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
    reason: TASK_STORAGE_REASON.INVALID_DATA,
  });
  expect(loadTasks(() => throwingStorage)).toEqual({
    status: TASK_LOAD_STATUS.UNAVAILABLE,
    reason: TASK_STORAGE_REASON.STORAGE_UNAVAILABLE,
  });
  expect(malformedStorage.setItem).not.toHaveBeenCalled();
  expect(invalidShapeStorage.setItem).not.toHaveBeenCalled();
  expect(throwingStorage.setItem).not.toHaveBeenCalled();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies a successful save performs one complete snapshot write and no cleanup writes.
 */
test('writes successful snapshots once to the configured storage key', () => {
  const storage = createStorageDouble('[]');
  const tasks = [
    { id: 'task-a', title: 'Send invoice', status: 'open' },
    { id: 'task-b', title: 'Confirm shipment', status: 'done' },
  ];

  expect(saveTasks(tasks, () => storage)).toEqual({
    status: TASK_WRITE_STATUS.SUCCESS,
  });
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(storage.setItem).toHaveBeenCalledWith(TASK_STORAGE_KEY, JSON.stringify(tasks));
  expect(storage.removeItem).not.toHaveBeenCalled();
  expect(storage.clear).not.toHaveBeenCalled();
  expect(storage.readSavedValue()).toBe(JSON.stringify(tasks));
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies failed writes and invalid candidate data preserve the raw stored snapshot.
 */
test('keeps raw storage unchanged when writes fail or candidates are invalid', () => {
  const storage = createStorageDouble('[]');

  storage.setItem.mockImplementation(() => {
    throw new Error('quota');
  });

  expect(saveTasks([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
  ], () => storage)).toEqual({
    status: TASK_WRITE_STATUS.FAILURE,
    reason: TASK_STORAGE_REASON.WRITE_FAILED,
  });
  expect(storage.readSavedValue()).toBe('[]');

  const getStorage = jest.fn(() => storage);

  expect(saveTasks([
    { id: 'task-b', title: 'Confirm shipment', done: false },
  ], getStorage)).toEqual({
    status: TASK_WRITE_STATUS.FAILURE,
    reason: TASK_STORAGE_REASON.INVALID_DATA,
  });
  expect(getStorage).not.toHaveBeenCalled();
  expect(storage.readSavedValue()).toBe('[]');
});
