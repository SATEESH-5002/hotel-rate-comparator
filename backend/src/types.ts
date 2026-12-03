export type SupplierName = "Supplier A" | "Supplier B";

export interface SearchInput {
  city: string;
  checkIn: string;
  checkOut: string;
  scenario?: string;
}

export interface Hotel {
  hotelId: string;
  name: string;
  price: number;
  supplier: SupplierName;
}
