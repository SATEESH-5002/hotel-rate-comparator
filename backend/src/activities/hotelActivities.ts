import { Context } from "@temporalio/activity";
import type { Hotel, SearchInput, SupplierName } from "../types";
import { getMockHotels } from "../suppliers/mockSuppliers";

export async function fetchSupplierHotels(
  supplier: SupplierName,
  input: SearchInput
): Promise<Hotel[]> {
  let attempt = 1;
  // Temporal retries re-execute this activity; attempt is tracked by Temporal.
  attempt = Context.current().info.attempt;
  return getMockHotels(supplier, input, attempt);
}
