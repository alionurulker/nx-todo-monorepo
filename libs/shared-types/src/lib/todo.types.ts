/**
 * @library shared-types
 * @description Framework-agnostic TypeScript interfaces shared between
 *              the React frontend (apps/web) and Express backend (apps/api).
 *
 * NX CONCEPT: This is a "shared-types" library — the lowest layer in the
 * dependency graph. It has NO dependencies on other libs. All other libs
 * can safely import from here.
 */

// ─── Todo Entity ────────────────────────────────────────────────────────────

/** The priority level of a Todo item */
export type Priority = 'low' | 'medium' | 'high';

/** The status of a Todo item */
export type Status = 'pending' | 'in-progress' | 'completed';

/**
 * The canonical Todo type used across the entire monorepo.
 * Both the database model and the React state use this shape.
 */
export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  status: Status;
  createdAt: string; // ISO 8601 date string
  updatedAt: string; // ISO 8601 date string
}

// ─── API Request / Response shapes ──────────────────────────────────────────

/** Payload for POST /api/todos — creating a new todo */
export interface CreateTodoDto {
  title: string;
  description?: string;
  priority?: Priority;
}

/** Payload for PATCH /api/todos/:id — partial update */
export interface UpdateTodoDto {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: Priority;
  status?: Status;
}

/** Standard API envelope used for all responses */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

/** Paginated list response */
export interface TodoListResponse {
  todos: Todo[];
  total: number;
  page: number;
  limit: number;
}

// ─── Filter / Sort ──────────────────────────────────────────────────────────

export interface TodoFilters {
  status?: Status | 'all';
  priority?: Priority | 'all';
  search?: string;
}

export type SortField = 'createdAt' | 'updatedAt' | 'priority' | 'title';
export type SortOrder = 'asc' | 'desc';

export interface TodoSort {
  field: SortField;
  order: SortOrder;
}
