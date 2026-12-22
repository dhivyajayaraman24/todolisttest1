const {
  TASK_LOAD_STATUS,
  TASK_WRITE_STATUS,
} = require('./taskStorage.js');
const {
  TASK_LIST_MESSAGE,
  TASK_LIST_STATUS,
  createSavedTaskListController,
} = require('./useTaskList.js');

const clone = (value) => JSON.parse(JSON.stringify(value));

const countTasks = (tasks) => tasks.reduce((counts, task) => ({
  ...counts,
  [task.status]: counts[task.status] + 1,
  total: counts.total + 1,
}), {
  done: 0,
  open: 0,
  total: 0,
});

const createMemoryStorage = (initialTasks = []) => {
  let savedTasks = clone(initialTasks);

  return {
    load: jest.fn(() => ({
      status: TASK_LOAD_STATUS.READY,
      tasks: clone(savedTasks),
    })),
    readSavedTasks: () => clone(savedTasks),
    save: jest.fn((candidateTasks) => {
      savedTasks = clone(candidateTasks);

      return {
        status: TASK_WRITE_STATUS.SUCCESS,
      };
    }),
  };
};

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-003
 * acceptance_criterion: AC-005
 * Verifies add, complete and reopen publish rows and counts only after a successful saved snapshot.
 */
test('publishes add, complete and reopen changes from successfully saved snapshots', () => {
  const storage = createMemoryStorage([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
  ]);
  const published = [];
  const controller = createSavedTaskListController({
    createToken: () => 'b',
    publish: (snapshot) => published.push(snapshot),
    storage,
  });

  expect(controller.load()).toMatchObject({ ok: true });
  expect(controller.addTask('  Call supplier  ')).toMatchObject({ ok: true });
  expect(controller.toggleTask('task-a')).toMatchObject({ ok: true });
  expect(controller.toggleTask('task-a')).toMatchObject({ ok: true });

  const latestSnapshot = published[published.length - 1];

  expect(storage.save).toHaveBeenCalledTimes(3);
  expect(latestSnapshot.tasks).toEqual([
    { id: 'task-a', title: 'Send invoice', status: 'open' },
    { id: 'task-b', title: 'Call supplier', status: 'open' },
  ]);
  expect(countTasks(latestSnapshot.tasks)).toEqual({
    done: 0,
    open: 2,
    total: 2,
  });

  const refreshed = [];
  const refreshedController = createSavedTaskListController({
    publish: (snapshot) => refreshed.push(snapshot),
    storage,
  });

  expect(refreshedController.load()).toMatchObject({ ok: true });
  expect(refreshed[0].tasks).toEqual(latestSnapshot.tasks);
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-003
 * acceptance_criterion: AC-006
 * Verifies blank submissions skip writes, failed writes retain the prior list,
 * and failed reads block changes until a successful reload.
 */
test('blocks invalid or unavailable mutations without changing the committed list', () => {
  const initialTasks = [
    { id: 'task-a', title: 'Send invoice', status: 'open' },
  ];
  const storage = createMemoryStorage(initialTasks);
  const published = [];
  const controller = createSavedTaskListController({
    createToken: () => 'b',
    publish: (snapshot) => published.push(snapshot),
    storage,
  });

  controller.load();

  expect(controller.addTask('   ')).toEqual({
    ok: false,
    message: TASK_LIST_MESSAGE.TITLE_REQUIRED,
  });
  expect(storage.save).not.toHaveBeenCalled();

  storage.save.mockImplementation(() => ({
    status: TASK_WRITE_STATUS.FAILURE,
    reason: 'write-failed',
  }));

  expect(controller.addTask('Call supplier')).toEqual({
    ok: false,
    message: TASK_LIST_MESSAGE.ADD_SAVE_FAILED,
  });
  expect(controller.toggleTask('task-a')).toEqual({
    ok: false,
    message: TASK_LIST_MESSAGE.CHANGE_STILL_OPEN,
  });
  expect(controller.getSnapshot().tasks).toEqual(initialTasks);
  expect(storage.readSavedTasks()).toEqual(initialTasks);

  let canLoad = false;
  const reloadableStorage = {
    load: jest.fn(() => {
      if (!canLoad) {
        return {
          status: TASK_LOAD_STATUS.UNAVAILABLE,
          reason: 'storage-unavailable',
        };
      }

      return {
        status: TASK_LOAD_STATUS.READY,
        tasks: clone(initialTasks),
      };
    }),
    save: jest.fn(() => ({
      status: TASK_WRITE_STATUS.SUCCESS,
    })),
  };
  const reloadableController = createSavedTaskListController({
    createToken: () => 'b',
    storage: reloadableStorage,
  });

  expect(reloadableController.load()).toEqual({
    ok: false,
    message: TASK_LIST_MESSAGE.LOAD_FAILED,
  });
  expect(reloadableController.addTask('Call supplier')).toEqual({
    ok: false,
    message: TASK_LIST_MESSAGE.UNAVAILABLE,
  });
  expect(reloadableController.toggleTask('task-a')).toEqual({
    ok: false,
    message: TASK_LIST_MESSAGE.UNAVAILABLE,
  });
  expect(reloadableStorage.save).not.toHaveBeenCalled();
  expect(reloadableController.getSnapshot().status).toBe(TASK_LIST_STATUS.UNAVAILABLE);

  canLoad = true;

  expect(reloadableController.load()).toMatchObject({ ok: true });
  expect(reloadableController.addTask('Call supplier')).toMatchObject({ ok: true });
  expect(reloadableStorage.save).toHaveBeenCalledTimes(1);
});
