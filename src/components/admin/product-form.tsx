"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  attributeValueSchema,
  categorySchema,
  productFormSchema,
} from "@/lib/admin/schemas";
import { fieldErrors } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { useAdminStore } from "@/store/admin";
import { useUIStore } from "@/store/ui";
import {
  SIZES,
  type AdminProduct,
  type AttributeKind,
  type ProductBadge,
  type ProductImage,
  type StandardSize,
} from "@/types";
import { Button, ButtonLink } from "@/components/ui/button";
import { InputField, TextareaField } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { badgeLabels } from "@/components/ui/badge";
import { Toggle } from "@/components/ui/toggle";
import { Panel } from "./admin-ui";
import { ImagePicker } from "./image-picker";

interface FormState {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: string;
  compareAtPrice: string;
  categoryId: string;
  colorName: string;
  colorHex: string;
  fit: string;
  fabric: string;
  embroidery: string;
  gsm: string;
  images: ProductImage[];
  stock: Record<StandardSize, string>;
  allowCustomSize: boolean;
  badges: ProductBadge[];
  status: "active" | "draft";
}

function toFormState(p: AdminProduct | undefined, categoryId: string): FormState {
  return {
    name: p?.name ?? "",
    slug: p?.slug ?? "",
    tagline: p?.tagline ?? "",
    description: p?.description ?? "",
    price: p ? String(p.price) : "",
    compareAtPrice: p?.compareAtPrice ? String(p.compareAtPrice) : "",
    categoryId: p?.categoryId ?? categoryId,
    colorName: p?.color.name ?? "",
    colorHex: p?.color.hex ?? "#EFE8DA",
    fit: p?.fit ?? "Oversized",
    fabric: p?.fabric ?? "",
    embroidery: p?.embroidery ?? "",
    gsm: p ? String(p.gsm) : "240",
    images: p?.images ?? [],
    stock: Object.fromEntries(
      SIZES.map((s) => [s, String(p?.stock[s] ?? 0)]),
    ) as Record<StandardSize, string>,
    allowCustomSize: p?.allowCustomSize ?? true,
    badges: p?.badges ?? ["new"],
    status: p?.status ?? "draft",
  };
}

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
];

const ATTRIBUTE_FIELDS: { kind: AttributeKind; label: string; hint: string }[] = [
  { kind: "embroidery", label: "Embroidery", hint: "Technique or style of the threadwork." },
  { kind: "fabric", label: "Fabric", hint: "Shown on the product page." },
  { kind: "fit", label: "Fit", hint: "e.g. Oversized, Regular, Boxy." },
];

