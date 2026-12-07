"use client";

import { useId, useState } from "react";
import { measurementGuide, sizeChart } from "@/data/size-chart";
import { inchesToCm, recommendSize, type FitPreference } from "@/lib/sizing";
import type { StandardSize } from "@/types";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { TeeDiagram } from "./tee-diagram";

type Tab = "chart" | "measure" | "finder";
type Unit = "in" | "cm";

const TABS: { id: Tab; label: string }[] = [
  { id: "chart", label: "Size chart" },
  { id: "measure", label: "How to measure" },
  { id: "finder", label: "Find my size" },
];

/**
 * Full size guide: chart (in/cm), measuring guide and size finder.
 * Used in the product-page modal and on /size-guide.
 */
export function SizeGuide({
  onSelectSize,
  initialTab = "chart",
}: {
  /** If provided, the finder offers "Select this size". */
  onSelectSize?: (size: StandardSize) => void;
  initialTab?: Tab;
}) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const baseId = useId();

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div
        role="tablist"
        aria-label="Size guide"
        className="flex border-b border-line"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`${baseId}-tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`${baseId}-panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={cn(
              "relative -mb-px flex-1 border-b-2 px-2 py-3 text-[0.65rem] font-bold tracking-[0.18em] uppercase transition-colors sm:flex-none sm:px-5",
              tab === t.id
                ? "border-ink text-ink"
                : "border-transparent text-muted hover:text-ink",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel-${tab}`}
        aria-labelledby={`${baseId}-tab-${tab}`}
      >
        {tab === "chart" && <SizeChartTable />}
        {tab === "measure" && <MeasureGuide />}
        {tab === "finder" && <SizeFinder onSelectSize={onSelectSize} />}
      </div>
    </div>
  );
}

export function SizeChartTable() {
  const [unit, setUnit] = useState<Unit>("in");
  const fmt = (v: number) => (unit === "in" ? v : inchesToCm(v));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Garment measurements. Our tees are cut oversized.
        </p>
        <div
          className="flex border border-line p-0.5"
          role="group"
          aria-label="Units"
        >
          {(["in", "cm"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={unit === u}
              onClick={() => setUnit(u)}
              className={cn(
                "px-3 py-1 text-xs font-semibold uppercase transition-colors",
                unit === u ? "bg-ink text-paper" : "text-muted hover:text-ink",
              )}
            >
              {u}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm tabular-nums">
          <caption className="sr-only">
            Size chart in {unit === "in" ? "inches" : "centimetres"}
          </caption>
          <thead>
            <tr className="border-b border-ink text-left">
              <th
                scope="col"
                className="py-3 pr-4 text-[0.65rem] font-bold tracking-[0.18em] uppercase"
              >
                Size
              </th>
              {measurementGuide.map((m) => (
                <th
                  key={m.key}
                  scope="col"
                  className="py-3 pr-4 text-[0.65rem] font-bold tracking-[0.18em] uppercase"
                >
                  {m.label} <span className="text-gold">({m.letter})</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sizeChart.map((row) => (
              <tr
                key={row.size}
                className="border-b border-line transition-colors hover:bg-bone"
              >
                <th scope="row" className="py-3 pr-4 text-left font-bold">
                  {row.size}
                </th>
                <td className="py-3 pr-4">{fmt(row.chest)}</td>
                <td className="py-3 pr-4">{fmt(row.length)}</td>
                <td className="py-3 pr-4">{fmt(row.shoulder)}</td>
                <td className="py-3 pr-4">{fmt(row.sleeve)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">
        Measurements may vary by ±0.5″ as each piece is finished by hand.
      </p>
    </div>
  );
}

function MeasureGuide() {
  return (
    <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:items-center">
      <TeeDiagram className="mx-auto w-full max-w-[280px]" />
      <ol className="flex flex-col gap-5">
        {measurementGuide.map((m) => (
          <li key={m.key} className="flex gap-4">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-paper">
              {m.letter}
            </span>
            <div>
              <p className="text-sm font-semibold">{m.label}</p>
              <p className="text-sm leading-relaxed text-muted">{m.help}</p>
            </div>
          </li>
        ))}
        <li className="border-l-2 border-gold bg-bone px-4 py-3 text-sm leading-relaxed">
          <strong>Tip:</strong> lay your best-fitting tee flat and measure it —
          then compare with our chart, or enter those numbers as a custom size.
        </li>
      </ol>
    </div>
  );
}

const FITS: { id: FitPreference; label: string; help: string }[] = [
  { id: "closer", label: "Closer", help: "Less boxy" },
  { id: "as-designed", label: "As designed", help: "Relaxed / oversized" },
  { id: "extra-oversized", label: "Extra roomy", help: "Very oversized" },
];

function SizeFinder({
  onSelectSize,
}: {
  onSelectSize?: (size: StandardSize) => void;
}) {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [fit, setFit] = useState<FitPreference>("as-designed");
  const [result, setResult] = useState<StandardSize | null>(null);
  const [error, setError] = useState<string | null>(null);
  const radioName = useId();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const h = Number(height);
    const w = Number(weight);
    if (!(h >= 140 && h <= 210) || !(w >= 35 && w <= 160)) {
      setError(
        "Please enter a height between 140–210 cm and weight between 35–160 kg.",
      );
      setResult(null);
      return;
    }
    setError(null);
    setResult(recommendSize(h, w, fit));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <p className="text-sm text-muted">
        Tell us a little about yourself and we&apos;ll suggest a size.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <InputField
          label="Height"
          type="number"
          inputMode="numeric"
          min={140}
          max={210}
          value={height}
          onChange={(e) => setHeight(e.target.value)}
          suffix="cm"
          placeholder="175"
        />
        <InputField
          label="Weight"
          type="number"
          inputMode="numeric"
          min={35}
          max={160}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          suffix="kg"
          placeholder="70"
        />
      </div>
      <fieldset>
        <legend className="mb-2 text-[0.7rem] font-semibold tracking-[0.16em] uppercase">
          Preferred fit
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {FITS.map((f) => (
            <label
              key={f.id}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-0.5 border px-2 py-3 text-center transition-colors has-focus-visible:outline-2 has-focus-visible:outline-gold",
                fit === f.id
                  ? "border-ink bg-ink text-paper"
                  : "border-line hover:border-ink",
              )}
            >
              <input
                type="radio"
                name={radioName}
                value={f.id}
                checked={fit === f.id}
                onChange={() => setFit(f.id)}
                className="sr-only"
              />
              <span className="text-xs font-semibold">{f.label}</span>
              <span
                className={cn(
                  "text-[0.7rem]",
                  fit === f.id ? "text-paper/70" : "text-muted",
                )}
              >
                {f.help}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" variant="outline">
        Recommend my size
      </Button>
      {result && (
        <div
          aria-live="polite"
          className="flex animate-fade-in items-center justify-between gap-4 bg-bone p-5"
        >
          <div>
            <p className="eyebrow text-gold">We recommend</p>
            <p className="font-display text-4xl">Size {result}</p>
          </div>
          {onSelectSize && (
            <Button onClick={() => onSelectSize(result)} size="sm">
              Select {result}
            </Button>
          )}
        </div>
      )}
    </form>
  );
}
