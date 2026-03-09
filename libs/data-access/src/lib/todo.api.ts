/**
 * @service TodoApiService
 * @library data-access
 *
 * Handles all HTTP communication with the Express API (apps/api).
 * This is the ONLY place in the codebase that knows the API URL and
 * constructs HTTP requests.
 *
 * NX CONCEPT: Centralizing API logic in a data-access library means:
 *   - One place to update if the API changes
 *   - Apps never contain raw fetch() calls
 *   - Easy to swap to a different HTTP client (axios, etc.)
 */
import type {
  ApiResponse,
  CreateTodoDto,
  Todo,
  TodoListResponse,
  UpdateTodoDto,
} from '@nx-todo/shared-types';

// ─── Configuration ───────────────────────────────────────────────────────────

const API_BASE_URL =
  (import.meta as unknown as { env: { VITE_API_URL?: string } }).env
    ?.VITE_API_URL ?? 'http://localhost:3333/api';

// ─── HTTP Helper ─────────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${path}`;

  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(
      (errorBody as { error?: string }).error ??
        `HTTP ${response.status}: ${response.statusText}`
    );
  }

  return response.json() as Promise<ApiResponse<T>>;
}

// ─── Todo API Service ─────────────────────────────────────────────────────────

export const todoApiService = {
  /** Fetch all todos (with optional query params in future) */
  async getAll(): Promise<TodoListResponse> {
    const res = await request<TodoListResponse>('/todos');
    return res.data;
  },

  /** Fetch a single todo by ID */
  async getById(id: string): Promise<Todo> {
    const res = await request<Todo>(`/todos/${id}`);
    return res.data;
  },

  /** Create a new todo */
  async create(dto: CreateTodoDto): Promise<Todo> {
    const res = await request<Todo>('/todos', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    return res.data;
  },

  /** Partially update a todo */
  async update(id: string, dto: UpdateTodoDto): Promise<Todo> {
    const res = await request<Todo>(`/todos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    });
    return res.data;
  },

  /** Toggle completed status */
  async toggle(id: string): Promise<Todo> {
    const res = await request<Todo>(`/todos/${id}/toggle`, {
      method: 'PATCH',
    });
    return res.data;
  },

  /** Delete a todo */
  async delete(id: string): Promise<void> {
    await request<null>(`/todos/${id}`, { method: 'DELETE' });
  },
};
