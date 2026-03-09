/**
 * @component TodoItem
 * @library ui
 *
 * A single todo card. Still a "dumb" component — it receives a Todo object
 * and fires callbacks. No API calls, no state mutations here.
 *
 * NX CONCEPT: Even though this component uses the `Todo` type from
 * @nx-todo/shared-types, that import is allowed by our ESLint module
 * boundary rule: type:ui → can depend on type:shared-types.
 */
import type { Todo } from '@nx-todo/shared-types';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import styles from './TodoItem.module.css';

export interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (todo: Todo) => void;
}

const PRIORITY_LABEL: Record<Todo['priority'], string> = {
  low: '🟢 Low',
  medium: '🟡 Medium',
  high: '🔴 High',
};

const STATUS_LABEL: Record<Todo['status'], string> = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

export function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const formattedDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article
      className={[styles.card, todo.completed ? styles.completed : '']
        .filter(Boolean)
        .join(' ')}
      aria-label={`Todo: ${todo.title}`}
    >
      {/* Checkbox + Title row */}
      <div className={styles.header}>
        <button
          className={styles.checkbox}
          onClick={() => onToggle(todo.id)}
          aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
          aria-pressed={todo.completed}
        >
          {todo.completed ? (
            <svg viewBox="0 0 20 20" fill="currentColor" className={styles.checkIcon}>
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <span className={styles.emptyCircle} />
          )}
        </button>

        <h3 className={styles.title}>{todo.title}</h3>
      </div>

      {/* Description */}
      {todo.description && (
        <p className={styles.description}>{todo.description}</p>
      )}

      {/* Metadata row */}
      <div className={styles.meta}>
        <Badge variant={todo.priority}>{PRIORITY_LABEL[todo.priority]}</Badge>
        <Badge variant={todo.status}>{STATUS_LABEL[todo.status]}</Badge>
        <span className={styles.date}>{formattedDate}</span>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <Button variant="ghost" size="sm" onClick={() => onEdit(todo)}>
          ✏️ Edit
        </Button>
        <Button variant="danger" size="sm" onClick={() => onDelete(todo.id)}>
          🗑️ Delete
        </Button>
      </div>
    </article>
  );
}

export default TodoItem;
