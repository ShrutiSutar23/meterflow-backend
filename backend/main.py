# backend/main.py
"""
MeterFlow - Main FastAPI Application Entry Point
=================================================
Updated with fixed Middleware stack for Login flow.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from backend.config.database import connect_db, disconnect_db
from backend.routes import auth_routes, apikey_routes, user_routes
from backend.routes.billing_routes import router as billing_router
from backend.routes.analytics_routes import router as analytics_router
from backend.middleware.rate_limiter import RateLimitMiddleware
from backend.middleware.request_logger import RequestLoggerMiddleware
from backend.middleware.auth_middleware import AuthMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: connect DBs, create indexes. Shutdown: disconnect."""
    await connect_db()

    # Create MongoDB indexes on startup
    from backend.config.database import mongo_db
    if mongo_db is not None:
        from backend.services.logging_service import ensure_indexes
        await ensure_indexes(mongo_db)

    yield
    await disconnect_db()

app = FastAPI(
    title="MeterFlow API",
    description="Usage-Based API Billing Platform",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── Middleware Stack (ORDER MATTERS) ──────────────────────────────────────────
# Request flow: Client → CORS → Logger → RateLimit → Auth → Route

# 1. CORS: Sirf EK baar, saare parameters ke sath
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"], # Vite port[cite: 1]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Logger: Har request ko record karne ke liye
app.add_middleware(RequestLoggerMiddleware)

# 3. Rate Limiter: (Optional, debug ke liye abhi comment kar sakte ho)
# app.add_middleware(RateLimitMiddleware)

# 4. Auth Middleware: 
# IMPORTANT: Agar login fail ho raha hai, toh check karo ki ye 
# middleware '/api/v1/auth/login' ko allow kar raha hai ya nahi.
app.add_middleware(AuthMiddleware)

# ── Routes ────────────────────────────────────────────────────────────────────
app.include_router(auth_routes.router,   prefix="/api/v1/auth",     tags=["Authentication"])
app.include_router(apikey_routes.router,   prefix="/api/v1/keys",     tags=["API Keys"])
app.include_router(user_routes.router,     prefix="/api/v1/users",    tags=["Users"])
app.include_router(billing_router,         prefix="/api/v1/billing",  tags=["Billing"])
app.include_router(analytics_router,       prefix="/api/v1",          tags=["Analytics"])

@app.get("/health", tags=["System"])
async def health_check():
    from backend.config.database import redis_client, mongo_db
    from datetime import datetime, timezone

    checks = {"redis": False, "mongodb": False, "postgresql": False}

    try:
        if redis_client:
            await redis_client.ping()
            checks["redis"] = True
    except Exception: pass

    try:
        if mongo_db:
            await mongo_db.command("ping")
            checks["mongodb"] = True
    except Exception: pass

    try:
        from backend.config.database import pg_engine
        async with pg_engine.connect() as conn:
            from sqlalchemy import text
            await conn.execute(text("SELECT 1"))
            checks["postgresql"] = True
    except Exception: pass

    all_healthy = all(checks.values())
    return {
        "status": "healthy" if all_healthy else "degraded",
        "service": "MeterFlow API",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "dependencies": checks,
    }

@app.get("/", tags=["System"])
async def root():
    return {
        "service": "MeterFlow",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
    }