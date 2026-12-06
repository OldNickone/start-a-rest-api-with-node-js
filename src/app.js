import express from "express";
import { createItemsRouter } from "./routes/items.js";
import { createItemsStore } from "./store/itemsStore.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const DEFAULT_SEED_ITEMS = [
  {
    id: "1",
    name: "Explore the API",
    description: "Send requests to /api/items to create, read, update, and delete items.",
    completed: false,
  },
];

/**
 * Creates and configures the Express application.
 * @param {{ store?: ReturnType<typeof createItemsStore>, seed?: boolean, enableLogging?: boolean }} [options]
 */
export function createApp({
  store,
  seed = true,
  enableLogging = process.env.NODE_ENV !== "test",
} = {}) {
  const app = express();
  const itemsStore = store ?? createItemsStore(seed ? DEFAULT_SEED_ITEMS : []);

  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));

  if (enableLogging) {
    app.use((req, res, next) => {
      const start = Date.now();
      res.on("finish", () => {
        const durationMs = Date.now() - start;
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`);
      });
      next();
    });
  }

  app.get("/", (_req, res) => {
    res.json({
      name: "node-rest-api",
      status: "running",
      endpoints: {
        health: "GET /health",
        items: {
          list: "GET /api/items",
          get: "GET /api/items/:id",
          create: "POST /api/items",
          update: "PATCH /api/items/:id",
          delete: "DELETE /api/items/:id",
        },
      },
    });
  });

  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/items", createItemsRouter(itemsStore));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
