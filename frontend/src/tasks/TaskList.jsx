import { TASK_STATUS_DONE, countTasks } from './taskModel.js';

function ChecklistIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
      <path d="M7.3 10.8 4.9 8.4 3.5 9.8l3.8 3.8 6.4-6.4-1.4-1.4-5 5Zm8.2-2.3h5v-2h-5v2Zm0 8h5v-2h-5v2ZM7.3 18.8l-2.4-2.4-1.4 1.4 3.8 3.8 6.4-6.4-1.4-1.4-5 5Z" />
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

function LockIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" focusable="false">
      <path d="M5.5 8V6.5a4.5 4.5 0 1 1 9 0V8H16a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h1.5Zm2 0h5V6.5a2.5 2.5 0 1 0-5 0V8Z" />
    </svg>
  );
}

function StatusPill({ status }) {
  const isDone = status === TASK_STATUS_DONE;

  return (
    <span className={`status-pill ${isDone ? 'status-pill-done' : 'status-pill-open'}`}>
      <span className="status-mark" aria-hidden="true">
        {isDone ? '✓' : ''}
      </span>
      {isDone ? 'Done' : 'Open'}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="empty-tasks">
      <ChecklistIcon />
      <p className="empty-title">No tasks yet</p>
      <p>Add a task above to start your list.</p>
    </div>
  );
}

function LoadError({ message }) {
  return (
    <div className="list-alert-region" aria-live="assertive">
      <p className="inline-alert list-alert" role="alert">
        <AlertIcon />
        <span>{message}</span>
      </p>
    </div>
  );
}

export default function TaskList({ status, tasks, message, onToggleTask }) {
  const isReady = status === 'ready';
  const counts = countTasks(tasks);

  return (
    <section className="task-list-section" aria-labelledby="task-list-heading">
      <div className="task-list-heading-row">
        <h2 id="task-list-heading">Task list</h2>
        {isReady && (
          <p className="task-counts" aria-label={`${counts.open} open, ${counts.done} done`}>
            {counts.open} open / {counts.done} done
          </p>
        )}
      </div>

      {status === 'unavailable' && <LoadError message={message} />}

      {isReady && tasks.length === 0 && <EmptyState />}

      {isReady && tasks.length > 0 && (
        <ul className="task-items">
          {tasks.map((task) => {
            const isDone = task.status === TASK_STATUS_DONE;
            const actionLabel = isDone ? 'Reopen' : 'Mark done';

            return (
              <li className="task-row" key={task.id}>
                <div className="task-row-copy">
                  <p className={isDone ? 'task-title task-title-done' : 'task-title'}>
                    {task.title}
                  </p>
                  <StatusPill status={task.status} />
                </div>
                <button
                  className="task-row-action"
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={`${actionLabel}: ${task.title}`}
                >
                  {actionLabel}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <aside className="storage-notice" aria-label="Storage notice">
        <LockIcon />
        <div>
          <p>Tasks stay in this browser and can be lost if you clear its data.</p>
          <p>Do not enter sensitive customer, employee or financial details.</p>
        </div>
      </aside>
    </section>
  );
}
