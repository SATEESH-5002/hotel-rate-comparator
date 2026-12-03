import type { Hotel, SearchInput, SupplierName } from "../types";

const supplierAHotels: Hotel[] = [
  { hotelId: "H101", name: "Grand Palace Hotel", price: 4500, supplier: "Supplier A" },
  { hotelId: "H102", name: "Taj Residency", price: 6000, supplier: "Supplier A" },
  { hotelId: "H103", name: "Royal Comfort Inn", price: 3500, supplier: "Supplier A" }
];

const supplierBHotels: Hotel[] = [
  { hotelId: "H101", name: "Grand Palace Hotel", price: 4000, supplier: "Supplier B" },
  { hotelId: "H102", name: "Taj Residency", price: 5500, supplier: "Supplier B" },
  { hotelId: "H103", name: "Royal Comfort Inn", price: 3800, supplier: "Supplier B" }
];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getMockHotels(
  supplier: SupplierName,
  input: SearchInput,
  attempt = 1
): Promise<Hotel[]> {
  const scenario = input.scenario ?? "normal";

  if (scenario === "both-error" || scenario === (supplier === "Supplier A" ? "a-error" : "b-error")) {
    throw new Error(`${supplier} simulated server error`);
  }

  if (scenario === "both-empty" || scenario === (supplier === "Supplier A" ? "a-empty" : "b-empty")) {
    return [];
  }

  if (scenario === "a-delay" && supplier === "Supplier A") await sleep(3000);
  if (scenario === "a-slow" && supplier === "Supplier A") await sleep(8000);

  // Demonstrates Temporal retry: A fails on the first two attempts, then succeeds.
  if (scenario === "a-retry" && supplier === "Supplier A" && attempt < 3) {
    throw new Error(`Supplier A temporary failure, attempt ${attempt}`);
  }

  return (supplier === "Supplier A" ? supplierAHotels : supplierBHotels).map(h => ({ ...h }));
}
