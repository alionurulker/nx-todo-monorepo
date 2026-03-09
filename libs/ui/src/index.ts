/**
 * Public API for @nx-todo/ui
 *
 * NX CONCEPT: Only what is exported here is visible outside this library.
 * Internal component helpers, sub-components, and utilities stay private.
 *
 * Consumers:
 *   import { Button, Input, TodoItem, Badge } from '@nx-todo/ui';
 */
export { Button } from './lib/Button/Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './lib/Button/Button';

export { Input } from './lib/Input/Input';
export type { InputProps } from './lib/Input/Input';

export { Badge } from './lib/Badge/Badge';
export type { BadgeProps, BadgeVariant } from './lib/Badge/Badge';

export { TodoItem } from './lib/TodoItem/TodoItem';
export type { TodoItemProps } from './lib/TodoItem/TodoItem';
