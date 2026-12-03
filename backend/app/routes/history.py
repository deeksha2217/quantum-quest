
import json

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.scan import ScanHistory

router = APIRouter()


@router.get("/history")
def get_scan_history(db: Session = Depends(get_db)):
    scans = (
        db.query(ScanHistory)
        .order_by(ScanHistory.created_at.desc())
        .all()
    )

    return [
        {
            "id": scan.id,
            "scan_type": scan.scan_type,
            "scanned_input": scan.scanned_input,
            "verdict": scan.verdict,
            "risk_score": scan.risk_score,
            "reasons": json.loads(scan.reasons) if scan.reasons else [],
            "created_at": scan.created_at
        }
        for scan in scans
    ]
