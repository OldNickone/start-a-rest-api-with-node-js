import { Router } from "express";

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function validateCreateBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, "Request body must be a JSON object.");
  }
  if (typeof body.name !== "string" || body.name.trim().length === 0) {
    throw createHttpError(400, "Field 'name' is required and must be a non-empty string.");
  }
  if (body.description !== undefined && typeof body.description !== "string") {
    throw createHttpError(400, "Field 'description' must be a string.");
  }
  if (body.completed !== undefined && typeof body.completed !== "boolean") {
    throw createHttpError(400, "Field 'completed' must be a boolean.");
  }

  return {
    name: body.name.trim(),
    description: body.description?.trim() ?? "",
    completed: body.completed ?? false,
  };
}

function validateUpdateBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, "Request body must be a JSON object.");
  }

  const updates = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim().length === 0) {
      throw createHttpError(400, "Field 'name' must be a non-empty string.");
    }
    updates.name = body.name.trim();
  }
  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      throw createHttpError(400, "Field 'description' must be a string.");
    }
    updates.description = body.description.trim();
  }
  if (body.completed !== undefined) {
    if (typeof body.completed !== "boolean") {
      throw createHttpError(400, "Field 'completed' must be a boolean.");
    }
    updates.completed = body.completed;
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(
      400,
      "At least one updatable field ('name', 'description', 'completed') is required."
    );
  }

  return updates;
}

/**
 * Builds CRUD routes for /api/items.
 * @param {ReturnType<import("../store/itemsStore.js").createItemsStore>} store
 */
export function createItemsRouter(store) {
  const router = Router();

  router.get("/", (req, res) => {
    let completedFilter;
    if (req.query.completed !== undefined) {
      if (req.query.completed === "true") {
        completedFilter = true;
      } else if (req.query.completed === "false") {
        completedFilter = false;
      } else {
        throw createHttpError(400, "Query parameter 'completed' must be 'true' or 'false'.");
      }
    }

    const items = store.list({ completed: completedFilter });
    res.json({ items, count: items.length });
  });

  router.get("/:id", (req, res) => {
    const item = store.getById(req.params.id);
    if (!item) {
      throw createHttpError(404, `Item '${req.params.id}' not found.`);
    }
    res.json(item);
  });

  router.post("/", (req, res) => {
    const input = validateCreateBody(req.body);
    const created = store.create(input);
    res.status(201).json(created);
  });

  router.patch("/:id", (req, res) => {
    const updates = validateUpdateBody(req.body);
    const updated = store.update(req.params.id, updates);
    if (!updated) {
      throw createHttpError(404, `Item '${req.params.id}' not found.`);
    }
    res.json(updated);
  });

  router.delete("/:id", (req, res) => {
    const deleted = store.remove(req.params.id);
    if (!deleted) {
      throw createHttpError(404, `Item '${req.params.id}' not found.`);
    }
    res.status(204).end();
  });

  return router;
}
