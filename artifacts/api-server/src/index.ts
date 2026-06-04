import bcrypt from "bcryptjs";
import { seedIfEmpty } from "@workspace/db";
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

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");

  void (async () => {
    try {
      const passwordHash = await bcrypt.hash("password123", 10);
      const result = await seedIfEmpty(passwordHash);
      if (result.seeded) {
        logger.info({ counts: result.counts }, "Seeded empty database");
      } else {
        logger.info("Database already has data, skipping seed");
      }
    } catch (err) {
      logger.error({ err }, "seedIfEmpty failed (non-fatal)");
    }
  })();
});
