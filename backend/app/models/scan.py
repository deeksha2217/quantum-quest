
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database import Base


class ScanHistory(Base):
    __tablename__ = "scan_history"

    id = Column(Integer, primary_key=True, index=True)
    scan_type = Column(String(50), nullable=False)
    scanned_input = Column(Text, nullable=False)
    verdict = Column(String(30), nullable=False)
    risk_score = Column(Integer, nullable=False)
    reasons = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ScanFeedback(Base):
    __tablename__ = "scan_feedback"

    id = Column(Integer, primary_key=True, index=True)
    scanned_input = Column(Text, nullable=False)
    verdict = Column(String(30), nullable=False)
    rating = Column(Integer, nullable=False)
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
