import { NativeConnection, Worker } from "@temporalio/worker";
import * as activities from "./activities/hotelActivities";

async function run() {
  const connection = await NativeConnection.connect({ address: "localhost:7233" });
  const worker = await Worker.create({
    connection,
    namespace: "default",
    taskQueue: "hotel-search",
    workflowsPath: require.resolve("./workflows/hotelWorkflow"),
    activities
  });
  console.log("Temporal worker listening on task queue: hotel-search");
  await worker.run();
}

run().catch(err => {
  console.error("Temporal worker failed:", err);
  process.exit(1);
});
