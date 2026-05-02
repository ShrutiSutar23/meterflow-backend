"""
Auth Middleware (API Key Authentication)
=========================================
This middleware validates API keys for every incoming request
and attaches user identity to request.state.

Flow:
1. Extract API key from headers
2. Validate against DB (or Redis later)
3. Attach user_id, api_key_id, scopes to request.state
4. Reject request if invalid (401 Unauthorized)

This ensures:
- Rate limiter uses identity safely
- Logger uses identity without DB calls
- Routes trust request.state
"""

#from unittest import result

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse
from backend.models.user_model import User

import hashlib

from backend.config.database import AsyncSessionLocal
from backend.models.apikey_model import APIKey
from sqlalchemy import select


class AuthMiddleware(BaseHTTPMiddleware):
    print("🔥 AUTH MIDDLEWARE HIT")

    async def dispatch(self, request: Request, call_next):

        # ─────────────────────────────────────────────
        # Skip auth for public endpoints
        # ─────────────────────────────────────────────
        # public_paths = {
        #     "/",
        #     "/health",
        #     "/docs",
        #     "/redoc",
        #     "/openapi.json",
        #     "/api/v1/auth/signup",
        #     "/api/v1/auth/login",
        #     "/api/v1/auth/refresh",
        #     "/api/v1/auth/register",
        #     "/api/v1/auth/me",
        # }

        public_paths = {
                "/",
                "/health",
                "/docs",
                "/redoc",
                "/openapi.json",
                "/api/v1/auth/signup",
                "/api/v1/auth/login",
                "/api/v1/auth/refresh",
                "/api/v1/auth/register",
                "/api/v1/auth/me",
                "/api/v1/keys",        
                "/api/v1/keys/",       
            }

        if request.url.path in public_paths:
            return await call_next(request)

        # ─────────────────────────────────────────────
        # Extract API Key
        # Preferred: X-API-Key header
        # ─────────────────────────────────────────────
        #api_key = request.headers.get("X-API-Key")
        api_key = request.headers.get("x-api-key") or request.headers.get("X-API-Key")

        if not api_key:
            return JSONResponse(
                status_code=401,
                content={"detail": "Missing API key"},
            )

        # ─────────────────────────────────────────────
        # Hash API key (never store raw key)
        # ─────────────────────────────────────────────
        key_hash = hashlib.sha256(api_key.encode()).hexdigest()

        # ─────────────────────────────────────────────
        # DB validation
        # ─────────────────────────────────────────────
        async with AsyncSessionLocal() as db:

            result = await db.execute(
                select(APIKey).where(
                    APIKey.key_hash == key_hash,
                    APIKey.is_active == True
                )
            )

            api_key_obj = result.scalar_one_or_none()

            if not api_key_obj:
                return JSONResponse(
                    status_code=401,
                    content={"detail": "Invalid API key"},
                )

            # ─────────────────────────────────────────────
            # Attach identity to request.state
            # (this is key for all downstream middleware)
            # ─────────────────────────────────────────────
            result = await db.execute(
                select(User).where(User.id == api_key_obj.user_id)
            )
            request.state.user = result.scalar_one_or_none()
            request.state.user = api_key_obj.user
            request.state.api_key_id = str(api_key_obj.id)
            request.state.scopes = api_key_obj.scopes or []

            result = await db.execute(
                select(User).where(User.id == api_key_obj.user_id)
                )
            #request.state.user = result.scalar_one_or_none()
            request.state.user = api_key_obj.user  # full User object

        # ─────────────────────────────────────────────
        # Continue request
        # ─────────────────────────────────────────────
        response = await call_next(request)
        return response