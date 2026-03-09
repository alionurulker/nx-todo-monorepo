/**
 * @file todo.controller.ts
 * @app api
 *
 * Request handlers for the Todo resource.
 * Each handler is a standalone async function — easy to test in isolation.
 *
 * Uses ApiResponse<T> from @nx-todo/shared-types to ensure frontend
 * and backend agree on the response shape at compile time.
 */
import type { Request, Response } from 'express';
import type { ApiResponse, CreateTodoDto, Todo, TodoListResponse, UpdateTodoDto } from '@nx-todo/shared-types';
import { todoStore } from '../models/todo.model';

// Helper to send a typed success response
function ok<T>(res: Response, data: T, message?: string): void {
  const body: ApiResponse<T> = { success: true, data, message };
  res.json(body);
}

// Helper to send a typed error response
function fail(res: Response, status: number, error: string): void {
  const body: ApiResponse<null> = { success: false, data: null, error };
  res.status(status).json(body);
}

// ─── GET /api/todos ──────────────────────────────────────────────────────

export async function getAllTodos(req: Request, res: Response): Promise<void> {
  const todos = todoStore.findAll();
  const total = todoStore.count();

  const response: TodoListResponse = {
    todos,
    total,
    page: 1,
    limit: total,
  };

  ok<TodoListResponse>(res, response);
}

// ─── GET /api/todos/:id ───────────────────────────────────────────────────

export async function getTodoById(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const todo = todoStore.findById(id);

  if (!todo) {
    fail(res, 404, `Todo with id "${id}" not found`);
    return;
  }

  ok<Todo>(res, todo);
}

// ─── POST /api/todos ──────────────────────────────────────────────────────

export async function createTodo(req: Request, res: Response): Promise<void> {
  const dto = req.body as CreateTodoDto;

  if (!dto.title || typeof dto.title !== 'string' || !dto.title.trim()) {
    fail(res, 400, 'Title is required and must be a non-empty string');
    return;
  }

  const newTodo = todoStore.create({
    title: dto.title.trim(),
    description: dto.description?.trim(),
    priority: dto.priority,
  });

  res.status(201).json({ success: true, data: newTodo, message: 'Todo created' } satisfies ApiResponse<Todo>);
}

// ─── PATCH /api/todos/:id ─────────────────────────────────────────────────

export async function updateTodo(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const dto = req.body as UpdateTodoDto;

  const updated = todoStore.update(id, dto);

  if (!updated) {
    fail(res, 404, `Todo with id "${id}" not found`);
    return;
  }

  ok<Todo>(res, updated, 'Todo updated');
}

// ─── PATCH /api/todos/:id/toggle ─────────────────────────────────────────

export async function toggleTodo(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const toggled = todoStore.toggle(id);

  if (!toggled) {
    fail(res, 404, `Todo with id "${id}" not found`);
    return;
  }

  ok<Todo>(res, toggled, `Todo marked as ${toggled.completed ? 'completed' : 'pending'}`);
}

// ─── DELETE /api/todos/:id ────────────────────────────────────────────────

export async function deleteTodo(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const deleted = todoStore.delete(id);

  if (!deleted) {
    fail(res, 404, `Todo with id "${id}" not found`);
    return;
  }

  res.status(204).send();
}
