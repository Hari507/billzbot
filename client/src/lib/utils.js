import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function generateSku(categoryCode = "GEN", brandCode = "BRD") {
  const number = Date.now().toString().slice(-6);
  return `${categoryCode}-${brandCode}-${number}`;
}

export function generateBarcode() {
  const base = "890" + Math.floor(100000000 + Math.random() * 900000000);

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(base[i]) * (i % 2 === 0 ? 1 : 3);
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return base + checkDigit;
}
