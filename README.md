# Product Catalog

A small but substantial full-stack **product catalog** with full **CRUD** and
**server-side pagination**, search and filtering. Built as a portfolio piece with
a clean, layered architecture.

> Author: **Cristhian Pereira** ·
> GitHub: [@crispervas](https://github.com/crispervas)

## Stack

| Layer     | Technology |
|-----------|------------|
| Backend   | Node 22 · Express 5 · Mongoose (MongoDB) |
| Validation| Zod (request boundary) + Mongoose schema |
| Frontend  | React 19 · Vite · TanStack Query (React Query) |
| Tests     | Jest · supertest · mongodb-memory-server |
| Infra     | Docker Compose (mongo · api · web/nginx) |

## Features

- List products with **pagination**, **search by name**, **category filter** and
  **sorting** (price/name/date).
- **Create**, **edit** (modal form) and **delete** (with confirmation).
- Loading/error states and automatic cache invalidation via React Query.
- Hardened API: helmet, configurable CORS, per-IP rate limiting, centralized
  error handling, input validation.

## Project structure

```
catalog/
├── api/        # Express + Mongoose REST API
│   └── src/    # config, db, models, services, controllers, routes, schemas, middleware
├── web/        # React + Vite client (React Query)
│   └── src/    # api, hooks, components, pages
├── docker-compose.yaml
└── docs/       # design spec
```

The API follows a layered design: **routes → controllers → services → model**.
Business logic (pagination, CRUD) lives in `productService`, which is pure and
unit-tested without HTTP.

## API

Base path: `/api`.

| Method | Path             | Description |
|--------|------------------|-------------|
| GET    | `/health`        | Health check |
| GET    | `/products`      | Paginated list (`page`, `limit`, `search`, `category`, `sort`) |
| GET    | `/products/:id`  | Single product |
| POST   | `/products`      | Create |
| PUT    | `/products/:id`  | Update |
| DELETE | `/products/:id`  | Delete |

List response:

```json
{ "items": [ /* ... */ ], "page": 1, "limit": 8, "total": 42, "totalPages": 6 }
```

## Run with Docker (recommended)

```bash
docker compose up --build
# Web UI:  http://localhost:8080
# API:     proxied at http://localhost:8080/api
```

Seed sample data (after the stack is up):

```bash
docker compose exec api npm run seed
```

## Run locally (development)

Requires a local MongoDB (or run just the DB with `docker compose up mongo`).

```bash
# API
cd api
cp .env-example .env
npm install
npm run seed        # optional: sample products
npm run dev         # http://localhost:4000/api

# Web (separate terminal)
cd web
npm install
npm run dev         # http://localhost:5173 (proxies /api to :4000)
```

## Tests

```bash
cd api
npm test            # Jest + supertest against an in-memory MongoDB
```

## License

[MIT](./LICENSE) © Cristhian Pereira
