/**
 * @file todo.model.ts
 * @app api
 *
 * In-memory data store for Todos. Works out of the box — no database needed.
 *
 * ─── Switching to MongoDB ──────────────────────────────────────────────────
 * When you're ready to persist data, replace this file with Mongoose:
 *
 *   import mongoose from 'mongoose';
 *   import type { Todo } from '@nx-todo/shared-types';
 *
 *   const todoSchema = new mongoose.Schema<Todo>({
 *     title:       { type: String, required: true },
 *     description: { type: String },
 *     completed:   { type: Boolean, default: false },
 *     priority:    { type: String, enum: ['low','medium','high'], default: 'medium' },
 *     status:      { type: String, enum: ['pending','in-progress','completed'], default: 'pending' },
 *   }, { timestamps: true });
 *
 *   export const TodoModel = mongoose.model<Todo>('Todo', todoSchema);
 * ──────────────────────────────────────────────────────────────────────────
 *
 * NX CONCEPT: The API imports `Todo` types directly from @nx-todo/shared-types.
 * The tsconfig.base.json path alias resolves this at compile time.
 * Frontend and backend share the EXACT same type — no duplication!
 */
import { randomUUID } from 'crypto';
import type { CreateTodoDto, Todo, UpdateTodoDto } from '@nx-todo/shared-types';

// ─── In-memory Store ──────────────────────────────────────────────────────

let todos: Todo[] = [
  {
    id: randomUUID(),
    title: 'Explore the NX workspace structure',
    description: 'Check out apps/, libs/, nx.json and tsconfig.base.json',
    completed: false,
    priority: 'high',
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: 'Understand library types in NX',
    description: 'shared-types, ui, data-access — each has a clear role',
    completed: false,
    priority: 'high',
    status: 'in-progress',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: 'Run `nx graph` to visualise dependencies',
    description: 'See how apps depend on libs in a visual dependency graph',
    completed: true,
    priority: 'medium',
    status: 'completed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: 'Try `nx affected --target=build`',
    description: 'NX only rebuilds what has changed — smart caching!',
    completed: false,
    priority: 'medium',
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: 'Add a new component to @nx-todo/ui',
    description: 'Create a component and see how the app picks it up immediately',
    completed: false,
    priority: 'low',
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ─── "Repository" functions (mirrors a real DB repository pattern) ─────────

export const todoStore = {
  findAll(): Todo[] {
    return [...todos].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  findById(id: string): Todo | undefined {
    return todos.find((t) => t.id === id);
  },

  create(dto: CreateTodoDto): Todo {
    const now = new Date().toISOString();
    const newTodo: Todo = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description,
      completed: false,
      priority: dto.priority ?? 'medium',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    todos.unshift(newTodo);
    return newTodo;
  },

  update(id: string, dto: UpdateTodoDto): Todo | undefined {
    const index = todos.findIndex((t) => t.id === id);
    if (index === -1) return undefined;

    const existing = todos[index];
    const updated: Todo = {
      ...existing,
      ...dto,
      // Sync status with completed flag
      status:
        dto.completed === true
          ? 'completed'
          : dto.completed === false && existing.status === 'completed'
          ? 'pending'
          : dto.status ?? existing.status,
      updatedAt: new Date().toISOString(),
    };

    todos[index] = updated;
    return updated;
  },

  toggle(id: string): Todo | undefined {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return undefined;

    return this.update(id, {
      completed: !todo.completed,
      status: !todo.completed ? 'completed' : 'pending',
    });
  },

  delete(id: string): boolean {
    const before = todos.length;
    todos = todos.filter((t) => t.id !== id);
    return todos.length < before;
  },

  count(): number {
    return todos.length;
  },
};
