"use client";

import { useId, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { FieldShell, fieldControlClass } from "./field";

interface CreatableSelectProps {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  /** Called when the user adds a value that isn't in `options`. */
  onCreate: (value: string) => void;
  /** Return an error message to block creating an invalid value. */
  validateNew?: (value: string) => string | undefined;
  placeholder?: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
}

/**
 * Searchable dropdown that can add a missing option on the fly
 * ("+ Add “Zardozi”"). Accessible combobox: arrow keys, Enter, Esc.
 */
export function CreatableSelect({
  label,
  value,
  options,
  onChange,
  onCreate,
  validateNew,
  placeholder = "Search or add…",
  error,
  hint,
  className,
}: CreatableSelectProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [createError, setCreateError] = useState<string>();

  const trimmed = query.trim();
  const filtered = useMemo(() => {
    const q = trimmed.toLowerCase();
    return q ? options.filter((o) => o.toLowerCase().includes(q)) : [...options];
  }, [options, trimmed]);
  const canCreate =
    trimmed.length > 0 &&
    !options.some((o) => o.toLowerCase() === trimmed.toLowerCase());

  // Items rendered in the list: existing matches, then the "add" row.
  const items = canCreate ? [...filtered, null] : filtered;

  function close() {
    setOpen(false);
    setQuery("");
    setActive(0);
  }

  function choose(index: number) {
    const item = items[index];
    if (item === undefined) return;
    if (item === null) {
      const problem = validateNew?.(trimmed);
      if (problem) {
        setCreateError(problem);
        return;
      }
      onCreate(trimmed);
      onChange(trimmed);
    } else {
      onChange(item);
    }
    setCreateError(undefined);
    close();
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) return setOpen(true);
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      if (open && items.length) {
        e.preventDefault();
        choose(active);
      }
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  }

  const optionId = (i: number) => `${listId}-opt-${i}`;

  return (
    <FieldShell
      label={label}
      error={createError ?? error}
      hint={hint}
      className={className}
    >
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <input
            id={id}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listId}
            aria-activedescendant={open && items.length ? optionId(active) : undefined}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            autoComplete="off"
            spellCheck={false}
            placeholder={value || placeholder}
            value={open ? query : value}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              setOpen(true);
              setCreateError(undefined);
            }}
            onClick={() => setOpen(true)}
            onBlur={close}
            onKeyDown={onKeyDown}
            className={fieldControlClass(invalid, "pr-10")}
          />
          <ChevronDown
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted transition-transform",
              open && "rotate-180",
            )}
          />
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            hidden={!open}
            className="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-y-auto border border-line bg-paper py-1 shadow-lg"
          >
            {items.length === 0 && (
              <li className="px-4 py-3 text-sm text-muted">
                No options yet — type to add one.
              </li>
            )}
            {items.map((item, i) => (
              <li
                key={item ?? "__create"}
                id={optionId(i)}
                role="option"
                aria-selected={item !== null && item === value}
                // Keep focus in the input so blur doesn't close first.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm",
                  i === active && "bg-bone",
                  item === null && "border-t border-line font-semibold text-gold-dark",
                )}
              >
                {item === null ? (
                  <>
                    <Plus className="size-4 shrink-0" aria-hidden />
                    Add “{trimmed}”
                  </>
                ) : (
                  <>
                    <span className="min-w-0 flex-1 truncate">{item}</span>
                    {item === value && (
                      <Check className="size-4 shrink-0 text-gold" aria-hidden />
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </FieldShell>
  );
}
