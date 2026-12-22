const {
  TASK_MODEL_ERROR,
  TASK_STATUS,
  appendOpenTask,
  createLocalTaskId,
  trimTaskTitle,
  updateTaskStatus,
  validateTaskSnapshot,
} = require('./taskModel.js');

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-001
 * Verifies blank titles are rejected and valid titles are trimmed into new open tasks.
 */
test('rejects whitespace-only titles and appends trimmed open tasks', () => {
  const existingTasks = [
    { id: 'task-existing', title: 'Send invoice', status: TASK_STATUS.DONE },
  ];

  expect(appendOpenTask(existingTasks, '   ', () => 'new')).toMatchObject({
    ok: false,
  });

  const result = appendOpenTask(existingTasks, '  Call supplier  ', () => 'new');

  expect(result).toEqual({
    ok: true,
    tasks: [
      { id: 'task-existing', title: 'Send invoice', status: TASK_STATUS.DONE },
      { id: 'task-new', title: 'Call supplier', status: TASK_STATUS.OPEN },
    ],
  });
  expect(existingTasks).toEqual([
    { id: 'task-existing', title: 'Send invoice', status: TASK_STATUS.DONE },
  ]);
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-001
 * Verifies ID-targeted status changes leave matching-title sibling records untouched.
 */
test('updates status by id without using duplicate titles as identity', () => {
  const existingTasks = [
    { id: 'task-a', title: 'Pay rent', status: TASK_STATUS.OPEN },
    { id: 'task-b', title: 'Pay rent', status: TASK_STATUS.OPEN },
    { id: 'task-c', title: 'Book train', status: TASK_STATUS.DONE },
  ];

  const result = updateTaskStatus(existingTasks, 'task-b', TASK_STATUS.DONE);

  expect(result).toEqual({
    ok: true,
    tasks: [
      { id: 'task-a', title: 'Pay rent', status: TASK_STATUS.OPEN },
      { id: 'task-b', title: 'Pay rent', status: TASK_STATUS.DONE },
      { id: 'task-c', title: 'Book train', status: TASK_STATUS.DONE },
    ],
  });
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies DATA-001 task validation rejects unsupported persisted record fields.
 */
test('rejects task records with fields outside the DATA-001 shape', () => {
  const result = validateTaskSnapshot([
    {
      id: 'task-a',
      title: 'Send invoice',
      status: TASK_STATUS.OPEN,
      archived: false,
    },
  ]);

  expect(result).toMatchObject({
    ok: false,
  });
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-002
 * Verifies malformed DATA-001 snapshots are rejected before callers can load or save them.
 */
test('rejects malformed task snapshots without partial repair', () => {
  const cases = [
    ['not-array', TASK_MODEL_ERROR.INVALID_TASK],
    [[null], TASK_MODEL_ERROR.INVALID_TASK],
    [[{ id: ' ', title: 'Send invoice', status: TASK_STATUS.OPEN }], TASK_MODEL_ERROR.INVALID_ID],
    [[
      { id: 'task-a', title: 'Send invoice', status: TASK_STATUS.OPEN },
      { id: 'task-a', title: 'Call supplier', status: TASK_STATUS.DONE },
    ], TASK_MODEL_ERROR.DUPLICATE_ID],
    [[{ id: 'task-a', title: ' ', status: TASK_STATUS.OPEN }], TASK_MODEL_ERROR.INVALID_TITLE],
    [[{ id: 'task-a', title: 'Send invoice', status: 'blocked' }], TASK_MODEL_ERROR.INVALID_STATUS],
  ];

  for (const [candidate, error] of cases) {
    expect(validateTaskSnapshot(candidate)).toEqual({
      ok: false,
      error,
    });
  }
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-001
 * Verifies local IDs are stable, collision-checked, and fail closed after repeated collisions.
 */
test('creates collision-checked local task ids', () => {
  const existingTasks = [
    { id: 'task-001', title: 'Send invoice', status: TASK_STATUS.OPEN },
    { id: 'task-002', title: 'Call supplier', status: TASK_STATUS.OPEN },
  ];

  expect(createLocalTaskId(existingTasks)).toEqual({
    ok: true,
    id: 'task-003',
  });
  expect(createLocalTaskId(existingTasks, (attempt) => (
    attempt < 24 ? '001' : 'new'
  ))).toEqual({
    ok: true,
    id: 'task-new',
  });
  expect(createLocalTaskId(existingTasks, () => '001')).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.DUPLICATE_ID,
  });
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-001
 * acceptance_criterion: AC-001
 * Verifies task operations reject invalid titles, snapshots, targets, statuses, and ID collisions.
 */
test('fails closed for invalid task operations', () => {
  const existingTasks = [
    { id: 'task-a', title: 'Send invoice', status: TASK_STATUS.OPEN },
  ];

  expect(trimTaskTitle(null)).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_TITLE,
  });
  expect(appendOpenTask([{ bad: true }], 'Call supplier')).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_TASK,
  });
  expect(appendOpenTask(existingTasks, 'Call supplier', () => 'a')).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.DUPLICATE_ID,
  });
  expect(updateTaskStatus(existingTasks, ' ', TASK_STATUS.DONE)).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_ID,
  });
  expect(updateTaskStatus(existingTasks, 'task-a', 'blocked')).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_STATUS,
  });
  expect(updateTaskStatus(existingTasks, 'task-missing', TASK_STATUS.DONE)).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_ID,
  });
  expect(updateTaskStatus([{ bad: true }], 'task-a', TASK_STATUS.DONE)).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_TASK,
  });
});
