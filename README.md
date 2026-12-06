# Node.js REST API

A starter REST API built with Node.js (ESM) and Express 5.

## Getting Started

```bash
npm start
```

For development with automatic reload on file changes:

```bash
npm run dev
```

By default, the server listens on `http://0.0.0.0:3000` (override with `PORT` and `HOST` environment variables).

## Endpoints

- `GET /` — API overview and available endpoints
- `GET /health` — Health check (`status`, `uptime`, `timestamp`)
- `GET /api/items` — List items (supports `?completed=true|false`)
- `GET /api/items/:id` — Get a single item by ID
- `POST /api/items` — Create an item (`{ "name": "...", "description": "...", "completed": false }`)
- `PATCH /api/items/:id` — Update one or more fields on an item
- `DELETE /api/items/:id` — Delete an item

## Example Requests

```bash
curl http://localhost:3000/health

curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name": "Ship REST API", "description": "Initial release"}'

curl http://localhost:3000/api/items
```

## Tests

```bash
npm test
```
