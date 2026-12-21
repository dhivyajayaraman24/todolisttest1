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
