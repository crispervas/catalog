# Design: Product Catalog (CRUD + Pagination)

**Date:** 2026-06-15
**Author:** Cristhian Pereira
**Status:** Approved

## Goal

A small but substantial full-stack product catalog for the author's portfolio:
create, read, update, delete products, with server-side pagination, search and
filtering. Built with Express + MongoDB + React, containerized with Docker, and
following clean architecture and best practices. All code commented in English
and owned by the author.

## Stack

- **Backend:** Node 22, Express 5, Mongoose (MongoDB).
- **Frontend:** React 19 + Vite, TanStack Query (React Query) for data fetching.
- **Validation:** Zod at the API boundary + Mongoose schema validation (defense
  in depth).
- **Tests:** Jest + supertest with `mongodb-memory-server` (no external DB
  needed; CI-friendly).
- **Infra:** Docker Compose with three services — `mongo`, `api`, `web`
  (nginx serving the React build and proxying `/api`).

## Data model

`Product`:

| Field        | Type   | Rules                          |
|--------------|--------|--------------------------------|
| name         | string | required, trimmed              |
| description  | string | optional                       |
| price        | number | required, >= 0                 |
| category     | string | required, trimmed              |
| stock        | number | integer, >= 0, default 0       |
| imageUrl     | string | optional                       |
| createdAt    | date   | auto (timestamps)              |
| updatedAt    | date   | auto (timestamps)              |

## API

Base path: `/api`.

| Method | Path             | Description |
|--------|------------------|-------------|
| GET    | `/health`        | Health check |
| GET    | `/products`      | Paginated list |
| GET    | `/products/:id`  | Single product |
| POST   | `/products`      | Create |
| PUT    | `/products/:id`  | Update |
| DELETE | `/products/:id`  | Delete |

### List query parameters

- `page` (default 1), `limit` (default 10, max 100).
- `search` — case-insensitive match on `name`.
- `category` — exact category filter.
- `sort` — one of `price`, `-price`, `name`, `-name`, `createdAt`, `-createdAt`
  (default `-createdAt`).

### List response shape

```json
{
  "items": [ /* Product[] */ ],
  "page": 1,
  "limit": 10,
  "total": 42,
  "totalPages": 5
}
```

## Backend architecture

```
api/
├── src/
│   ├── index.js                  # Entry: connect DB, start server
│   ├── app.js                    # Express app factory (helmet, CORS, rate-limit, routes, errors)
│   ├── config/index.js           # Per-environment config
│   ├── db/connect.js             # Mongoose connection helper
│   ├── models/Product.js         # Mongoose schema/model
│   ├── services/productService.js# Business logic: pagination + CRUD (pure, testable)
│   ├── controllers/productController.js
│   ├── routes/productRoutes.js
│   ├── schemas/productSchemas.js # Zod schemas for input validation
│   ├── middleware/
│   │   ├── validate.js           # Zod validation middleware
│   │   ├── asyncHandler.js       # Wrap async handlers, forward errors
│   │   ├── errorHandler.js       # Central JSON error responses
│   │   └── notFound.js           # 404 handler
│   └── seed.js                   # Seed sample products
└── test/
    ├── productService.test.js    # CRUD + pagination (mongodb-memory-server)
    └── productRoutes.test.js      # Endpoints + validation (supertest)
```

**Boundaries:**

- `routes` map HTTP to `controllers`; `controllers` parse the request and call
  `services`; `services` own the data logic and talk to the `model`. Each layer
  is small and independently understandable.
- `productService` is pure business logic over the model, so it can be unit
  tested without HTTP.

## Frontend architecture

```
web/
├── src/
│   ├── main.jsx                  # React root + React Query provider
│   ├── App.jsx
│   ├── api/
│   │   ├── client.js             # fetch wrapper (base URL, JSON, errors)
│   │   └── products.js           # API calls
│   ├── hooks/useProducts.js      # React Query hooks (list/create/update/delete + invalidation)
│   ├── components/
│   │   ├── ProductTable.jsx
│   │   ├── ProductForm.jsx       # Create/edit modal form
│   │   ├── Pagination.jsx
│   │   └── Toolbar.jsx           # Search + category filter + "New product"
│   ├── pages/CatalogPage.jsx
│   └── styles.css
├── index.html
└── vite.config.js                # Dev proxy /api -> api
```

UI features: paginated table, search and category filter, create/edit via a
modal form, delete with confirmation, and loading/error states managed by React
Query (with cache invalidation after mutations).

## Data flow (list with pagination)

1. `CatalogPage` holds UI state (page, search, category, sort).
2. `useProducts(params)` runs a React Query `useQuery` keyed by those params.
3. The query calls the API; the server paginates in MongoDB
   (`skip`/`limit` + `countDocuments`) and returns items + metadata.
4. Mutations (create/update/delete) invalidate the products query so the list
   refetches.

## Error handling

- `asyncHandler` forwards async errors to the central handler.
- `validate` (Zod) returns `400` with field-level messages on invalid input.
- Invalid Mongo ObjectIds and "not found" return `400` / `404` respectively.
- Central `errorHandler` returns `{ statusCode, message, errors? }`; no stack
  traces in production.

## Security / hardening

- helmet, configurable CORS allow-list, per-IP rate limiting, bounded JSON body.
- Mongoose strict schema; unknown fields stripped by Zod.

## Docker / infrastructure

- `api/Dockerfile`: multi-stage, pinned `node:22-alpine`, `npm ci --omit=dev`,
  non-root user, `HEALTHCHECK` on `/api/health`.
- `web/Dockerfile`: multi-stage (Vite build → nginx serving static assets),
  proxying `/api` to the api service.
- `docker-compose.yaml`: `mongo` (with a named volume), `api`, `web`, health
  checks and dependency ordering.

## Testing / CI

- `npm test` in `api/` runs Jest against an in-memory MongoDB.
- GitHub Actions workflow: install + test the API, and build the Docker images.

## Ownership

- Git initialized with the author's identity (Cristhian Pereira /
  crispervasjob@gmail.com). License: MIT. Intended repo: `crispervas/catalog`.

## Out of scope (YAGNI)

- Authentication / user accounts (documented as a future addition).
- Image uploads (only an image URL field).
- Redis caching (deliberately omitted to keep the stack approachable).
