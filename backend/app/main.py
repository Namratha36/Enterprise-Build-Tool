from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
import contextlib

from app.api.api import api_router
from app.core.config import settings
from app.db.base_class import Base
from app.db.session import engine

# Import models to ensure they are registered
from app.models.user import User
from app.models.vendor import Vendor
from app.models.invoice import Invoice
from app.models.case import ComplianceCase
from app.models.upload import Upload
from app.models.dashboard import Alert, CaseAction, Approval

@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Configure CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Can be restricted to frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)
