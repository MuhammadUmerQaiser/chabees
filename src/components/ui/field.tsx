"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const controlBase =
  "w-full border bg-paper px-4 text-[0.95rem] text-ink placeholder:text-muted/60 transition-colors duration-200 " +
  "focus:border-ink focus:outline-none focus-visible:outline-none disabled:opacity-50";

interface FieldShellProps {
  label: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
  children: (ids: {
    id: string;
    describedBy?: string;
    invalid: boolean;
  }) => ReactNode;
}

/** Label + control + hint/error wiring with correct aria attributes. */
export function FieldShell({
  label,
  error,
  hint,
  optional,
  className,
  children,
}: FieldShellProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="text-[0.7rem] font-semibold tracking-[0.16em] text-ink uppercase"
      >
        {label}
        {optional && (
          <span className="ml-1 font-normal tracking-normal text-muted normal-case">
            (optional)
          </span>
        )}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type InputFieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  suffix?: ReactNode;
  containerClassName?: string;
};

export function InputField({
  label,
  error,
  hint,
  optional,
  suffix,
  containerClassName,
  className,
  ...props
}: InputFieldProps) {
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      optional={optional}
      className={containerClassName}
    >
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <input
            id={id}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              controlBase,
              "h-12",
              invalid ? "border-danger" : "border-line",
              suffix && "pr-10",
              className,
            )}
            {...props}
          />
          {suffix && (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted">
              {suffix}
            </span>
          )}
        </div>
      )}
    </FieldShell>
  );
}

type TextareaFieldProps = Omit<ComponentProps<"textarea">, "id"> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  containerClassName?: string;
};

export function TextareaField({
  label,
  error,
  hint,
  optional,
  containerClassName,
  className,
  ...props
}: TextareaFieldProps) {
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      optional={optional}
      className={containerClassName}
    >
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            controlBase,
            "min-h-24 resize-y py-3",
            invalid ? "border-danger" : "border-line",
            className,
          )}
          {...props}
        />
      )}
    </FieldShell>
  );
}

type SelectFieldProps = Omit<ComponentProps<"select">, "id"> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  containerClassName?: string;
};

export function SelectField({
  label,
  error,
  hint,
  optional,
  containerClassName,
  className,
  children,
  ...props
}: SelectFieldProps) {
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      optional={optional}
      className={containerClassName}
    >
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <select
            id={id}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              controlBase,
              "h-12 appearance-none pr-10",
              invalid ? "border-danger" : "border-line",
              className,
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
          />
        </div>
      )}
    </FieldShell>
  );
}

/** Shared input styles, for composite controls built on FieldShell. */
export const fieldControlClass = (invalid: boolean, extra?: string) =>
  cn(controlBase, "h-12", invalid ? "border-danger" : "border-line", extra);
