import express from "express";
import cors from "cors";
import { Connection, Client } from "@temporalio/client";
import supplierRoutes from "./suppliers/supplierRoutes";
import type { SearchInput } from "./types";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/", supplierRoutes);

app.get("/", (_req, res) => res.json({ message: "Hotel Rate Comparator API is running" }));

app.post("/api/search-hotels", async (req, res) => {
  const { city, checkIn, checkOut, scenario = "normal" } = req.body as SearchInput;

  if (!city || !checkIn || !checkOut) {
    return res.status(400).json({ message: "City, check-in and check-out dates are required." });
  }
  if (new Date(checkOut) <= new Date(checkIn)) {
    return res.status(400).json({ message: "Check-out date must be after check-in date." });
  }

  let connection: Connection | undefined;
  try {
    connection = await Connection.connect({ address: "localhost:7233" });
    const client = new Client({ connection });
    const workflowId = `hotel-search-${Date.now()}`;
    const result = await client.workflow.execute("hotelSearchWorkflow", {
      taskQueue: "hotel-search",
      workflowId,
      args: [{ city, checkIn, checkOut, scenario }]
    });
    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(503).json({
      message: "Hotel search service is unavailable. Make sure Temporal server and worker are running."
    });
  } finally {
    await connection?.close();
  }
});

const port = 5000;
app.listen(port, () => console.log(`Backend API running at http://localhost:${port}`));
