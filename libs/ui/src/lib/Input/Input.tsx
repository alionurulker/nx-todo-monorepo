/**
 * @component Input
 * @library ui
 *
 * Generic, accessible text input component.
 * Supports labels, helper text, error states, and all native input props.
 */
import styles from './Input.module.css';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  fullWidth?: boolean;
}

export function Input({
  label,
  helperText,
  error,
  fullWidth = false,
  id,
  className,
  ...rest
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div
      className={[styles.wrapper, fullWidth ? styles.fullWidth : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <input
        id={inputId}
        className={[styles.input, error ? styles.hasError : ''].filter(Boolean).join(' ')}
        aria-invalid={!!error}
        aria-describedby={
          error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
        }
        {...rest}
      />

      {error && (
        <p id={`${inputId}-error`} className={styles.errorText} role="alert">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p id={`${inputId}-helper`} className={styles.helperText}>
          {helperText}
        </p>
      )}
    </div>
  );
}

export default Input;
