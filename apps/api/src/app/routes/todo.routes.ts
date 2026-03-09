/**
 * @file todo.routes.ts
 * @app api
 *
 * Express router for /api/todos.
 * Keeps route definitions separate from business logic (controllers).
 */
import { Router } from 'express';
import {
  createTodo,
  deleteTodo,
  getAllTodos,
  getTodoById,
  toggleTodo,
  updateTodo,
} from '../controllers/todo.controller';

export const todoRouter = Router();

// ─── CRUD routes ─────────────────────────────────────────────────────────

todoRouter.get('/', getAllTodos);            // GET    /api/todos
todoRouter.get('/:id', getTodoById);         // GET    /api/todos/:id
todoRouter.post('/', createTodo);            // POST   /api/todos
todoRouter.patch('/:id/toggle', toggleTodo); // PATCH  /api/todos/:id/toggle  ← moved UP
todoRouter.patch('/:id', updateTodo);        // PATCH  /api/todos/:id
todoRouter.delete('/:id', deleteTodo);       // DELETE /api/todos/:id