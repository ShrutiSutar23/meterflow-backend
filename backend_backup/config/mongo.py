from motor.motor_asyncio import AsyncIOMotorClient

# Mongo connection URL (same as your project)
MONGO_URL = "mongodb://localhost:27017"

# Create client
client = AsyncIOMotorClient(MONGO_URL)

# Database name
db = client["meterflow_db"]

# ✅ Collection for usage tracking
usage_collection = db["usage"]