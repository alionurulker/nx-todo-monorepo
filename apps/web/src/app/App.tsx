/**
 * @component App
 * @app web
 *
 * Root application component. Composes features from all three libraries:
 *   - @nx-todo/data-access → useTodos hook (state + API)
 *   - @nx-todo/ui          → presentational components
 *   - @nx-todo/shared-types → TypeScript types
 *
 * NX CONCEPT: The app layer is the "orchestrator". It knows WHAT to show
 * and WHEN, but delegates HOW to the libraries beneath it.
 */
import { useState } from 'react';
import type { Todo } from '@nx-todo/shared-types';
import { useTodos } from '@nx-todo/data-access';
import { Button, Input, TodoItem } from '@nx-todo/ui';
import styles from './App.module.css';

// ─── Sub-components (App-local, not reusable enough for the ui lib) ───────

function StatsBar({
  total,
  completed,
  pending,
}: {
  total: number;
  completed: number;
  pending: number;
}) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className={styles.stats}>
      <div className={styles.statItem}>
        <span className={styles.statNum}>{total}</span>
        <span className={styles.statLabel}>Total</span>
      </div>
      <div className={styles.statItem}>
        <span className={[styles.statNum, styles.statPending].join(' ')}>
          {pending}
        </span>
        <span className={styles.statLabel}>Pending</span>
      </div>
      <div className={styles.statItem}>
        <span className={[styles.statNum, styles.statDone].join(' ')}>
          {completed}
        </span>
        <span className={styles.statLabel}>Done</span>
      </div>

      <div className={styles.progressWrapper}>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${pct}%` }} />
        </div>
        <span className={styles.progressLabel}>{pct}% complete</span>
      </div>
    </div>
  );
}

// ─── TodoForm ─────────────────────────────────────────────────────────────

interface TodoFormProps {
  onSubmit: (title: string, description: string, priority: 'low' | 'medium' | 'high') => void;
  isSubmitting: boolean;
  editingTodo?: Todo | null;
  onCancelEdit?: () => void;
}

function TodoForm({ onSubmit, isSubmitting, editingTodo, onCancelEdit }: TodoFormProps) {
  const [title, setTitle] = useState(editingTodo?.title ?? '');
  const [description, setDescription] = useState(editingTodo?.description ?? '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(
    editingTodo?.priority ?? 'medium'
  );
  const [titleError, setTitleError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Title is required');
      return;
    }
    onSubmit(title.trim(), description.trim(), priority);
    if (!editingTodo) {
      setTitle('');
      setDescription('');
      setPriority('medium');
    }
    setTitleError('');
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      <h2 className={styles.formTitle}>
        {editingTodo ? '✏️ Edit Todo' : '✨ New Todo'}
      </h2>

      <Input
        label="Title"
        placeholder="What needs to be done?"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (e.target.value.trim()) setTitleError('');
        }}
        error={titleError}
        fullWidth
        autoFocus
      />

      <Input
        label="Description (optional)"
        placeholder="Add some details..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        fullWidth
      />

      <div className={styles.priorityGroup}>
        <label className={styles.fieldLabel}>Priority</label>
        <div className={styles.priorityOptions}>
          {(['low', 'medium', 'high'] as const).map((p) => (
            <button
              key={p}
              type="button"
              className={[
                styles.priorityBtn,
                styles[`priority-${p}`],
                priority === p ? styles.priorityActive : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => setPriority(p)}
            >
              {p === 'low' ? '🟢' : p === 'medium' ? '🟡' : '🔴'}{' '}
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.formActions}>
        <Button type="submit" loading={isSubmitting} fullWidth>
          {editingTodo ? 'Save Changes' : 'Add Todo'}
        </Button>
        {editingTodo && (
          <Button type="button" variant="secondary" fullWidth onClick={onCancelEdit}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

// ─── FilterBar ────────────────────────────────────────────────────────────

function FilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: string;
  onStatusChange: (v: string) => void;
  priorityFilter: string;
  onPriorityChange: (v: string) => void;
}) {
  return (
    <div className={styles.filterBar}>
      <Input
        placeholder="🔍 Search todos..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className={styles.searchInput}
      />

      <div className={styles.filterSelects}>
        <select
          className={styles.select}
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <select
          className={styles.select}
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="all">All Priorities</option>
          <option value="high">🔴 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────

export function App() {
  const {
    todos,
    isLoading,
    isSubmitting,
    error,
    filters,
    stats,
    createTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    setFilters,
  } = useTodos();

  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  const handleFormSubmit = async (
    title: string,
    description: string,
    priority: 'low' | 'medium' | 'high'
  ) => {
    if (editingTodo) {
      await updateTodo(editingTodo.id, { title, description, priority });
      setEditingTodo(null);
    } else {
      await createTodo({ title, description, priority });
    }
  };

  return (
    <div className={styles.layout}>
      {/* ── Sidebar (Form + Stats) ── */}
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>✅</span>
          <div>
            <h1 className={styles.brandTitle}>NX Todo</h1>
            <p className={styles.brandSub}>Monorepo Demo App</p>
          </div>
        </div>

        {/* NX Architecture callout */}
        <div className={styles.archNote}>
          <p className={styles.archNoteTitle}>🏗️ NX Libraries Used</p>
          <ul className={styles.archNoteList}>
            <li><code>@nx-todo/shared-types</code></li>
            <li><code>@nx-todo/ui</code></li>
            <li><code>@nx-todo/data-access</code></li>
          </ul>
        </div>

        <StatsBar {...stats} />

        <TodoForm
          onSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
          editingTodo={editingTodo}
          onCancelEdit={() => setEditingTodo(null)}
        />
      </aside>

      {/* ── Main Content ── */}
      <main className={styles.main}>
        <div className={styles.mainHeader}>
          <h2 className={styles.mainTitle}>My Todos</h2>
          <span className={styles.mainCount}>{todos.length} items</span>
        </div>

        <FilterBar
          search={filters.search ?? ''}
          onSearchChange={(v) => setFilters({ search: v })}
          statusFilter={filters.status ?? 'all'}
          onStatusChange={(v) => setFilters({ status: v as typeof filters.status })}
          priorityFilter={filters.priority ?? 'all'}
          onPriorityChange={(v) => setFilters({ priority: v as typeof filters.priority })}
        />

        {/* Error state */}
        {error && (
          <div className={styles.errorBanner} role="alert">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Loading state */}
        {isLoading && (
          <div className={styles.loading}>
            <div className={styles.loadingSpinner} />
            <p>Loading todos...</p>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && todos.length === 0 && !error && (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>📝</span>
            <p className={styles.emptyTitle}>No todos found</p>
            <p className={styles.emptySubtitle}>
              {filters.search || filters.status !== 'all' || filters.priority !== 'all'
                ? 'Try adjusting your filters'
                : 'Add your first todo using the form on the left!'}
            </p>
          </div>
        )}

        {/* Todo list — uses TodoItem from @nx-todo/ui */}
        {!isLoading && todos.length > 0 && (
          <ul className={styles.todoList}>
            {todos.map((todo) => (
              <li key={todo.id}>
                <TodoItem
                  todo={todo}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                  onEdit={(t) => setEditingTodo(t)}
                />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default App;
