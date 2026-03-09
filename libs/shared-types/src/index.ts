/**
 * Public API for @nx-todo/shared-types
 *
 * NX CONCEPT: Every library exposes a single "barrel" entry point (index.ts).
 * Only what is exported here is accessible to consumers. This enforces
 * encapsulation — internal implementation details stay private.
 *
 * Consumers import like:
 *   import type { Todo, CreateTodoDto } from '@nx-todo/shared-types';
 *
 * The path alias '@nx-todo/shared-types' is defined in tsconfig.base.json
 * at the workspace root and resolves to this file.
 */
export * from './lib/todo.types';
