import os

# Tests never use the developer's .env credentials or database.
os.environ["MEDSYNC_DATABASE_URL"] = (
    "postgresql+psycopg://test:test@localhost:5432/medsync_test"
)
os.environ["MEDSYNC_SECRET_KEY"] = "test-only-secret-not-for-deployment-1234567890"
