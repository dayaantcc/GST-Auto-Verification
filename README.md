# GST Auto Verification

A full-stack web application that verifies Indian GST Identification Numbers (GSTINs) in real time and automatically fills in the registered business details.

---

## Overview

Collecting business details by hand is slow and error-prone. This project removes that step. The user enters a 15-character GSTIN, and the application:

1. **Validates** the number on the client and again on the server. It checks the format, the state code and the checksum.
2. **Looks up** the registration, first in a PostgreSQL cache and then in an external GST API if there is no fresh cached copy.
3. **Displays** the legal name, trade name, state, PAN, registration status and registered address.
4. **Warns** the user when the registration is cancelled, suspended or inactive.

Verified records are cached for 24 hours. This keeps repeat lookups fast and reduces calls to the paid external API.

### Verification flow

```
User enters 15-character GSTIN
        │
        ▼
Client-side validation (format, state code, checksum)
        │   POST /api/gst/verify
        ▼
Server-side validation
        │
        ▼
Fresh record in PostgreSQL? ──yes──► return cached record
        │ no
        ▼
Fetch from external GST API (5 s timeout)
        │
        ▼
Upsert into PostgreSQL (valid for 24 h) ──► return record
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, TanStack React Query, Axios |
| **Backend** | Node.js, Express 5, Axios, Helmet, CORS, dotenv |
| **Database** | PostgreSQL (`pg` driver, connection pooling) |
| **Tooling** | ESLint, typescript-eslint, Nodemon |

### Architecture

The backend follows a layered structure, so each file has one job:

```
backend/src/
├── routes/        URL to controller mapping
├── controllers/   HTTP request and response handling
├── services/      Business logic (validate, check cache, call API, save)
├── models/        SQL queries (parameterized)
├── providers/     External GST API client
├── validators/    GSTIN format, state code and checksum rules
└── config/        Database connection pool
```

---

## Getting Started

### Prerequisites

- Node.js 18 or later
- PostgreSQL 13 or later
- An API key for your GST data provider

### 1. Clone and set up the database

```bash
git clone <repository-url>
cd "GST Auto Verification"

createdb gst_verification
psql gst_verification -f backend/schema.sql
```

### 2. Run the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=3000

DB_USER=postgres
DB_HOST=localhost
DB_NAME=gst_verification
DB_PASSWORD=your_password
DB_PORT=5432

GST_API_BASE_URL=https://your-gst-provider.example.com
GSTIN_API_KEY=your_api_key
```

Start the server:

```bash
npm run dev      # development, auto-restarts on changes
npm start        # production
```

The API runs at `http://localhost:3000`.

### 3. Run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`. In development, Vite proxies `/api` requests to the backend on port 3000, so no extra configuration is needed.

To use a different API URL, create `frontend/.env`:

```env
VITE_API_BASE_URL=https://your-api.example.com/api
```

### 4. Try it

Open the app and enter a valid GSTIN. Verification starts automatically after the 15th character.

### Production build

```bash
cd frontend
npm run build      # outputs to frontend/dist
npm run preview    # serve the build locally
```

---

## API Reference

### `POST /api/gst/verify`

**Request**

```json
{ "gstin": "24AAAGM0289C1ZP" }
```

**Response `200`**

```json
{
  "source": "external_api",
  "data": {
    "gstin": "24AAAGM0289C1ZP",
    "legal_name": "…",
    "trade_name": "…",
    "status": "Active",
    "state_code": "24",
    "address": "…"
  }
}
```

`source` is `"cache"` when the record came from the database and `"external_api"` when it was fetched live.

**Errors** are returned as `{ "error": "message" }`:

| Status | Meaning |
|---|---|
| `400` | GSTIN missing, malformed, unknown state code, or checksum failed |
| `404` | GSTIN not found at the provider |
| `429` | Provider rate limit reached |
| `502` | Provider unreachable or authentication failed |
| `500` | Unexpected server error |

---

## Scripts

| Directory | Command | Description |
|---|---|---|
| `backend` | `npm run dev` | Start with Nodemon |
| `backend` | `npm start` | Start with Node |
| `frontend` | `npm run dev` | Start the Vite dev server |
| `frontend` | `npm run build` | Type-check and create a production build |
| `frontend` | `npm run lint` | Run ESLint |
| `frontend` | `npm run preview` | Preview the production build |

---

## Security

- Secrets live in `.env` files, which are excluded from version control.
- The provider API key is used only on the server and never reaches the browser.
- All database access uses parameterized queries.
- Helmet sets secure HTTP headers.
- Before deploying, restrict CORS to your frontend origin and add rate limiting.
