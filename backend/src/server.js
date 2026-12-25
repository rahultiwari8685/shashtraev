import { loadConfig } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { createApp } from "./app.js";

try {
  const config = loadConfig();

  await connectDB(config.mongoUri);

  const server = createApp(config).listen(
    config.port,
    "127.0.0.1",
    () => {
      console.log(
        `AutoDeal API listening on port ${config.port}`
      );
    }
  );

  server.on("error", async (e) => {
    console.error("HTTP server error:", e.code || e.name);

    await disconnectDB();

    process.exit(1);
  });

  let stopping = false;

  async function shutdown() {
    if (stopping) return;

    stopping = true;

    setTimeout(() => process.exit(1), 10000).unref();

    server.close(async () => {
      await disconnectDB();

      process.exit(0);
    });
  }

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);

} catch (e) {
  console.error("Startup failed:", e.message);

  await disconnectDB();

  process.exitCode = 1;
}