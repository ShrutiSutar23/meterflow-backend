import asyncio
from datetime import datetime, timezone
from typing import Any

from backend.config.celery_app import celery_app


def _run_async(coro):
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


# ─────────────────────────────────────────────────────────────────────────────
# MAIN TASK
# ─────────────────────────────────────────────────────────────────────────────
@celery_app.task(
    name="tasks.log_tasks.save_request_log",
    bind=True,
    max_retries=3,
    default_retry_delay=10,
    ignore_result=True,
)
def save_request_log(self, log_doc: dict[str, Any]) -> None:
    try:
        _run_async(_save_log_async(log_doc))
    except Exception as exc:
        raise self.retry(exc=exc)


# ─────────────────────────────────────────────────────────────────────────────
# ASYNC WORKER
# ─────────────────────────────────────────────────────────────────────────────
async def _save_log_async(log_doc: dict[str, Any]) -> None:
    from backend.config.database import redis_client, AsyncSessionLocal
    from backend.models.log_model import LOGS_COLLECTION
    from backend.config.settings import settings

    from motor.motor_asyncio import AsyncIOMotorClient
    from sqlalchemy import update
    from backend.models.user_model import User
    from backend.models.apikey_model import APIKey

    # ── 1. MongoDB ────────────────────────────────────────────────────────────
    client = AsyncIOMotorClient(settings.MONGODB_URL)

    # FIX: always use explicit DB name (IMPORTANT)
    db = client[settings.MONGODB_DB_NAME]

    # ensure timestamp is valid
    if isinstance(log_doc.get("timestamp"), str):
        log_doc["timestamp"] = datetime.fromisoformat(log_doc["timestamp"])

    # IMPORTANT FIX: await insert
    result = await db[LOGS_COLLECTION].insert_one(log_doc)
    print("🔥 MONGO INSERT TRIGGERED:", log_doc)
    print("✅ INSERTED ID:", result.inserted_id)

    # ── 2. PostgreSQL counters ────────────────────────────────────────────────
    user_id = log_doc.get("user_id")
    api_key_id = log_doc.get("api_key_id")
    is_billable = log_doc.get("is_billable", True)

    if user_id and is_billable:
        async with AsyncSessionLocal() as session:
            await session.execute(
                update(User)
                .where(User.id == user_id)
                .values(requests_this_month=User.requests_this_month + 1)
            )

            if api_key_id:
                await session.execute(
                    update(APIKey)
                    .where(APIKey.id == api_key_id)
                    .values(
                        total_requests=APIKey.total_requests + 1,
                        last_used_at=datetime.now(timezone.utc),
                    )
                )

            await session.commit()

    # ── 3. Redis counters ─────────────────────────────────────────────────────
    if redis_client and user_id and is_billable:
        billing_month = log_doc.get(
            "billing_month",
            datetime.now(timezone.utc).strftime("%Y-%m"),
        )

        status_code = log_doc.get("status_code", 200)
        is_error = status_code >= 400

        pipe = redis_client.pipeline()

        pipe.incr(f"usage:{user_id}:{billing_month}:total")
        pipe.expire(f"usage:{user_id}:{billing_month}:total", 86400 * 35)

        if is_error:
            pipe.incr(f"usage:{user_id}:{billing_month}:errors")
            pipe.expire(f"usage:{user_id}:{billing_month}:errors", 86400 * 35)

        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        pipe.incr(f"usage:{user_id}:daily:{today}")
        pipe.expire(f"usage:{user_id}:daily:{today}", 86400 * 8)

        await pipe.execute()


# ─────────────────────────────────────────────────────────────────────────────
# BULK INSERT
# ─────────────────────────────────────────────────────────────────────────────
@celery_app.task(
    name="tasks.log_tasks.bulk_save_logs",
    ignore_result=True,
)
def bulk_save_logs(log_docs: list[dict]) -> None:
    _run_async(_bulk_save_async(log_docs))


async def _bulk_save_async(log_docs: list[dict]) -> None:
    from backend.config.database import mongo_db
    from backend.models.log_model import LOGS_COLLECTION

    if mongo_db and log_docs:
        await mongo_db[LOGS_COLLECTION].insert_many(log_docs, ordered=False)