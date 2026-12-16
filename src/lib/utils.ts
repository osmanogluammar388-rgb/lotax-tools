import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui tarzı sınıf birleştirici: Tailwind çakışmalarını temizler. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
