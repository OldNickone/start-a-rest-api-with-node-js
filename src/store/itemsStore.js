import { randomUUID } from "node:crypto";

/**
 * Creates an in-memory store for item resources.
 * @param {Array<{id?: string, name: string, description?: string, completed?: boolean}>} [initialItems]
 */
export function createItemsStore(initialItems = []) {
  const items = new Map();

  for (const seed of initialItems) {
    const now = new Date().toISOString();
    const id = seed.id ?? randomUUID();
    items.set(id, {
      id,
      name: seed.name,
      description: seed.description ?? "",
      completed: Boolean(seed.completed),
      createdAt: seed.createdAt ?? now,
      updatedAt: seed.updatedAt ?? now,
    });
  }

  return {
    list({ completed } = {}) {
      const all = Array.from(items.values());
      if (completed === undefined) {
        return all;
      }
      return all.filter((item) => item.completed === completed);
    },

    getById(id) {
      return items.get(id) ?? null;
    },

    create({ name, description = "", completed = false }) {
      const now = new Date().toISOString();
      const item = {
        id: randomUUID(),
        name,
        description,
        completed,
        createdAt: now,
        updatedAt: now,
      };
      items.set(item.id, item);
      return item;
    },

    update(id, updates) {
      const existing = items.get(id);
      if (!existing) {
        return null;
      }
      const updated = {
        ...existing,
        ...updates,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      };
      items.set(id, updated);
      return updated;
    },

    remove(id) {
      return items.delete(id);
    },
  };
}
