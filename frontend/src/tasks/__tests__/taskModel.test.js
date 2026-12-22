const {
  TASK_MODEL_ERROR,
  TASK_STATUS,
  appendOpenTask,
  updateTaskStatus,
  validateTaskSnapshot,
} = require('../taskModel.js');

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies blank task input is rejected while trimmed input creates an open task.
 */
test('rejects blank input and creates trimmed tasks with initial open status', () => {
  const existingTasks = [
    { id: 'task-001', title: 'Send invoice', status: TASK_STATUS.DONE },
  ];

  expect(appendOpenTask(existingTasks, '   ', () => '002')).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.TITLE_REQUIRED,
  });

  const result = appendOpenTask(existingTasks, '  Call supplier  ', () => '002');

  expect(result).toEqual({
    ok: true,
    tasks: [
      { id: 'task-001', title: 'Send invoice', status: TASK_STATUS.DONE },
      { id: 'task-002', title: 'Call supplier', status: TASK_STATUS.OPEN },
    ],
  });
  expect(existingTasks).toEqual([
    { id: 'task-001', title: 'Send invoice', status: TASK_STATUS.DONE },
  ]);
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies equal task titles keep distinct IDs and status changes target only the requested ID.
 */
test('allows same-title tasks and completes or reopens by stable id', () => {
  const existingTasks = [
    { id: 'task-a', title: 'Pay vendor', status: TASK_STATUS.OPEN },
    { id: 'task-b', title: 'Pay vendor', status: TASK_STATUS.OPEN },
    { id: 'task-c', title: 'Review calendar', status: TASK_STATUS.DONE },
  ];

  const completed = updateTaskStatus(existingTasks, 'task-b', TASK_STATUS.DONE);
  const reopened = updateTaskStatus(completed.tasks, 'task-c', TASK_STATUS.OPEN);

  expect(validateTaskSnapshot(existingTasks)).toMatchObject({ ok: true });
  expect(completed).toEqual({
    ok: true,
    tasks: [
      { id: 'task-a', title: 'Pay vendor', status: TASK_STATUS.OPEN },
      { id: 'task-b', title: 'Pay vendor', status: TASK_STATUS.DONE },
      { id: 'task-c', title: 'Review calendar', status: TASK_STATUS.DONE },
    ],
  });
  expect(reopened).toEqual({
    ok: true,
    tasks: [
      { id: 'task-a', title: 'Pay vendor', status: TASK_STATUS.OPEN },
      { id: 'task-b', title: 'Pay vendor', status: TASK_STATUS.DONE },
      { id: 'task-c', title: 'Review calendar', status: TASK_STATUS.OPEN },
    ],
  });
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies invalid task records and invalid mutation targets fail closed.
 */
test('rejects invalid snapshots, targets and statuses without partial mutation', () => {
  const existingTasks = [
    { id: 'task-a', title: 'Send invoice', status: TASK_STATUS.OPEN },
  ];

  expect(validateTaskSnapshot([
    { id: 'task-a', title: 'Send invoice', status: TASK_STATUS.OPEN },
    { id: 'task-a', title: 'Call supplier', status: TASK_STATUS.DONE },
  ])).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.DUPLICATE_ID,
  });
  expect(validateTaskSnapshot([
    { id: 'task-a', title: '', status: TASK_STATUS.OPEN },
  ])).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_TITLE,
  });
  expect(updateTaskStatus(existingTasks, 'task-missing', TASK_STATUS.DONE)).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_ID,
  });
  expect(updateTaskStatus(existingTasks, 'task-a', 'blocked')).toEqual({
    ok: false,
    error: TASK_MODEL_ERROR.INVALID_STATUS,
  });
  expect(existingTasks).toEqual([
    { id: 'task-a', title: 'Send invoice', status: TASK_STATUS.OPEN },
  ]);
});
