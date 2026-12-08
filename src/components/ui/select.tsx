"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Check, ChevronDown, Plus, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FieldShell, fieldControlClass } from "./field";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  value: string;
  /** Plain strings are used as both value and label. */
  options: readonly (string | SelectOption)[];
  onChange: (value: string) => void;
  placeholder?: string;
  /** Show a search box at the top of the list (default: when > 6 options or creatable). */
  searchable?: boolean;
  /**
   * Makes the list creatable: an "Add new" row is always shown at the
   * bottom. Return the new option's value (or undefined to keep it closed).
   */
  onCreate?: (label: string) => string | undefined;
  /** Return an error message to block an invalid new value. */
  validateNew?: (label: string) => string | undefined;
  /** Noun for the add row, e.g. "category" → "Add new category". */
  noun?: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
}

const normalize = (o: string | SelectOption): SelectOption =>
  typeof o === "string" ? { value: o, label: o } : o;

/**
 * The one dropdown for forms: same look everywhere, keyboard friendly
 * (arrows / Enter / Esc / type to search), optional search and optional
 * inline "Add new …" so missing values can be created without leaving
 * the form.
 */
export function Select({
  label,
  value,
  options,
  onChange,
  placeholder = "Select…",
  searchable,
  onCreate,
  validateNew,
  noun = "option",
  error,
  hint,
  className,
}: SelectProps) {
  const baseId = useId();
  const listId = `${baseId}-list`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const addRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [addError, setAddError] = useState<string>();

  const all = useMemo(() => options.map(normalize), [options]);
  const showSearch = searchable ?? (Boolean(onCreate) || all.length > 6);
  const selected = all.find((o) => o.value === value);

  const q = query.trim().toLowerCase();
  const filtered = q ? all.filter((o) => o.label.toLowerCase().includes(q)) : all;
  const exact = all.some((o) => o.label.toLowerCase() === q);

  // Focus the right element when the popup opens / switches mode.
  useEffect(() => {
    if (!open) return;
    if (adding) addRef.current?.focus();
    else if (showSearch) searchRef.current?.focus();
    else listRef.current?.focus();
  }, [open, adding, showSearch]);

  // Keep the highlighted option visible.
  useEffect(() => {
    if (open) {
      document
        .getElementById(`${baseId}-opt-${active}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [active, open, baseId]);

  function openList() {
    const i = all.findIndex((o) => o.value === value);
    setActive(Math.max(0, i));
    setOpen(true);
  }

  function close(refocus = true) {
    setOpen(false);
    setQuery("");
    setAdding(false);
    setDraft("");
    setAddError(undefined);
    if (refocus) triggerRef.current?.focus();
  }

  function choose(option: SelectOption | undefined) {
    if (!option) return;
    onChange(option.value);
    close();
  }

  function create(raw: string) {
    const name = raw.trim();
    const problem = !name ? `Enter a ${noun} name` : validateNew?.(name);
    if (problem) {
      setAddError(problem);
      return;
    }
    const existing = all.find((o) => o.label.toLowerCase() === name.toLowerCase());
    if (existing) return choose(existing);
    const newValue = onCreate?.(name);
    if (newValue !== undefined) onChange(newValue);
    close();
  }

  function startAdding() {
    setDraft(query.trim());
    setAddError(undefined);
    setAdding(true);
  }

  function onListKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(filtered.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered.length) choose(filtered[active]);
      else if (onCreate && q) create(query);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close(false);
    }
  }

  // Close when focus leaves the whole control (click outside / tab away).
  function onBlur(e: FocusEvent<HTMLDivElement>) {
    if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) {
      close(false);
    }
  }

  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {({ id, describedBy, invalid }) => (
        <div className="relative" onBlur={onBlur}>
          <button
            ref={triggerRef}
            id={id}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-describedby={describedBy}
            onClick={() => (open ? close() : openList())}
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
                e.preventDefault();
                openList();
              }
            }}
            className={fieldControlClass(
              invalid,
              cn(
                "flex items-center justify-between gap-3 text-left",
                open && "border-ink",
              ),
            )}
          >
            <span className={cn("min-w-0 truncate", !selected && "text-muted/60")}>
              {selected?.label ?? placeholder}
            </span>
            <ChevronDown
              aria-hidden
              className={cn(
                "size-4 shrink-0 text-muted transition-transform duration-200",
                open && "rotate-180",
              )}
            />
          </button>

          {open && (
            <div
              // Clicking inside shouldn't blur the focused input/list.
              onMouseDown={(e) => {
                if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
              }}
              className="absolute inset-x-0 top-full z-30 mt-1 animate-fade-in border border-line bg-paper shadow-[0_18px_40px_-20px] shadow-ink/30"
            >
              {showSearch && !adding && (
                <div className="relative border-b border-line">
                  <Search
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
                  />
                  <input
                    ref={searchRef}
                    role="combobox"
                    aria-label={`Search ${label.toLowerCase()}`}
                    aria-autocomplete="list"
                    aria-expanded
                    aria-controls={listId}
                    aria-activedescendant={
                      filtered.length ? `${baseId}-opt-${active}` : undefined
                    }
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActive(0);
                    }}
                    onKeyDown={onListKeyDown}
                    placeholder="Search…"
                    autoComplete="off"
                    spellCheck={false}
                    className="h-11 w-full bg-transparent pr-3 pl-10 text-sm focus:outline-none"
                  />
                </div>
              )}

              {!adding && (
                <ul
                  ref={listRef}
                  id={listId}
                  role="listbox"
                  aria-label={label}
                  tabIndex={showSearch ? undefined : -1}
                  aria-activedescendant={
                    !showSearch && filtered.length
                      ? `${baseId}-opt-${active}`
                      : undefined
                  }
                  onKeyDown={showSearch ? undefined : onListKeyDown}
                  className="max-h-60 overflow-y-auto py-1 focus:outline-none"
                >
                  {filtered.length === 0 && (
                    <li className="px-4 py-3 text-sm text-muted">
                      {q ? `No match for “${query.trim()}”` : "No options yet"}
                    </li>
                  )}
                  {filtered.map((o, i) => {
                    const isSelected = o.value === value;
                    return (
                      <li
                        key={o.value}
                        id={`${baseId}-opt-${i}`}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => choose(o)}
                        onMouseEnter={() => setActive(i)}
                        className={cn(
                          "flex items-center gap-3 px-4 py-2.5 text-sm transition-colors",
                          i === active && "bg-bone",
                          isSelected && "font-semibold",
                        )}
                      >
                        <span className="min-w-0 flex-1 truncate">{o.label}</span>
                        {isSelected && (
                          <Check className="size-4 shrink-0 text-gold" aria-hidden />
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {onCreate &&
                (adding ? (
                  <AddForm
                    inputRef={addRef}
                    noun={noun}
                    value={draft}
                    error={addError}
                    onChange={(v) => {
                      setDraft(v);
                      setAddError(undefined);
                    }}
                    onSubmit={() => create(draft)}
                    onCancel={() => {
                      setAdding(false);
                      setAddError(undefined);
                    }}
                    onEscape={() => close()}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => (q && !exact ? create(query) : startAdding())}
                    className="flex w-full items-center gap-2 border-t border-line px-4 py-3 text-left text-sm font-semibold text-gold-dark transition-colors hover:bg-bone"
                  >
                    <Plus className="size-4 shrink-0" aria-hidden />
                    {q && !exact ? `Add “${query.trim()}”` : `Add new ${noun}`}
                  </button>
                ))}
            </div>
          )}
        </div>
      )}
    </FieldShell>
  );
}

function AddForm({
  inputRef,
  noun,
  value,
  error,
  onChange,
  onSubmit,
  onCancel,
  onEscape,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  noun: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  onEscape: () => void;
}) {
  // Not a <form>: this sits inside the product <form> (forms can't nest).
  const submit = (e: FormEvent | KeyboardEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <div className="flex flex-col gap-2 p-3">
      <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted uppercase">
        New {noun}
      </p>
      <input
        ref={inputRef}
        value={value}
        maxLength={60}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit(e);
          if (e.key === "Escape") {
            e.preventDefault();
            onEscape();
          }
        }}
        placeholder={`Name of the ${noun}`}
        aria-label={`New ${noun} name`}
        aria-invalid={error ? true : undefined}
        className={cn(
          "h-11 w-full border bg-paper px-3 text-sm focus:border-ink focus:outline-none",
          error ? "border-danger" : "border-line",
        )}
      />
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex h-9 items-center gap-1.5 px-3 text-[0.65rem] font-semibold tracking-[0.16em] text-muted uppercase transition-colors hover:bg-bone hover:text-ink"
        >
          <X className="size-3.5" aria-hidden /> Cancel
        </button>
        <button
          type="button"
          onClick={submit}
          className="flex h-9 items-center gap-1.5 bg-ink px-4 text-[0.65rem] font-semibold tracking-[0.16em] text-paper uppercase transition-colors hover:bg-ink-soft"
        >
          <Plus className="size-3.5" aria-hidden /> Add {noun}
        </button>
      </div>
    </div>
  );
}
