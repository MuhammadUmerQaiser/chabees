import type { StandardSize } from "@/types";

/** Garment measurements in inches (laid flat, chest is full circumference). */
export interface SizeRow {
  size: StandardSize;
  chest: number;
  length: number;
  shoulder: number;
  sleeve: number;
}

export const sizeChart: SizeRow[] = [
  { size: "XS", chest: 40, length: 26.5, shoulder: 19.5, sleeve: 8 },
  { size: "S", chest: 42, length: 27.5, shoulder: 20.5, sleeve: 8.5 },
  { size: "M", chest: 44, length: 28.5, shoulder: 21.5, sleeve: 9 },
  { size: "L", chest: 46, length: 29.5, shoulder: 22.5, sleeve: 9.5 },
  { size: "XL", chest: 48, length: 30.5, shoulder: 23.5, sleeve: 10 },
  { size: "XXL", chest: 50, length: 31.5, shoulder: 24.5, sleeve: 10.5 },
];

export const measurementGuide = [
  {
    key: "chest",
    label: "Chest",
    letter: "A",
    help: "Measure around the fullest part of the chest, under the arms. For a garment, measure armpit to armpit flat and double it.",
  },
  {
    key: "length",
    label: "Length",
    letter: "B",
    help: "From the highest point of the shoulder (next to the collar) straight down to the hem.",
  },
  {
    key: "shoulder",
    label: "Shoulder",
    letter: "C",
    help: "Across the back from one shoulder seam to the other.",
  },
  {
    key: "sleeve",
    label: "Sleeve",
    letter: "D",
    help: "From the shoulder seam down to the sleeve hem.",
  },
] as const;

/** Accepted ranges for made-to-measure (inches). Also used for validation. */
export const customSizeLimits = {
  chest: { min: 32, max: 60 },
  length: { min: 22, max: 36 },
  shoulder: { min: 15, max: 28 },
  sleeve: { min: 6, max: 14 },
} as const;
