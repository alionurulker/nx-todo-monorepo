import styles from './Badge.module.css';
import type { Priority, Status } from '@nx-todo/shared-types';

export type BadgeVariant = Priority | Status | 'default';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

export function Badge({ variant = 'default', children }: BadgeProps) {
  return (
    <span className={[styles.badge, styles[variant]].join(' ')}>
      {children}
    </span>
  );
}

export default Badge;
