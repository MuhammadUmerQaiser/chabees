import {
  SIZES,
  type CustomMeasurements,
  type SizeSelection,
  type StandardSize,
} from "@/types";

export type FitPreference = "closer" | "as-designed" | "extra-oversized";

/**
 * Simple size recommendation from height (cm) + weight (kg).
 * Weight drives the base size; very tall customers go up one for length;
 * the fit preference nudges the result up or down.
 */
export function recommendSize(
  heightCm: number,
  weightKg: number,
  fit: FitPreference,
): StandardSize {
  let index: number;
  if (weightKg < 55) index = 0;
  else if (weightKg < 65) index = 1;
  else if (weightKg < 75) index = 2;
  else if (weightKg < 86) index = 3;
  else if (weightKg < 97) index = 4;
  else index = 5;

  if (heightCm >= 185 && index < 3) index += 1;
  if (fit === "closer") index -= 1;
  if (fit === "extra-oversized") index += 1;

  return SIZES[Math.min(Math.max(index, 0), SIZES.length - 1)];
}

/** Deterministic key so identical selections merge into one cart line. */
export function selectionKey(
  productId: string,
  selection: SizeSelection,
): string {
  if (selection.kind === "standard") return `${productId}::${selection.size}`;
  const m = selection.measurements;
  return `${productId}::custom:${m.chest}-${m.length}-${m.shoulder}-${m.sleeve}:${(m.note ?? "").trim()}`;
}

export function describeMeasurements(m: CustomMeasurements): string {
  return `Chest ${m.chest}″ · Length ${m.length}″ · Shoulder ${m.shoulder}″ · Sleeve ${m.sleeve}″`;
}

/** Short human label, e.g. "Size M" or "Custom size". */
export function describeSelection(selection: SizeSelection): string {
  return selection.kind === "standard"
    ? `Size ${selection.size}`
    : "Custom size";
}

export const inchesToCm = (inches: number) =>
  Math.round(inches * 2.54 * 10) / 10;
