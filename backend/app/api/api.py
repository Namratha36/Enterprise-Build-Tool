from fastapi import APIRouter
from app.api.endpoints import (
    health, auth, uploads, reconciliation, copilot,
    dashboard, vendors, cases, invoices, actions, alerts, approvals, reports
)

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(uploads.router, prefix="/uploads", tags=["uploads"])
api_router.include_router(reconciliation.router, prefix="/reconciliation", tags=["reconciliation"])
api_router.include_router(copilot.router, prefix="/copilot", tags=["copilot"])
api_router.include_router(dashboard.router, tags=["dashboard"])
api_router.include_router(vendors.router, prefix="/vendors", tags=["vendors"])
api_router.include_router(cases.router, prefix="/cases", tags=["cases"])
api_router.include_router(invoices.router, prefix="/invoices", tags=["invoices"])
api_router.include_router(actions.router, prefix="/actions", tags=["actions"])
api_router.include_router(alerts.router, prefix="/alerts", tags=["alerts"])
api_router.include_router(approvals.router, prefix="/approvals", tags=["approvals"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
