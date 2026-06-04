import bcrypt from "bcryptjs";
import { seedOrResync } from "@workspace/db";
import app from "./app";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

function startListening(): void {
  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }
    logger.info({ port }, "Server listening");
  });
}

void (async () => {
  // Reconcile the demo dataset BEFORE accepting traffic so no request can hit
  // a partially-rebuilt database. Non-fatal: a seed failure must not prevent
  // the server from starting.
  try {
    const passwordHash = await bcrypt.hash("password123", 10);
    const result = await seedOrResync(passwordHash);
    logger.info(
      { action: result.action, counts: result.counts },
      "Seed reconciliation complete",
    );
  } catch (err) {
    logger.error({ err }, "seedOrResync failed (non-fatal)");
  }
  startListening();
})();
