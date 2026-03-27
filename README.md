# Microservices Backend — User Service & Order Service

A production-ready 2-microservice backend system built with Node.js, PostgreSQL, Docker, and JWT authentication.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│              Browser  (http://localhost:80)                   │
└──────────────────────────┬───────────────────────────────────┘
                           │
                    :80    ▼
          ┌──────────────────────────┐
          │   Frontend (React+Nginx) │
          │   /auth/*  → :3001       │
          │   /orders/* → :3002      │
          └──────┬───────────┬───────┘
                 │           │
          :3001  ▼           ▼  :3002
  ┌─────────────────┐   ┌─────────────────────┐
  │   User Service  │◄──│    Order Service     │
  │  (Auth + JWT)   │   │  (Orders + Validate) │
  └────────┬────────┘   └──────────┬──────────┘
           │                       │
           ▼ :5433                 ▼ :5434
  ┌────────────────┐    ┌────────────────────┐
  │ postgres-user  │    │   postgres-order   │
  │ (userdb)       │    │   (orderdb)        │
  └────────────────┘    └────────────────────┘
```

**Inter-Service Communication:** The Order Service calls `GET /auth/validate` on the User Service to validate every incoming JWT before processing order requests.

**Nginx Reverse Proxy:** The frontend nginx container proxies `/auth/*` to the user-service and `/orders/*` to the order-service, eliminating CORS entirely.

---

## Services

| Service       | Port | Description                              |
|---------------|------|------------------------------------------|
| frontend      | 80   | React SPA served by nginx (reverse proxy)|
| user-service  | 3001 | Authentication, user registration        |
| order-service | 3002 | Order creation and retrieval             |
| postgres-user | 5433 | PostgreSQL database for user-service     |
| postgres-order| 5434 | PostgreSQL database for order-service    |

---

## Tech Stack

**Backend:**
- **Runtime:** Node.js 20
- **Framework:** Express.js
- **Database:** PostgreSQL 16 (via `pg`)
- **Auth:** JWT (access + refresh tokens) + bcryptjs
- **Validation:** express-validator
- **Rate Limiting:** express-rate-limit
- **Logging:** Winston + Morgan
- **API Docs:** Swagger (swagger-jsdoc + swagger-ui-express)
- **Containerization:** Docker + Docker Compose

**Frontend:**
- **Framework:** React 18 + Vite
- **Routing:** React Router v6
- **HTTP Client:** Axios (with auto token refresh interceptors)
- **State Management:** React Context API
- **Styling:** Custom CSS design system (no framework)
- **Server:** Nginx (static files + reverse proxy)

---

## Quick Start

### Prerequisites

- [Docker](https://www.docker.com/) and Docker Compose installed
- Ports `3001`, `3002`, `5433`, `5434` available

### 1. Clone & Start

```bash
git clone <your-repo-url>
cd <project-root>

docker compose up --build
```

All four containers will start. The services wait for their respective databases to be healthy before booting.

### 2. Verify services are running

```bash
# User Service health
curl http://localhost:3001/health

# Order Service health
curl http://localhost:3002/health
```

### 3. Open the frontend

Navigate to **http://localhost** in your browser. You'll see the login page.

**Dev mode (frontend only):**
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173  (proxies /auth and /orders to localhost:3001/3002)
```

### 3. Stop

```bash
docker compose down

# Remove volumes too (wipes DB data)
docker compose down -v
```

---

## API Reference

### User Service — `http://localhost:3001`

| Method | Endpoint         | Auth     | Description                      |
|--------|------------------|----------|----------------------------------|
| POST   | /auth/register   | None     | Register a new user              |
| POST   | /auth/login      | None     | Login, returns JWT tokens        |
| GET    | /auth/validate   | Bearer   | Validate token, return user info |
| POST   | /auth/refresh    | None     | Exchange refresh → new tokens    |
| GET    | /health          | None     | Health check                     |

#### POST /auth/register

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

#### POST /auth/login

```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>",
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
  }
}
```

---

### Order Service — `http://localhost:3002`

| Method | Endpoint | Auth   | Description                          |
|--------|----------|--------|--------------------------------------|
| POST   | /orders  | Bearer | Create a new order                   |
| GET    | /orders  | Bearer | Get all orders (paginated)           |
| GET    | /health  | None   | Health check                         |

#### POST /orders

```json
{
  "product_name": "Laptop",
  "quantity": 2
}
```

#### GET /orders

Query params: `page` (default: 1), `limit` (default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "orders": [...],
    "pagination": { "total": 5, "page": 1, "limit": 10, "totalPages": 1 }
  }
}
```

---

## Authentication Flow

```
1. POST /auth/register  →  Create account
2. POST /auth/login     →  Receive { accessToken, refreshToken }
3. POST /orders         →  Send "Authorization: Bearer <accessToken>"
                           Order Service → GET /auth/validate (User Service)
                           → 200 OK → Process order
4. POST /auth/refresh   →  Get new tokens when access token expires
```

---

## Swagger Docs

| Service       | URL                                      |
|---------------|------------------------------------------|
| User Service  | http://localhost:3001/api-docs           |
| Order Service | http://localhost:3002/api-docs           |

---

## Postman Collection

Import `postman_collection.json` from the project root into Postman.

**Recommended flow:**
1. Run **Register User**
2. Run **Login User** — tokens are auto-saved to collection variables
3. Run **Create Order**, **Get All Orders** — token is auto-attached

---

## Database Schema

### users (postgres-user / userdb)

| Column     | Type        | Constraints              |
|------------|-------------|--------------------------|
| id         | UUID        | PK, DEFAULT uuid_v4()   |
| name       | VARCHAR(255)| NOT NULL                 |
| email      | VARCHAR(255)| UNIQUE, NOT NULL         |
| password   | VARCHAR(255)| NOT NULL (bcrypt hashed) |
| created_at | TIMESTAMPTZ | DEFAULT NOW()            |

### orders (postgres-order / orderdb)

| Column       | Type        | Constraints           |
|--------------|-------------|-----------------------|
| id           | UUID        | PK, DEFAULT uuid_v4() |
| user_id      | UUID        | NOT NULL (indexed)    |
| product_name | VARCHAR(255)| NOT NULL              |
| quantity     | INTEGER     | NOT NULL, > 0         |
| created_at   | TIMESTAMPTZ | DEFAULT NOW()         |

---

## Project Structure

```
root/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── authApi.js         # Auth API calls + token refresh interceptor
│   │   │   └── orderApi.js        # Order API calls + token refresh interceptor
│   │   ├── context/
│   │   │   ├── AuthContext.jsx    # Global auth state (login/register/logout)
│   │   │   └── ToastContext.jsx   # Global toast notification system
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── OrderCard.jsx
│   │   │   └── CreateOrderModal.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── DashboardPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css              # Full CSS design system
│   ├── public/favicon.svg
│   ├── nginx.conf                 # Serves SPA + reverse proxies to backend
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── vite.config.js
│   └── package.json
├── user-service/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js          # PostgreSQL pool + schema init
│   │   │   └── swagger.js     # Swagger spec config
│   │   ├── controllers/
│   │   │   └── authController.js
│   │   ├── middleware/
│   │   │   ├── auth.js        # JWT verification
│   │   │   └── validate.js    # express-validator error handler
│   │   ├── routes/
│   │   │   └── auth.js        # Route definitions + JSDoc
│   │   ├── utils/
│   │   │   └── logger.js      # Winston logger
│   │   └── app.js             # Express app entry point
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── package.json
├── order-service/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── swagger.js
│   │   ├── controllers/
│   │   │   └── orderController.js
│   │   ├── middleware/
│   │   │   ├── auth.js        # Calls User Service /auth/validate
│   │   │   └── validate.js
│   │   ├── routes/
│   │   │   └── orders.js
│   │   ├── utils/
│   │   │   └── logger.js
│   │   └── app.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── package.json
├── docker-compose.yml
├── postman_collection.json
└── README.md
```

---

## Bonus Features Implemented

| Feature         | Details                                                      |
|-----------------|--------------------------------------------------------------|
| Refresh Tokens  | POST /auth/refresh — exchange refresh token for new pair     |
| Rate Limiting   | Auth routes: 30 req/15min · Order routes: 100 req/15min      |
| Logging         | Structured JSON logs via Winston + HTTP logs via Morgan       |
| Swagger Docs    | Full OpenAPI 3.0 docs for both services                      |
| Pagination      | GET /orders supports `page` & `limit` query params           |
| Input Validation| express-validator on all write endpoints                     |
| Health Checks   | Docker HEALTHCHECK + GET /health on both services            |
| Security        | Non-root Docker user, bcrypt cost factor 12, CORS            |

---

## Environment Variables

### user-service

| Variable               | Default                | Description              |
|------------------------|------------------------|--------------------------|
| PORT                   | 3001                   | Server port              |
| DB_HOST                | localhost              | PostgreSQL host          |
| DB_PORT                | 5432                   | PostgreSQL port          |
| DB_NAME                | userdb                 | Database name            |
| DB_USER                | postgres               | Database user            |
| DB_PASSWORD            | postgres               | Database password        |
| JWT_SECRET             | *(required)*           | JWT signing secret       |
| JWT_EXPIRES_IN         | 1h                     | Access token TTL         |
| JWT_REFRESH_SECRET     | *(required)*           | Refresh token secret     |
| JWT_REFRESH_EXPIRES_IN | 7d                     | Refresh token TTL        |

### order-service

| Variable          | Default                    | Description           |
|-------------------|----------------------------|-----------------------|
| PORT              | 3002                       | Server port           |
| DB_HOST           | localhost                  | PostgreSQL host       |
| DB_PORT           | 5432                       | PostgreSQL port       |
| DB_NAME           | orderdb                    | Database name         |
| DB_USER           | postgres                   | Database user         |
| DB_PASSWORD       | postgres                   | Database password     |
| USER_SERVICE_URL  | http://user-service:3001   | User service base URL |
