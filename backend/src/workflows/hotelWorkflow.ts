import { proxyActivities, CancellationScope, sleep } from "@temporalio/workflow";
import type * as activities from "../activities/hotelActivities";
import type { Hotel, SearchInput, SupplierName } from "../types";

const supplierActivities = proxyActivities<typeof activities>({
  startToCloseTimeout: "5 seconds",
  retry: {
    initialInterval: "300ms",
    maximumInterval: "1 second",
    backoffCoefficient: 1,
    maximumAttempts: 3
  }
});

async function fetchWithDeadline(supplier: SupplierName, input: SearchInput): Promise<Hotel[]> {
  const scope = new CancellationScope();
  const activityResult = scope.run(() => supplierActivities.fetchSupplierHotels(supplier, input));
  const deadline = sleep("5 seconds").then(() => {
    scope.cancel();
    throw new Error(`${supplier} exceeded the 5-second response limit`);
  });
  return Promise.race([activityResult, deadline]);
}

export async function hotelSearchWorkflow(input: SearchInput) {
  // Run both suppliers concurrently. Each supplier has its own deadline and cancellation scope.
  const safeFetch = async (supplier: SupplierName): Promise<Hotel[]> => {
    try {
      return await fetchWithDeadline(supplier, input);
    } catch {
      return [];
    }
  };

  const [aHotels, bHotels] = await Promise.all([
    safeFetch("Supplier A"),
    safeFetch("Supplier B")
  ]);

  const all = [...aHotels, ...bHotels];
  const available = all.filter(h => Number.isFinite(h.price) && h.price >= 0);
  available.sort((a, b) => {
    if (a.price !== b.price) return a.price - b.price;
    if (a.supplier === b.supplier) return 0;
    return a.supplier === "Supplier A" ? -1 : 1;
  });

  const bestHotel = available[0] ?? null;
  if (!bestHotel) {
    return { success: false, message: "No hotels found", bestHotel: null, hotels: all };
  }
  return { success: true, message: "Best hotel found", bestHotel, hotels: all };
}
