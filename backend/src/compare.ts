import type { Hotel } from "./types";

export function chooseCheapest(results: Array<Hotel | null>): Hotel | null {
  const available = results.filter((hotel): hotel is Hotel => hotel !== null);
  if (available.length === 0) return null;

  // Deterministic tie-break: Supplier A wins when rates are equal.
  return available.sort((a, b) => {
    if (a.price !== b.price) return a.price - b.price;
    if (a.supplier === b.supplier) return 0;
    return a.supplier === "Supplier A" ? -1 : 1;
  })[0];
}
