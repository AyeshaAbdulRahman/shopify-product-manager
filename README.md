# Shopify Product Manager

A Shopify-admin **inspired** Product Management Application built with **Node.js, Express, SQLite (via Node's built-in `node:sqlite`), and EJS**. Includes a full JWT-authenticated REST API, role-based authorization, server-rendered dashboard UI, validation, logging, and a Postman collection.

> This is an original product management system styled after the Shopify Admin look and feel (white background, green accent, gray sidebar, rounded cards). It does **not** integrate with the real Shopify API.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [A Note on the SQLite Driver](#a-note-on-the-sqlite-driver)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Demo Accounts](#demo-accounts)
- [Database](#database)
- [Authentication](#authentication)
- [API Documentation](#api-documentation)
- [API Response Format](#api-response-format)
- [Postman Collection](#postman-collection)
- [Running Tests](#running-tests)
- [Security](#security)
- [Screenshots](#screenshots)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (v22.5+) |
| Web framework | Express.js |
| Database | SQLite (via Node's built-in `node:sqlite`) |
| Views | EJS + Bootstrap 5 |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` password hashing |
| Validation | `express-validator` |
| Logging | `morgan` + a custom file-based request logger |
| Security | `helmet`, `cors`, `express-rate-limit` |
| IDs | `uuid` |
| Dev tooling | `nodemon`, `jest`, `supertest` |

## A Note on the SQLite Driver

The assignment's tech stack lists the `sqlite3` npm package. This project instead uses **`node:sqlite`**, Node's official built-in SQLite module (stable in Node 22.5+, marked experimental in the API but fully functional). Both give you a real, file-backed SQLite database (`database.sqlite`) — the difference is purely which driver talks to it:

- `sqlite3` (and `better-sqlite3`) ship pre-compiled **native** binaries that must be downloaded/compiled per platform.
- `node:sqlite` ships **inside Node.js itself** — zero extra dependency, zero native build step, works identically everywhere Node runs.

If you'd prefer the third-party `sqlite3` package in your own environment, swapping back only requires editing `config/database.js` (replace the `DatabaseSync` connection with `sqlite3`'s `Database` class) — every other file talks to the database exclusively through `models/User.js` and `models/Product.js`, which already expose a Promise-based API either way.

You'll see this console line on every boot, which is expected and harmless:
```
ExperimentalWarning: SQLite is an experimental feature and might change at any time
```

## Project Structure

```
shopify-product-manager/
│
├── app.js                      # App entry point - wires up middleware, routes, server
├── package.json
├── .env                        # Local environment variables (gitignored)
├── .env.example                # Template for environment variables
├── README.md
├── database.sqlite             # Created automatically on first run
│
├── config/
│   ├── database.js             # SQLite connection (node:sqlite)
│   ├── constants.js            # Roles, statuses, HTTP codes, pagination defaults
│   └── jwt.js                  # JWT secret/expiry configuration
│
├── controllers/
│   ├── authController.js       # Signup, login, logout, reset-password (JSON API)
│   └── productController.js    # Product CRUD + search (JSON API)
│
├── middleware/
│   ├── auth.js                 # JWT verification (authenticate) + role guard (authorize)
│   ├── logger.js                # Custom request logger (method, URL, timestamp, status, ms)
│   ├── validator.js             # express-validator rule sets + error formatter
│   ├── errorHandler.js          # Global error handler
│   └── notFound.js              # 404 handler
│
├── models/
│   ├── User.js                 # users table data-access layer
│   └── Product.js              # products table data-access layer
│
├── routes/
│   ├── authRoutes.js           # /api/auth/*
│   ├── productRoutes.js        # /api/products/*
│   ├── viewRoutes.js           # Server-rendered dashboard pages (/, /login, /products, ...)
│   └── index.js                # Aggregates all routers
│
├── services/
│   ├── authService.js          # Auth business logic
│   └── productService.js       # Product business logic (CRUD, search, pagination)
│
├── utils/
│   ├── hash.js                  # bcryptjs wrapper
│   ├── jwt.js                    # jsonwebtoken wrapper
│   ├── helpers.js                # UUIDs, pagination math
│   └── response.js               # Standard { success, message, data|errors } responder
│
├── database/
│   ├── init.js                  # Runs migrations on boot ("create database automatically")
│   ├── migrations.js            # CREATE TABLE statements
│   └── seed.js                  # Demo users + sample products (npm run seed)
│
├── public/
│   ├── css/style.css             # Original Shopify-admin inspired theme
│   ├── js/main.js                # Delete-confirmation prompt
│   └── images/
│
├── views/
│   ├── layouts/                  # Split header/footer "layout" includes (plain EJS has no inheritance)
│   ├── partials/                 # head, sidebar, topbar
│   ├── auth/                     # login, signup, reset-password
│   ├── dashboard/                # dashboard home (stats + recent products)
│   ├── products/                 # list, create, edit, details
│   └── errors/                   # 404, 500
│
├── postman/
│   └── Shopify Product CRUD.postman_collection.json
│
├── tests/
│   ├── setup.js                  # Isolated test database bootstrap
│   ├── auth.test.js
│   └── product.test.js
│
└── logs/
    └── requests.log              # Created automatically at runtime
```

## Installation

```bash
git clone <this-repo>
cd shopify-product-manager
npm install
cp .env.example .env   # then edit .env if needed (a working dev secret is already provided)
```

**Requirements:** Node.js **v22.5.0 or later** (for `node:sqlite`). Check with `node -v`.

## Environment Variables

See `.env.example`. The important ones:

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP port | `3000` |
| `DB_PATH` | Path to the SQLite file | `./database.sqlite` |
| `JWT_SECRET` | Secret used to sign JWTs | *(set your own in production)* |
| `JWT_EXPIRES_IN` | Token lifetime | `1d` |
| `BCRYPT_SALT_ROUNDS` | bcrypt cost factor | `10` |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX_REQUESTS` | API rate limiting | `900000` / `200` |

## Running the Project

```bash
# Development (auto-restart on file changes)
npm run dev

# Production-style start
npm start

# Populate demo users + sample products (run once)
npm run seed
```

The app creates `database.sqlite` and all tables automatically on first boot — no manual setup needed.

Then visit:
- **Dashboard UI:** http://localhost:3000 (redirects to `/login`)
- **REST API base:** http://localhost:3000/api

## Demo Accounts

After running `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Admin (full CRUD) | `admin@example.com` | `Password123` |
| User (read-only) | `user@example.com` | `Password123` |

## Database

SQLite, created automatically. Two tables:

**users**
`id, name, email (unique), password (hashed), role (admin\|user), resetToken, resetTokenExpiry, createdAt`

**products**
`id, title, description, price, quantity, vendor, category, status (active\|draft\|archived), image, userId, createdAt, updatedAt`

## Authentication

- **Signup / Login** — issues a JWT, also set as an `httpOnly` cookie so the server-rendered dashboard stays logged in across page loads.
- **Logout** — clears the cookie (JWTs are stateless, so the client also discards the token).
- **Reset Password** — two-step flow on one endpoint: `{ email }` generates a token (in this demo it's returned directly in the response instead of emailed, so the whole flow is testable without a mail provider); `{ token, newPassword }` completes the reset.
- **Authorization** — every `/api/products` route requires a valid JWT. Mutating routes (`POST`, `PUT`, `DELETE`) additionally require the `admin` role; `user` accounts can browse/search/read only.
- Tokens can be sent either as `Authorization: Bearer <token>` (for API clients/Postman) or automatically via the `token` cookie (for the browser dashboard).

## API Documentation

Base URL: `/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a new user |
| POST | `/auth/login` | Public | Log in, receive a JWT |
| POST | `/auth/logout` | Public | Clear the auth cookie |
| POST | `/auth/reset-password` | Public | Request a reset token (`{email}`) or complete a reset (`{token, newPassword}`) |
| GET | `/products` | Any logged-in user | List products — supports `page`, `limit`, `status`, `category`, `vendor`, `sortBy`, `order` |
| GET | `/products/search` | Any logged-in user | Free-text search (`?search=...`), same filters as above |
| GET | `/products/:id` | Any logged-in user | Get a single product |
| POST | `/products` | Admin only | Create a product |
| PUT | `/products/:id` | Admin only | Update a product |
| DELETE | `/products/:id` | Admin only | Delete a product |

**Status codes used:** `200` OK · `201` Created · `400` Bad Request (validation) · `401` Unauthorized (missing/invalid token) · `403` Forbidden (wrong role) · `404` Not Found · `500` Internal Server Error. The API never returns `200` for an error.

## API Response Format

**Success**
```json
{ "success": true, "message": "Product created successfully.", "data": { "product": { "...": "..." } } }
```

**Failure**
```json
{ "success": false, "message": "Validation failed.", "errors": [{ "field": "price", "message": "Price must be a positive number." }] }
```

## Postman Collection

Import [`postman/Shopify Product CRUD.postman_collection.json`](postman/Shopify%20Product%20CRUD.postman_collection.json) into Postman.

1. Set the `baseUrl` collection variable if you're not running on `http://localhost:3000`.
2. Run **Auth → Login** first (use the seeded admin or your own signup) — its test script automatically saves the JWT into the `{{token}}` variable.
3. Every other request (Products, Logout, etc.) already references `Authorization: Bearer {{token}}`.
4. **Products → Create Product**'s test script automatically saves the new id into `{{productId}}` for the Get/Update/Delete requests.

## Running Tests

```bash
npm test
```

Runs the Jest + Supertest suite (`tests/auth.test.js`, `tests/product.test.js`) against an isolated `tests/test.sqlite` database — your real data is never touched. 33 tests cover signup/login/reset validation, JWT auth guards, admin-only authorization, full product CRUD, search, filtering, sorting and pagination.

## Security

- **Helmet** — sets protective HTTP headers (CSP, no-sniff, frame-ancestors, etc.)
- **CORS** — enabled for cross-origin API consumption
- **Password hashing** — `bcryptjs`, configurable salt rounds
- **JWT** — signed, expiring tokens; verified on every protected request
- **Environment variables** — secrets never hard-coded
- **SQL Injection prevention** — 100% parameterised queries; `sortBy`/`order` are whitelisted before being interpolated into `ORDER BY`
- **Input validation** — `express-validator` on every mutating endpoint
- **Rate limiting** (bonus) — `express-rate-limit` on the whole `/api` surface

## Screenshots

_Add screenshots of the dashboard, products list, and login page here after running the app locally._

```
[ dashboard.png ]
[ products-list.png ]
[ login.png ]
```
