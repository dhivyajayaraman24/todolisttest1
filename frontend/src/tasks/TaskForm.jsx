import { useState } from 'react';

function PlusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" focusable="false">
      <path d="M10 3.5a1 1 0 0 1 1 1V9h4.5a1 1 0 1 1 0 2H11v4.5a1 1 0 1 1-2 0V11H4.5a1 1 0 1 1 0-2H9V4.5a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" focusable="false">
      <path d="M10 2.75 18 16H2L10 2.75Zm0 4.75a.9.9 0 0 0-.9.9v3.5a.9.9 0 1 0 1.8 0V8.4a.9.9 0 0 0-.9-.9Zm0 7.75a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
    </svg>
  );
}

export default function TaskForm({ isReady, onAddTask }) {
  const [title, setTitle] = useState('');
  const [formMessage, setFormMessage] = useState('');

  const submitTask = (event) => {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (trimmedTitle === '') {
      setFormMessage('Enter a task title before adding it.');
      return;
    }

    const result = onAddTask(trimmedTitle);

    if (result.ok) {
      setTitle('');
      setFormMessage('');
      return;
    }

    setFormMessage(result.message);
  };

  return (
    <section className="task-composer" aria-labelledby="task-composer-heading">
      <h2 id="task-composer-heading" className="visually-hidden">
        Add a task
      </h2>
      <form className="task-form" onSubmit={submitTask} noValidate>
        <div className="task-field">
          <label htmlFor="task-title">Task title</label>
          <input
            id="task-title"
            name="task-title"
            type="text"
            placeholder="e.g., Send invoice"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={!isReady}
            autoComplete="off"
          />
        </div>
        <button className="add-task-button" type="submit" disabled={!isReady}>
          <PlusIcon />
          <span>Add task</span>
        </button>
      </form>
      <div className="form-alert-region" aria-live="assertive">
        {formMessage && (
          <p className="inline-alert" role="alert">
            <AlertIcon />
            <span>{formMessage}</span>
          </p>
        )}
      </div>
    </section>
  );
}
