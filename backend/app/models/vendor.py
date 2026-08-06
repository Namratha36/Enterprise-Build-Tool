from sqlalchemy import Column, Integer, String, Float, Enum, DateTime
from sqlalchemy.sql import func
from app.db.base_class import Base
import enum

class VendorStatus(str, enum.Enum):
    compliant = "compliant"
    at_risk = "at_risk"
    high_risk = "high_risk"

class Vendor(Base):
    __tablename__ = "vendors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    gstin = Column(String, nullable=False, unique=True, index=True)
    risk_score = Column(Integer, nullable=False, default=0)
    compliance_score = Column(Integer, nullable=False, default=100)
    historical_behavior = Column(String, nullable=False, default="Good")
    recovery_probability = Column(Integer, nullable=False, default=100)
    avg_response_time_days = Column(Float, nullable=False, default=0.0)
    status = Column(Enum(VendorStatus), nullable=False, default=VendorStatus.compliant)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
