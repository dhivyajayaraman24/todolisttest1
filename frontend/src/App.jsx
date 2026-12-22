import { useRef, useState } from 'react';

import TaskForm from './tasks/TaskForm.jsx';
import TaskList from './tasks/TaskList.jsx';
import useTaskList from './tasks/useTaskList.js';
import './tasks/taskPage.css';

function ChecklistMark() {
  return (
    <svg className="brand-icon" aria-hidden="true" viewBox="0 0 24 24" focusable="false">
      <path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5Zm2.2 7.7-1.4 1.4 3.2 3.2 7.2-7.2-1.4-1.4L9 14l-1.8-1.8Z" />
    </svg>
  );
}

function ThemeIcon({ isDarkTheme }) {
  if (isDarkTheme) {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" focusable="false">
        <path d="M10 3a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1Zm0 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-5h-1a1 1 0 1 0 0 2h1a1 1 0 1 0 0-2ZM5 10a1 1 0 0 0-1-1H3a1 1 0 1 0 0 2h1a1 1 0 0 0 1-1Zm9.95-4.95a1 1 0 0 1 1.42 1.42l-.72.7a1 1 0 0 1-1.4-1.42l.7-.7ZM5.75 14.25l-.7.7a1 1 0 1 0 1.42 1.42l.7-.72a1 1 0 0 0-1.42-1.4ZM10 14a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1Zm4.25.25a1 1 0 0 1 1.4 0l.72.7a1 1 0 1 1-1.42 1.42l-.7-.72a1 1 0 0 1 0-1.4ZM5.05 5.05a1 1 0 0 1 1.42 0l.7.7a1 1 0 1 1-1.42 1.42l-.7-.7a1 1 0 0 1 0-1.42Z" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" focusable="false">
      <path d="M14.6 13.5A7.5 7.5 0 0 1 7.5 3.4a7.5 7.5 0 1 0 9.1 9.1c-.62.5-1.3.84-2 1Z" />
    </svg>
  );
}

export default function App() {
  const [theme, setTheme] = useState('light');
  const [statusMessage, setStatusMessage] = useState('');
  const mainRef = useRef(null);
  const taskList = useTaskList();
  const isDarkTheme = theme === 'dark';

  const focusMain = (event) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'));
  };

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
    <div className="task-page" data-theme={theme}>
      <a className="skip-link" href="#your-tasks" onClick={focusMain}>
        Skip to your tasks
      </a>

      <header className="top-bar">
        <div className="top-bar-shell">
          <div className="brand-mark" aria-label="Simple To-Do List">
            <ChecklistMark />
            <span>Simple To-Do List</span>
          </div>
          <button
            className="theme-button"
            type="button"
            onClick={toggleTheme}
            aria-label={isDarkTheme ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={isDarkTheme}
          >
            <ThemeIcon isDarkTheme={isDarkTheme} />
          </button>
        </div>
      </header>

      <main id="your-tasks" className="task-main" tabIndex="-1" ref={mainRef}>
        <section className="page-intro" aria-labelledby="page-title">
          <p className="eyebrow">Personal to-do list</p>
          <h1 id="page-title">Your work tasks</h1>
          <p className="intro-text">
            Capture tasks as they come up and see what still needs attention.
          </p>
        </section>

        <TaskForm isReady={taskList.status === 'ready'} onAddTask={addTask} />
        <TaskList
          status={taskList.status}
          tasks={taskList.tasks}
          message={taskList.message}
          listMessage={taskList.listMessage}
          onReloadTasks={reloadTasks}
          onToggleTask={toggleTask}
        />

        <div className="status-region" aria-live="polite" aria-atomic="true">
          {statusMessage && <p className="success-message">{statusMessage}</p>}
        </div>
      </main>
    </div>
  );
}
