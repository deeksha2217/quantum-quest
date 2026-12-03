
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.scan import ScanHistory

router = APIRouter()


@router.get("/metrics")
def get_metrics(db: Session = Depends(get_db)):
    total_scans = db.query(ScanHistory).count()

    average_risk = db.query(
        func.avg(ScanHistory.risk_score)
    ).scalar()

    scan_types = (
        db.query(
            ScanHistory.scan_type,
            func.count(ScanHistory.id).label("count")
        )
        .group_by(ScanHistory.scan_type)
        .all()
    )

    return {
        "total_scans": total_scans,
        "average_risk_score": round(average_risk or 0, 2),
        "scans_by_type": [
            {
                "scan_type": scan_type,
                "count": count
            }
            for scan_type, count in scan_types
        ]
    }
