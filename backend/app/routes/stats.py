
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.scan import ScanHistory

router = APIRouter()


@router.get("/stats")
def get_statistics(db: Session = Depends(get_db)):

    total_scans = db.query(ScanHistory).count()

    safe_scans = db.query(ScanHistory).filter(
        func.lower(ScanHistory.verdict).in_(["safe", "genuine"])
    ).count()

    high_risk_scans = db.query(ScanHistory).filter(
        (ScanHistory.risk_score >= 70) |
        (func.lower(ScanHistory.verdict) == "fraud")
    ).count()

    suspicious_scans = db.query(ScanHistory).filter(
        func.lower(ScanHistory.verdict).in_(["warning", "suspicious"]),
        ScanHistory.risk_score < 70
    ).count()

    other_scans = max(
        0,
        total_scans - safe_scans - high_risk_scans - suspicious_scans
    )

    return {
        "total_scans": total_scans,
        "safe_scans": safe_scans,
        "suspicious_scans": suspicious_scans,
        "high_risk_scans": high_risk_scans,
        "other_scans": other_scans
    }
