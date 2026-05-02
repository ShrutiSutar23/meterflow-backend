# ⚡ MeterFlow — Usage-Based API Billing Platform

A production-grade SaaS backend modeled after Stripe, Twilio, and AWS APIs.

---

## 🗂️ Full Folder Structure

```
meterflow/
├── docker-compose.yml              # PostgreSQL + MongoDB + Redis
│
├── backend/
│   ├── main.py                     # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example                # Copy to .env and fill in values
│   │
│   ├── config/
│   │   ├── settings.py             # All env vars (Pydantic Settings)
│   │   ├── database.py             # DB connections (PG + Mongo + Redis)
│   │   └── celery_app.py           # Celery + scheduled tasks config
│   │
│   ├── models/                     # Database table/document definitions
│   │   ├── user_model.py           # PostgreSQL: users table
│   │   ├── apikey_model.py         # PostgreSQL: api_keys table
│   │   ├── billing_model.py        # PostgreSQL: usage_records, invoices
│   │   └── log_model.py            # MongoDB: api_request_logs collection
│   │
│   ├── services/                   # Business logic (no HTTP here)
│   │   ├── auth_service.py         # bcrypt + JWT tokens
│   │   ├── apikey_service.py       # Key generation + SHA-256 hashing
│   │   ├── billing_service.py      # Bill calculation + invoice generation
│   │   ├── logging_service.py      # MongoDB log queries
│   │   └── analytics_service.py   # Aggregation pipelines + percentiles
│   │
│   ├── routes/                     # HTTP endpoint handlers
│   │   ├── auth_routes.py          # /auth/signup, /login, /refresh, /me
│   │   ├── apikey_routes.py        # /keys/ CRUD
│   │   ├── user_routes.py          # /users/ (RBAC protected)
│   │   ├── billing_routes.py       # /billing/summary, /invoices, /plans
│   │   └── analytics_routes.py    # /analytics/dashboard, /logs
│   │
│   ├── middleware/
│   │   ├── rate_limiter.py         # Redis fixed-window rate limiting
│   │   └── request_logger.py       # Intercept + log every request
│   │
│   ├── controllers/
│   │   └── schemas.py              # Pydantic request/response schemas
│   │
│   ├── tasks/                      # Celery background workers
│   │   ├── log_tasks.py            # Async log writing to MongoDB
│   │   ├── billing_tasks.py        # Monthly invoice cron jobs
│   │   └── metric_tasks.py         # Hourly metrics aggregation
│   │
│   └── utils/
│       └── dependencies.py         # JWT + RBAC dependency injections
│
└── frontend/
    ├── package.json
    └── src/
        ├── App.jsx                 # Router + sidebar layout
        ├── services/
        │   └── api.js              # Axios + auto token refresh
        ├── store/
        │   └── authStore.js        # Zustand global auth state
        └── pages/
            ├── Login.jsx           # Login + Signup pages
            ├── Dashboard.jsx       # Charts + KPIs
            └── APIKeys.jsx         # Key management UI
```

---

## 🚀 Setup (5 minutes)

### 1. Start databases
```bash
docker-compose up -d
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Fill in your secrets
uvicorn main:app --reload
```

### 3. Start Celery workers (separate terminals)
```bash
# Worker: processes background tasks
celery -A config.celery_app worker --loglevel=info

# Scheduler: runs cron jobs
celery -A config.celery_app beat --loglevel=info
```

### 4. Frontend setup
```bash
cd frontend
npm install
npm run dev
```

### 5. Verify everything works
- Backend API:    http://localhost:8000
- Swagger UI:     http://localhost:8000/docs
- Health check:   http://localhost:8000/health
- Frontend:       http://localhost:5173
- Redis GUI:      http://localhost:8081

---

## 🧪 Quick Postman Test Sequence

```
1. POST /api/v1/auth/signup      → Register
2. POST /api/v1/auth/login       → Get tokens
3. GET  /api/v1/auth/me          → Header: Bearer <token>
4. POST /api/v1/keys/            → Create API key (save full_key!)
5. GET  /api/v1/keys/            → List keys (prefix only)
6. GET  /api/v1/billing/summary  → Current usage + bill
7. GET  /api/v1/analytics/dashboard → All charts data
8. GET  /api/v1/logs             → Request history
```

---

## 📅 Day-by-Day Build Plan

| Day   | Feature                          | Status |
|-------|----------------------------------|--------|
| 1–2   | Auth, JWT, API Keys, Rate Limit  | ✅ Done |
| 3     | Request Logging + Celery Tasks   | ✅ Done |
| 4     | Billing Engine + Invoices        | ✅ Done |
| 5     | Analytics API + Latency/Errors   | ✅ Done |
| 6–7   | React Frontend (full UI)         | ✅ Done |
| 8     | Stripe Payment Integration       | 🔜 Next |
| 9     | Webhooks + Email Alerts          | 🔜 Next |
| 10    | Multi-tenancy + Organizations    | 🔜 Next |

---

## 🎓 Key Interview Concepts

| Topic               | Our Implementation                            |
|---------------------|-----------------------------------------------|
| JWT Auth            | HS256 signed, access(1hr) + refresh(7d)       |
| Password Security   | bcrypt with auto-salt, never store plaintext  |
| API Key Security    | SHA-256 hash stored, full key shown once      |
| Rate Limiting       | Fixed Window in Redis (INCR + EXPIRE)         |
| Async Logging       | Celery fire-and-forget, never blocks request  |
| p99 Latency         | MongoDB $percentile aggregation pipeline      |
| Usage-Based Billing | Per-request metering + monthly aggregation    |
| Connection Pooling  | SQLAlchemy pool_size=10, max_overflow=20      |
| RBAC                | Enum roles + FastAPI dependency injection     |
| MongoDB Indexes     | Compound + TTL for 90-day auto-expiry         |