export function ProductForm({ product }: { product?: AdminProduct }) {
  const router = useRouter();
  const toast = useUIStore((s) => s.toast);
  const categories = useAdminStore((s) => s.categories);
  const attributes = useAdminStore((s) => s.attributes);
  const products = useAdminStore((s) => s.products);
  const saveProduct = useAdminStore((s) => s.saveProduct);
  const addAttribute = useAdminStore((s) => s.addAttribute);
  const addCategory = useAdminStore((s) => s.addCategory);

  const [values, setValues] = useState(() =>
    toFormState(product, categories[0]?.id ?? ""),
  );
  // Auto-fill the slug from the name until the admin edits it.
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setValues((v) => ({
      ...v,
      [key]: value,
      ...(key === "name" && !slugTouched ? { slug: slugify(String(value)) } : {}),
    }));

  const text = (key: keyof FormState) => ({
    name: key,
    value: values[key] as string,
    onChange: (e: { target: { value: string } }) => set(key, e.target.value as never),
    error: errors[key],
  });

  /** Inline "Add new category" from the dropdown. */
  function createCategory(name: string) {
    const slug = slugify(name);
    const existing = categories.find((c) => c.slug === slug);
    if (existing) return existing.id;
    const category = addCategory({ name, slug });
    toast(`Category “${name}” added`, { tone: "success" });
    return category.id;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = productFormSchema.safeParse(values);
    const errs = parsed.success ? {} : fieldErrors(parsed.error);
    if (
      products.some(
        (p) => p.slug === values.slug.trim() && p.id !== product?.id,
      )
    ) {
      errs.slug = "Another product already uses this URL";
    }
    if (!parsed.success || Object.keys(errs).length) {
      setErrors(errs);
      toast("Please fix the highlighted fields", { tone: "error" });
      return;
    }
    const { colorName, colorHex, ...rest } = parsed.data;
    saveProduct(
      { ...rest, color: { name: colorName, hex: colorHex.toUpperCase() } },
      product?.id,
    );
    toast(product ? "Product updated" : "Product added", { tone: "success" });
    router.push("/admin/products");
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className="flex min-w-0 flex-col gap-6">
        <Panel title="Basics" bodyClassName="flex flex-col gap-5">
          <InputField label="Name" maxLength={80} {...text("name")} />
          <InputField
            label="URL"
            maxLength={80}
            {...text("slug")}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", e.target.value.toLowerCase());
            }}
            hint={`chabees.com/products/${values.slug || "…"}`}
          />
          <InputField
            label="Tagline"
            optional
            maxLength={120}
            placeholder="Ivory · Garden pavilion back embroidery"
            {...text("tagline")}
          />
          <TextareaField
            label="Description"
            maxLength={2000}
            rows={5}
            {...text("description")}
          />
        </Panel>

        <Panel title="Photos">
          <ImagePicker
            images={values.images}
            onChange={(imgs) => set("images", imgs)}
            alt={values.name}
            error={errors.images ?? errors["images.0.src"]}
          />
        </Panel>

        <Panel title="Details" bodyClassName="grid gap-5 sm:grid-cols-2">
          {ATTRIBUTE_FIELDS.map(({ kind, label, hint }) => (
            <Select
              key={kind}
              label={label}
              noun={label.toLowerCase()}
              placeholder={`Choose ${label.toLowerCase()}…`}
              value={values[kind]}
              options={attributes[kind]}
              onChange={(v) => set(kind, v)}
              onCreate={(v) => {
                addAttribute(kind, v);
                toast(`Added “${v}” to ${label.toLowerCase()} options`, {
                  tone: "success",
                });
                return v;
              }}
              validateNew={(v) => {
                const r = attributeValueSchema.safeParse(v);
                return r.success ? undefined : r.error.issues[0]?.message;
              }}
              error={errors[kind]}
              hint={hint}
            />
          ))}
          <InputField
            label="Fabric weight"
            type="number"
            inputMode="numeric"
            min={100}
            max={500}
            suffix="GSM"
            {...text("gsm")}
          />
          <InputField label="Colour name" maxLength={40} {...text("colorName")} />
          <div className="flex items-end gap-3">
            <InputField
              label="Colour swatch"
              containerClassName="flex-1"
              maxLength={7}
              {...text("colorHex")}
            />
            <input
              type="color"
              aria-label="Pick colour"
              value={/^#[0-9a-f]{6}$/i.test(values.colorHex) ? values.colorHex : "#000000"}
              onChange={(e) => set("colorHex", e.target.value.toUpperCase())}
              className="mb-px size-12 shrink-0 border border-line bg-paper p-1"
            />
          </div>
        </Panel>

        <Panel title="Stock per size" bodyClassName="flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {SIZES.map((size) => (
              <InputField
                key={size}
                label={size}
                type="number"
                inputMode="numeric"
                min={0}
                max={9999}
                value={values.stock[size]}
                onChange={(e) =>
                  set("stock", { ...values.stock, [size]: e.target.value })
                }
                error={errors[`stock.${size}`]}
                className="text-center"
              />
            ))}
          </div>
          <Toggle
            label="Offer made-to-measure (custom size)"
            checked={values.allowCustomSize}
            onChange={(v) => set("allowCustomSize", v)}
          />
        </Panel>
      </div>

      <div className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-8 lg:self-start">
        <Panel title="Publish" bodyClassName="flex flex-col gap-5">
          <Select
            label="Status"
            value={values.status}
            options={STATUS_OPTIONS}
            onChange={(v) => set("status", v as FormState["status"])}
            hint={
              values.status === "draft"
                ? "Hidden from the store."
                : "Visible in the store."
            }
          />
          <Select
            label="Category"
            noun="category"
            placeholder="Choose category…"
            value={values.categoryId}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            onChange={(v) => set("categoryId", v)}
            onCreate={createCategory}
            validateNew={(name) => {
              const r = categorySchema.safeParse({ name, slug: slugify(name) });
              return r.success ? undefined : r.error.issues[0]?.message;
            }}
            error={errors.categoryId}
          />
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[0.7rem] font-semibold tracking-[0.16em] uppercase">
              Labels
            </legend>
            {(Object.keys(badgeLabels) as ProductBadge[]).map((b) => (
              <label key={b} className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-ink"
                  checked={values.badges.includes(b)}
                  onChange={(e) =>
                    set(
                      "badges",
                      e.target.checked
                        ? [...values.badges, b]
                        : values.badges.filter((x) => x !== b),
                    )
                  }
                />
                {badgeLabels[b]}
              </label>
            ))}
          </fieldset>
        </Panel>

        <Panel title="Pricing" bodyClassName="flex flex-col gap-5">
          <InputField
            label="Price"
            type="number"
            inputMode="numeric"
            min={100}
            suffix="Rs"
            {...text("price")}
          />
          <InputField
            label="Compare-at price"
            optional
            type="number"
            inputMode="numeric"
            suffix="Rs"
            hint="Original price, shown struck-through when on sale."
            {...text("compareAtPrice")}
          />
        </Panel>

        <div className="flex gap-3">
          <Button type="submit" className="flex-1">
            {product ? "Save changes" : "Add product"}
          </Button>
          <ButtonLink href="/admin/products" variant="outline">
            Cancel
          </ButtonLink>
        </div>
      </div>
    </form>
  );
}
