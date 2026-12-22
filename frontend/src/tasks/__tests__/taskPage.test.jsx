import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';

import TaskForm from '../TaskForm.jsx';
import TaskList from '../TaskList.jsx';
import { TASK_STORAGE_KEY } from '../taskStorage.js';
import useTaskList from '../useTaskList.js';

const createLocalStorageDouble = (initialValue = null) => {
  let storedValue = initialValue;
  let readFails = false;
  let writeFails = false;

  return {
    getItem: jest.fn((key) => {
      if (readFails) {
        throw new Error('storage blocked');
      }

      return key === TASK_STORAGE_KEY ? storedValue : null;
    }),
    readRaw: () => storedValue,
    setItem: jest.fn((key, value) => {
      if (writeFails) {
        throw new Error('quota');
      }

      if (key === TASK_STORAGE_KEY) {
        storedValue = value;
      }
    }),
    setReadFails: (nextValue) => {
      readFails = nextValue;
    },
    setRaw: (nextValue) => {
      storedValue = nextValue;
    },
    setWriteFails: (nextValue) => {
      writeFails = nextValue;
    },
  };
};

function TaskPageHarness() {
  const [statusMessage, setStatusMessage] = useState('');
  const taskList = useTaskList();

  const addTask = (title) => {
    setStatusMessage('');
    const result = taskList.createTask(title);

    if (result.ok) {
      setStatusMessage(result.message);
    }

    return result;
  };

  const toggleTask = (taskId) => {
    setStatusMessage('');
    const result = taskList.toggleTask(taskId);

    if (result.ok) {
      setStatusMessage(result.message);
    }

    return result;
  };

  const reloadTasks = () => {
    setStatusMessage('');
    taskList.reloadTasks();
  };

  return (
    <main>
      <TaskForm isReady={taskList.status === 'ready'} onAddTask={addTask} />
      <TaskList
        listMessage={taskList.listMessage}
        message={taskList.message}
        onReloadTasks={reloadTasks}
        onToggleTask={toggleTask}
        status={taskList.status}
        tasks={taskList.tasks}
      />
      <div aria-live="polite">{statusMessage && <p>{statusMessage}</p>}</div>
    </main>
  );
}

const setInputValue = async (input, value) => {
  const valueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value',
  ).set;

  await act(async () => {
    valueSetter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

const submitForm = async (container) => {
  await act(async () => {
    container.querySelector('form').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
  });
};

const clickButton = async (button) => {
  await act(async () => {
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
};

const findButton = (container, name) => (
  Array.from(container.querySelectorAll('button')).find((button) => (
    button.textContent.trim() === name || button.getAttribute('aria-label') === name
  ))
);

const renderTaskPage = async (storage) => {
  const container = document.createElement('div');
  const root = createRoot(container);

  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: storage,
  });

  document.body.append(container);

  await act(async () => {
    root.render(<TaskPageHarness />);
  });

  return {
    container,
    root,
    unmount: async () => {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    },
  };
};

beforeEach(() => {
  document.body.innerHTML = '';
  Element.prototype.scrollIntoView = jest.fn();
  globalThis.__markupTitleExecuted = false;
});

afterEach(() => {
  jest.restoreAllMocks();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies writable first use, form correction, insertion order, counts and safe title rendering.
 */
test('adds tasks from empty storage while preserving order, counts and escaped titles', async () => {
  const storage = createLocalStorageDouble(null);
  const { container, unmount } = await renderTaskPage(storage);
  const input = container.querySelector('#task-title');

  await submitForm(container);

  expect(container.textContent).toContain('Enter a task title.');
  expect(document.activeElement).toBe(input);

  const markupTitle = '<img src=x onerror="globalThis.__markupTitleExecuted=true">';

  await setInputValue(input, `  ${markupTitle}  `);
  await submitForm(container);
  await setInputValue(input, 'Confirm shipment');
  await submitForm(container);

  const savedTasks = JSON.parse(storage.readRaw());
  const rowTitles = Array.from(container.querySelectorAll('.task-title')).map((row) => (
    row.textContent
  ));

  expect(savedTasks).toHaveLength(2);
  expect(savedTasks.map((task) => task.title)).toEqual([markupTitle, 'Confirm shipment']);
  expect(savedTasks[0].id).not.toBe(savedTasks[1].id);
  expect(savedTasks.every((task) => task.status === 'open')).toBe(true);
  expect(rowTitles).toEqual([markupTitle, 'Confirm shipment']);
  expect(container.querySelector('img')).toBeNull();
  expect(globalThis.__markupTitleExecuted).toBe(false);
  expect(container.textContent).toContain('2 open / 0 done');

  await unmount();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies add, complete and reopen failures keep displayed rows and raw storage unchanged.
 */
test('rolls back displayed and stored state when add, done and reopen writes fail', async () => {
  const initialTasks = [
    { id: 'task-open', title: 'Send invoice', status: 'open' },
    { id: 'task-done', title: 'Archive receipts', status: 'done' },
  ];
  const storage = createLocalStorageDouble(JSON.stringify(initialTasks));
  const { container, unmount } = await renderTaskPage(storage);
  const input = container.querySelector('#task-title');
  const rawBeforeFailures = storage.readRaw();

  storage.setWriteFails(true);

  await setInputValue(input, 'Confirm shipment');
  await submitForm(container);

  expect(container.textContent).toContain(
    'Task not saved. Check that browser storage is available and try again.',
  );

  await clickButton(findButton(container, 'Mark done'));

  expect(container.textContent).toContain(
    'Change not saved. The task is still open. Check browser storage and try again.',
  );

  await clickButton(findButton(container, 'Reopen'));

  expect(container.textContent).toContain(
    'Change not saved. The task is still done. Check browser storage and try again.',
  );
  expect(storage.readRaw()).toBe(rawBeforeFailures);
  expect(Array.from(container.querySelectorAll('.task-title')).map((row) => (
    row.textContent
  ))).toEqual(['Send invoice', 'Archive receipts']);
  expect(findButton(container, 'Mark done')).not.toBeUndefined();
  expect(findButton(container, 'Reopen')).not.toBeUndefined();

  await unmount();
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * run_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-004
 * acceptance_criterion: AC-007
 * Verifies invalid/unreadable stored data locks writes until storage is readable and reloaded.
 */
test('locks writes after read failure and recovers after valid storage reload', async () => {
  const storage = createLocalStorageDouble('{');
  const { container, unmount } = await renderTaskPage(storage);

  expect(container.textContent).toContain('Saved tasks could not be loaded.');
  expect(container.querySelector('#task-title').disabled).toBe(true);
  expect(storage.setItem).not.toHaveBeenCalled();

  storage.setRaw(JSON.stringify([
    { id: 'task-a', title: 'Review calendar', status: 'open' },
  ]));
  await clickButton(findButton(container, 'Reload saved tasks'));

  expect(container.textContent).toContain('Review calendar');
  expect(container.querySelector('#task-title').disabled).toBe(false);

  await setInputValue(container.querySelector('#task-title'), 'Confirm shipment');
  await submitForm(container);

  expect(JSON.parse(storage.readRaw())).toEqual([
    { id: 'task-a', title: 'Review calendar', status: 'open' },
    expect.objectContaining({ title: 'Confirm shipment', status: 'open' }),
  ]);

  await unmount();
});
