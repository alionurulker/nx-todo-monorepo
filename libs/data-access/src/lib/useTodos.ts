/**
 * @hook useTodos
 * @library data-access
 *
 * Custom React hook that manages Todo state and exposes CRUD operations.
 * This is the bridge between the API service and the React component tree.
 *
 * NX CONCEPT: Hooks live in data-access, NOT in apps or ui.
 * The app layer just calls `useTodos()` and gets back data + actions.
 * This makes the hook reusable across multiple apps in the monorepo.
 */
import { useCallback, useEffect, useReducer } from 'react';
import type {
  CreateTodoDto,
  Todo,
  TodoFilters,
  UpdateTodoDto,
} from '@nx-todo/shared-types';
import { todoApiService } from './todo.api';

// ─── State Shape ─────────────────────────────────────────────────────────────

interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  filters: TodoFilters;
}

// ─── Actions ─────────────────────────────────────────────────────────────────

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: Todo[] }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_END' }
  | { type: 'ADD_TODO'; payload: Todo }
  | { type: 'UPDATE_TODO'; payload: Todo }
  | { type: 'DELETE_TODO'; payload: string }
  | { type: 'SET_FILTERS'; payload: Partial<TodoFilters> };

// ─── Reducer ─────────────────────────────────────────────────────────────────

function todoReducer(state: TodoState, action: Action): TodoState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };

    case 'FETCH_SUCCESS':
      return { ...state, isLoading: false, todos: action.payload };

    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.payload };

    case 'SUBMIT_START':
      return { ...state, isSubmitting: true, error: null };

    case 'SUBMIT_END':
      return { ...state, isSubmitting: false };

    case 'ADD_TODO':
      return { ...state, todos: [action.payload, ...state.todos] };

    case 'UPDATE_TODO':
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };

    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.payload),
      };

    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };

    default:
      return state;
  }
}

const initialState: TodoState = {
  todos: [],
  isLoading: false,
  isSubmitting: false,
  error: null,
  filters: { status: 'all', priority: 'all', search: '' },
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useTodos() {
  const [state, dispatch] = useReducer(todoReducer, initialState);

  // Fetch all todos on mount
  const fetchTodos = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const { todos } = await todoApiService.getAll();
      dispatch({ type: 'FETCH_SUCCESS', payload: todos });
    } catch (err) {
      dispatch({
        type: 'FETCH_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to fetch todos',
      });
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  // ── CRUD actions ──

  const createTodo = useCallback(async (dto: CreateTodoDto) => {
    dispatch({ type: 'SUBMIT_START' });
    try {
      const newTodo = await todoApiService.create(dto);
      dispatch({ type: 'ADD_TODO', payload: newTodo });
    } catch (err) {
      dispatch({
        type: 'FETCH_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to create todo',
      });
    } finally {
      dispatch({ type: 'SUBMIT_END' });
    }
  }, []);

  const updateTodo = useCallback(async (id: string, dto: UpdateTodoDto) => {
    dispatch({ type: 'SUBMIT_START' });
    try {
      const updated = await todoApiService.update(id, dto);
      dispatch({ type: 'UPDATE_TODO', payload: updated });
    } catch (err) {
      dispatch({
        type: 'FETCH_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to update todo',
      });
    } finally {
      dispatch({ type: 'SUBMIT_END' });
    }
  }, []);

  const toggleTodo = useCallback(async (id: string) => {
    dispatch({ type: 'SUBMIT_START' });
    try {
      const updated = await todoApiService.toggle(id);
      dispatch({ type: 'UPDATE_TODO', payload: updated });
    } catch (err) {
      dispatch({
        type: 'FETCH_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to toggle todo',
      });
    } finally {
      dispatch({ type: 'SUBMIT_END' });
    }
  }, []);

  const deleteTodo = useCallback(async (id: string) => {
    // Optimistic update — remove immediately, revert on error
    dispatch({ type: 'DELETE_TODO', payload: id });
    try {
      await todoApiService.delete(id);
    } catch (err) {
      // Re-fetch to restore accurate state
      fetchTodos();
      dispatch({
        type: 'FETCH_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to delete todo',
      });
    }
  }, [fetchTodos]);

  const setFilters = useCallback((filters: Partial<TodoFilters>) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  // ── Derived / filtered todos ──

  const filteredTodos = state.todos.filter((todo) => {
    const { status, priority, search } = state.filters;

    if (status && status !== 'all') {
      if (status === 'completed' && !todo.completed) return false;
      if (status === 'pending' && todo.status !== 'pending') return false;
      if (status === 'in-progress' && todo.status !== 'in-progress') return false;
    }

    if (priority && priority !== 'all' && todo.priority !== priority) {
      return false;
    }

    if (search) {
      const q = search.toLowerCase();
      if (
        !todo.title.toLowerCase().includes(q) &&
        !todo.description?.toLowerCase().includes(q)
      ) {
        return false;
      }
    }

    return true;
  });

  const stats = {
    total: state.todos.length,
    completed: state.todos.filter((t) => t.completed).length,
    pending: state.todos.filter((t) => !t.completed).length,
  };

  return {
    todos: filteredTodos,
    allTodos: state.todos,
    isLoading: state.isLoading,
    isSubmitting: state.isSubmitting,
    error: state.error,
    filters: state.filters,
    stats,
    createTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    setFilters,
    refetch: fetchTodos,
  };
}
