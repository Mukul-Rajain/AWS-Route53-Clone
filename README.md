# AWS Route53 Console Clone

A functional clone of the AWS Route53 web application with a 1:1 UI/UX match using [Cloudscape Design System](https://cloudscape.design/).

## Live Demo

- **App**: https://aws-route53-clone-chi.vercel.app (login: `admin` / `admin`)
- **API**: https://aws-route53-clone-api.onrender.com/docs

> The backend is hosted on Render's free tier, which spins down after inactivity — the first request after idle may take ~30-60s to wake up.

## Tech Stack

| Layer    | Technology                                  |
|----------|---------------------------------------------|
| Frontend | Next.js 14+ (App Router, TypeScript)        |
| UI       | `@cloudscape-design/components`             |
| Backend  | FastAPI (Python 3.10+)                      |
| Database | SQLite (via SQLModel)                       |

## Features

- **Hosted Zones** — Full CRUD with search, pagination, and export-to-JSON
- **DNS Records** — Full CRUD for A, AAAA, CNAME, TXT, MX, NS, PTR, SRV, CAA
- **Bulk Operations** — Multi-select and bulk delete for DNS records
- **Dark Mode** — Toggle via top navigation
- **Mock Auth** — Session-based login/logout
- **Placeholder Pages** — Dashboard, Traffic Policies, Health Checks, Resolver, Profiles

### Not implemented (bonus scope)

- BIND zone file import
- BIND-format export (JSON export is supported)
- Keyboard shortcuts

### Known limitations

- Auth is intentionally mocked per the assignment scope: a single seeded user, plaintext password comparison, and a non-expiring session token — not suitable for production use.
- Search/filter/pagination on hosted zones and DNS records happen client-side against the full fetched dataset, not via server-side query params (though the backend does accept `?search=` and `?type=`).
- `type` on DNS records is validated in the frontend form only; the backend accepts any string.

## Architecture Overview

```
┌─────────────────────┐        HTTPS / JSON         ┌──────────────────────┐
│   Next.js Frontend   │ ───────────────────────────▶ │   FastAPI Backend    │
│  (App Router, React) │ ◀─────────────────────────── │                       │
│  Cloudscape UI Kit    │      Bearer <token>          │  Routers:             │
└──────────┬───────────┘                              │   /api/auth           │
           │                                           │   /api/hosted-zones   │
           │ localStorage                              │   /api/.../records    │
           │  - awsThemeMode                            └──────────┬────────────┘
           │  - session token                                       │
           ▼                                                        ▼
   Browser persistence                                     ┌──────────────────┐
                                                              │  SQLite (SQLModel) │
                                                              │  backend/route53.db│
                                                              └──────────────────┘
```

- **Frontend**: Next.js (App Router) with TypeScript, styled entirely with `@cloudscape-design/components` to match the real AWS console. Pages live under `frontend/src/app`; each route is wrapped by `AppShell.tsx`, which renders the persistent top navigation, collapsible side navigation, and breadcrumb bar (mirroring Route53's own chrome). A thin API client (`frontend/src/lib/api.ts`) wraps `fetch` calls to the backend and attaches the bearer token from `localStorage`.
- **State management**: No global state library — auth state lives in a React context (`useAuth.tsx`) backed by `localStorage`, theme state lives in another context (`CloudscapeProvider.tsx`), and page-level data (hosted zones, DNS records) is fetched with local `useState`/`useEffect` inside each page/table component. Cross-cutting notifications (success/error toasts) go through a `NotificationProvider` context rendered as a Cloudscape `Flashbar`.
- **Backend**: FastAPI app (`backend/app/main.py`) exposing three routers — `auth`, `hosted_zones`, `dns_records` — all mounted under `/api`. Hosted-zone and DNS-record routes are gated behind a `require_auth` dependency that validates the `Authorization: Bearer <token>` header against the `session_token` stored on the `User` row.
- **Auth flow (mocked, per assignment spec)**: `POST /api/auth/login` checks the submitted username/password against the single seeded `admin`/`admin` user, generates a `uuid4()` token, and persists it directly on that user's row as `session_token`. The frontend stores this token in `localStorage` and sends it as a bearer token on every subsequent request. `POST /api/auth/logout` clears the stored token server-side. There's no expiry — the mock session is valid until logout, which is intentionally simple since real IAM/Cognito-style auth is out of scope.
- **Persistence**: SQLite via SQLModel (`backend/app/database.py`), with tables created automatically on startup (`SQLModel.metadata.create_all`). No migration tooling — acceptable for this project's scope, since the schema is small and stable.
- **Data flow example (create a DNS record)**: user submits `CreateRecordForm` → `api.ts` POSTs to `/api/hosted-zones/{zoneId}/records` with the bearer token → backend validates auth, inserts a `DnsRecord` row, increments the parent zone's `record_count` → frontend refetches the record list and shows a success `Flashbar` notification.

## Database Schema

Three tables, defined with SQLModel in `backend/app/models.py`:

### `user`
| Column          | Type              | Notes                                      |
|-----------------|-------------------|---------------------------------------------|
| `id`            | `int` (PK)        | Autoincrement                                |
| `username`      | `str` (unique)    | Indexed                                      |
| `password`      | `str`             | Plaintext — mocked auth only, not for production |
| `session_token` | `str`, nullable   | Current bearer token, or `null` when logged out |

### `hostedzone`
| Column         | Type   | Notes                                                        |
|----------------|--------|----------------------------------------------------------------|
| `id`           | `str` (PK) | Format `/hostedzone/Z{12-char random alnum}`, generated server-side |
| `name`         | `str`  | Domain name, e.g. `example.com`                                |
| `type`         | `str`  | `"Public"` or `"Private"`                                       |
| `record_count` | `int`  | Denormalized counter, kept in sync on record create/delete       |
| `comment`      | `str`, nullable | Optional description                                    |
| `created_at`   | `str`  | ISO-8601 timestamp                                              |
| `updated_at`   | `str`  | ISO-8601 timestamp                                              |

### `dnsrecord`
| Column           | Type   | Notes                                                    |
|------------------|--------|-------------------------------------------------------------|
| `id`             | `str` (PK) | `uuid4()`                                                |
| `zone_id`        | `str` (FK → `hostedzone.id`) | Parent zone                             |
| `name`           | `str`  | Record name, e.g. `www.example.com`                          |
| `type`           | `str`  | One of `A`, `AAAA`, `CNAME`, `TXT`, `MX`, `NS`, `PTR`, `SRV`, `CAA` (enforced in the frontend form) |
| `value`          | `str`  | Record value (IP, hostname, text, etc.)                      |
| `ttl`            | `int`  | Time-to-live in seconds, default `300`                       |
| `routing_policy` | `str`  | Default `"Simple"` (weighted/latency/failover policies are not implemented) |
| `created_at`     | `str`  | ISO-8601 timestamp                                            |
| `updated_at`     | `str`  | ISO-8601 timestamp                                            |

**Relationships**: `hostedzone` 1 → N `dnsrecord` via `dnsrecord.zone_id`. Deleting a hosted zone cascades to delete its records (enforced in application code, not a DB-level `ON DELETE CASCADE`).

## Quick Start

### Prerequisites

- **Python 3.10+** and **pip**
- **Node.js 18+** and **npm**

### 1. Start the Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Swagger docs at `http://localhost:8000/docs`.

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

### 3. Login

Use the default credentials:

| Field    | Value   |
|----------|---------|
| Username | `admin` |
| Password | `admin` |

## API Endpoints

### Auth
| Method | Endpoint           | Description        |
|--------|--------------------|--------------------|
| POST   | `/api/auth/login`  | Login              |
| POST   | `/api/auth/logout` | Logout             |
| GET    | `/api/auth/me`     | Get current user   |

### Hosted Zones
| Method | Endpoint                            | Description          |
|--------|-------------------------------------|----------------------|
| GET    | `/api/hosted-zones`                 | List all zones       |
| GET    | `/api/hosted-zones/{id}`            | Get zone by ID       |
| POST   | `/api/hosted-zones`                 | Create zone          |
| PUT    | `/api/hosted-zones/{id}`            | Update zone          |
| DELETE | `/api/hosted-zones/{id}`            | Delete zone          |
| GET    | `/api/hosted-zones/{id}/export`     | Export zone as JSON  |

### DNS Records
| Method | Endpoint                                          | Description         |
|--------|---------------------------------------------------|---------------------|
| GET    | `/api/hosted-zones/{id}/records`                  | List records        |
| GET    | `/api/hosted-zones/{id}/records/{rid}`            | Get record          |
| POST   | `/api/hosted-zones/{id}/records`                  | Create record       |
| PUT    | `/api/hosted-zones/{id}/records/{rid}`            | Update record       |
| DELETE | `/api/hosted-zones/{id}/records/{rid}`            | Delete record       |
| POST   | `/api/hosted-zones/{id}/records/bulk-delete`      | Bulk delete records |

## Project Structure

```
AWS-Route53-Clone/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app entry point
│   │   ├── database.py      # SQLite connection
│   │   ├── models.py        # SQLModel ORM models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── auth.py          # Auth routes
│   │   ├── utils.py         # Helpers
│   │   └── routes/
│   │       ├── hosted_zones.py
│   │       └── dns_records.py
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── app/             # Next.js pages
│       ├── components/      # Cloudscape UI components
│       ├── hooks/           # React hooks
│       └── lib/             # API client & types
└── README.md
```

## License

MIT
