"use client";

import { useState, type FormEvent } from "react";
import { FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import { categorySchema } from "@/lib/admin/schemas";
import { slugify } from "@/lib/utils";
import { fieldErrors } from "@/lib/validation";
import { useAdminHydrated } from "@/hooks/use-admin-hydrated";
import { useAdminStore } from "@/store/admin";
import { useUIStore } from "@/store/ui";
import type { Category } from "@/types";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { InputField, TextareaField } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { AdminPageHeader, Panel, StaticModeNotice } from "./admin-ui";

type Editing = { mode: "new" } | { mode: "edit"; category: Category } | null;

export function CategoriesManager() {
  const hydrated = useAdminHydrated();
  const categories = useAdminStore((s) => s.categories);
  const products = useAdminStore((s) => s.products);
  const deleteCategory = useAdminStore((s) => s.deleteCategory);
  const toast = useUIStore((s) => s.toast);
  const [editing, setEditing] = useState<Editing>(null);

  const countFor = (id: string) =>
    products.filter((p) => p.categoryId === id).length;

  return (
    <>
      <AdminPageHeader
        title="Categories"
        description="Group products — T-shirts today, more later."
        actions={
          <Button size="sm" onClick={() => setEditing({ mode: "new" })}>
            <Plus className="size-3.5" aria-hidden /> Add category
          </Button>
        }
      />
      <StaticModeNotice />

      {!hydrated ? (
        <Skeleton className="h-64" />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree className="size-6" strokeWidth={1.5} />}
          title="No categories"
        />
      ) : (
        <Panel bodyClassName="p-0">
          <ul className="divide-y divide-line">
            {categories.map((c) => {
              const count = countFor(c.id);
              return (
                <li key={c.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{c.name}</p>
                    <p className="truncate text-xs text-muted">
                      /{c.slug} · {count} product{count === 1 ? "" : "s"}
                      {c.description && ` · ${c.description}`}
                    </p>
                  </div>
                  <IconButton
                    label={`Edit ${c.name}`}
                    onClick={() => setEditing({ mode: "edit", category: c })}
                  >
                    <Pencil className="size-4" />
                  </IconButton>
                  <IconButton
                    label={
                      count
                        ? `${c.name} has products — move them first`
                        : `Delete ${c.name}`
                    }
                    disabled={count > 0}
                    className="text-danger hover:bg-danger/5"
                    onClick={() => {
                      if (!window.confirm(`Delete “${c.name}”?`)) return;
                      if (deleteCategory(c.id)) toast("Category deleted");
                    }}
                  >
                    <Trash2 className="size-4" />
                  </IconButton>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.mode === "edit" ? "Edit category" : "New category"}
      >
        {editing && (
          <CategoryForm
            key={editing.mode === "edit" ? editing.category.id : "new"}
            category={editing.mode === "edit" ? editing.category : undefined}
            onDone={() => setEditing(null)}
          />
        )}
      </Modal>
    </>
  );
}

function CategoryForm({
  category,
  onDone,
}: {
  category?: Category;
  onDone: () => void;
}) {
  const categories = useAdminStore((s) => s.categories);
  const addCategory = useAdminStore((s) => s.addCategory);
  const updateCategory = useAdminStore((s) => s.updateCategory);
  const toast = useUIStore((s) => s.toast);
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [description, setDescription] = useState(category?.description ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = categorySchema.safeParse({ name, slug, description });
    const errs = parsed.success ? {} : fieldErrors(parsed.error);
    if (categories.some((c) => c.slug === slug && c.id !== category?.id)) {
      errs.slug = "Another category uses this URL";
    }
    if (!parsed.success || Object.keys(errs).length) return setErrors(errs);
    if (category) updateCategory(category.id, parsed.data);
    else addCategory(parsed.data);
    toast(category ? "Category updated" : "Category added", { tone: "success" });
    onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <InputField
        label="Name"
        value={name}
        maxLength={60}
        autoFocus
        onChange={(e) => {
          setName(e.target.value);
          if (!slugTouched) setSlug(slugify(e.target.value));
        }}
        error={errors.name}
      />
      <InputField
        label="URL"
        value={slug}
        maxLength={60}
        onChange={(e) => {
          setSlugTouched(true);
          setSlug(e.target.value.toLowerCase());
        }}
        error={errors.slug}
      />
      <TextareaField
        label="Description"
        optional
        value={description}
        maxLength={240}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
      />
      <Button type="submit">{category ? "Save" : "Add category"}</Button>
    </form>
  );
}
