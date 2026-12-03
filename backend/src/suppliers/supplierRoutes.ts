import { Router, Request, Response } from "express";
import { getMockHotels } from "./mockSuppliers";
import type { SearchInput, SupplierName } from "../types";

const router = Router();

function handler(supplier: SupplierName) {
  return async (req: Request, res: Response) => {
    const input: SearchInput = {
      city: String(req.query.city ?? "Silchar"),
      checkIn: String(req.query.checkIn ?? ""),
      checkOut: String(req.query.checkOut ?? ""),
      scenario: String(req.query.scenario ?? "normal")
    };
    try {
      const hotels = await getMockHotels(supplier, input);
      res.json({ supplier, hotels });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Supplier error" });
    }
  };
}

router.get("/supplierA/hotels", handler("Supplier A"));
router.get("/supplierB/hotels", handler("Supplier B"));

export default router;
