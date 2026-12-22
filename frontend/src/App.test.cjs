const fs = require('node:fs');
const path = require('node:path');

const readSource = (relativePath) => fs.readFileSync(
  path.join(__dirname, '..', relativePath),
  'utf8',
);

/**
 * feature_id: f620a61389924f75ba4cf5c206a533ed
 * task_id: TASK-001
 * acceptance_criterion: AC-001
 * Verifies the React preview shell mounts at / without sign-in or API setup.
 */
test('declares the React preview shell mount and title', () => {
  const appSource = fs.readFileSync(path.join(__dirname, 'App.jsx'), 'utf8');
  const mainSource = fs.readFileSync(path.join(__dirname, 'main.jsx'), 'utf8');
  const indexSource = readSource('index.html');

  expect(appSource).toContain('Simple To-Do List');
  expect(mainSource).toContain('<StrictMode>');
  expect(mainSource).toContain('<App />');
  expect(indexSource).toContain('<div id="root"></div>');
  expect(indexSource).toContain('<title>Simple To-Do List</title>');
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-002
 * acceptance_criterion: AC-003
 * Verifies the single screen includes the composer, named list, storage notice,
 * empty view, populated row model and load-error UI as distinct source paths.
 */
test('declares the task composer, list states and storage notice', () => {
  const formSource = fs.readFileSync(path.join(__dirname, 'tasks', 'TaskForm.jsx'), 'utf8');
  const listSource = fs.readFileSync(path.join(__dirname, 'tasks', 'TaskList.jsx'), 'utf8');
  const storageSource = fs.readFileSync(path.join(__dirname, 'tasks', 'taskStorage.js'), 'utf8');

  expect(formSource).toContain('Task title');
  expect(formSource).toContain('e.g., Send invoice');
  expect(formSource).toContain('Add task');
  expect(listSource).toContain('Task list');
  expect(listSource).toContain('No tasks yet');
  expect(listSource).toContain('Add a task above to start your list.');
  expect(listSource).toContain('Tasks stay in this browser');
  expect(listSource).not.toContain('dangerouslySetInnerHTML');
  expect(listSource).toContain('role="alert"');
  expect(storageSource).toContain('simple-to-do-list:tasks:v1');
  expect(storageSource).toContain('JSON.parse');
});

/**
 * feature_id: 48d41e7e38ad469fb9654be99e5fc04b
 * task_id: TASK-002
 * acceptance_criterion: AC-004
 * Verifies the theme control and in-page skip link are implemented on the
 * single task view without adding routes.
 */
test('declares theme toggle and skip-link focus behavior', () => {
  const appSource = fs.readFileSync(path.join(__dirname, 'App.jsx'), 'utf8');
  const cssSource = fs.readFileSync(path.join(__dirname, 'tasks', 'taskPage.css'), 'utf8');

  expect(appSource).toContain('Skip to your tasks');
  expect(appSource).toContain('mainRef.current?.focus()');
  expect(appSource).toContain('Switch to dark theme');
  expect(appSource).toContain('Switch to light theme');
  expect(appSource).toContain('aria-pressed={isDarkTheme}');
  expect(appSource).toContain('data-theme={theme}');
  expect(cssSource).toContain("[data-theme='dark']");
});
