import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

async function startTestServer(options = {}) {
  const app = createApp({ enableLogging: false, ...options });
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return { server, baseUrl };
}

describe("Node REST API", () => {
  let activeServer;

  afterEach(async () => {
    if (activeServer) {
      await new Promise((resolve) => activeServer.close(resolve));
      activeServer = undefined;
    }
  });

  it("returns API info on GET / and status on GET /health", async () => {
    const { server, baseUrl } = await startTestServer();
    activeServer = server;

    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    const rootJson = await rootRes.json();
    assert.equal(rootJson.name, "node-rest-api");
    assert.equal(rootJson.status, "running");

    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, "ok");
    assert.equal(typeof healthJson.uptime, "number");
    assert.equal(typeof healthJson.timestamp, "string");
  });

  it("supports full CRUD lifecycle on /api/items", async () => {
    const { server, baseUrl } = await startTestServer({ seed: false });
    activeServer = server;

    // List starts empty
    const emptyRes = await fetch(`${baseUrl}/api/items`);
    assert.equal(emptyRes.status, 200);
    assert.deepEqual(await emptyRes.json(), { items: [], count: 0 });

    // Create item
    const createRes = await fetch(`${baseUrl}/api/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Write tests",
        description: "Add integration tests for all routes",
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.ok(created.id);
    assert.equal(created.name, "Write tests");
    assert.equal(created.description, "Add integration tests for all routes");
    assert.equal(created.completed, false);

    // Get by ID
    const getRes = await fetch(`${baseUrl}/api/items/${created.id}`);
    assert.equal(getRes.status, 200);
    const fetched = await getRes.json();
    assert.equal(fetched.id, created.id);

    // Update via PATCH
    const patchRes = await fetch(`${baseUrl}/api/items/${created.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(patchRes.status, 200);
    const updated = await patchRes.json();
    assert.equal(updated.completed, true);
    assert.equal(updated.name, "Write tests");

    // Filter by ?completed=true and ?completed=false
    const completedRes = await fetch(`${baseUrl}/api/items?completed=true`);
    assert.equal(completedRes.status, 200);
    const completedBody = await completedRes.json();
    assert.equal(completedBody.count, 1);

    const incompleteRes = await fetch(`${baseUrl}/api/items?completed=false`);
    assert.equal(incompleteRes.status, 200);
    const incompleteBody = await incompleteRes.json();
    assert.equal(incompleteBody.count, 0);

    // Delete item
    const deleteRes = await fetch(`${baseUrl}/api/items/${created.id}`, {
      method: "DELETE",
    });
    assert.equal(deleteRes.status, 204);

    // Confirm deleted
    const afterDeleteRes = await fetch(`${baseUrl}/api/items/${created.id}`);
    assert.equal(afterDeleteRes.status, 404);
  });

  it("validates payloads and returns proper 400 and 404 responses", async () => {
    const { server, baseUrl } = await startTestServer({ seed: false });
    activeServer = server;

    // Missing name
    const badCreate = await fetch(`${baseUrl}/api/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "   " }),
    });
    assert.equal(badCreate.status, 400);

    // Invalid query param
    const badQuery = await fetch(`${baseUrl}/api/items?completed=maybe`);
    assert.equal(badQuery.status, 400);

    // Malformed JSON
    const malformedJson = await fetch(`${baseUrl}/api/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    assert.equal(malformedJson.status, 400);
    const malformedBody = await malformedJson.json();
    assert.equal(malformedBody.error, "Bad Request");

    // Unknown item
    const missingItem = await fetch(`${baseUrl}/api/items/does-not-exist`);
    assert.equal(missingItem.status, 404);

    // Unknown route
    const unknownRoute = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(unknownRoute.status, 404);
  });
});
