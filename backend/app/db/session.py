from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

if not settings.async_database_url:
    logger.warning("DATABASE_URL is not set. Database operations will fail.")
    engine = None
    AsyncSessionLocal = None
else:
    engine = create_async_engine(
        settings.async_database_url,
        pool_pre_ping=True,
        echo=False,
        connect_args={
            "prepared_statement_cache_size": 0,
            "statement_cache_size": 0,
        },
    )
    AsyncSessionLocal = async_sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )

async def get_db():
    if not AsyncSessionLocal:
        raise RuntimeError("Database is not configured. Please set DATABASE_URL.")
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
