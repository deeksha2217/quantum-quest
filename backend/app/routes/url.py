
import json

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.scan import ScanHistory
from app.schemas.scan import URLScanRequest
from app.services.url_detector import detect_url
from app.blockchain import record_scan

router = APIRouter()


@router.post("/check/url")
def check_url(data: URLScanRequest, db: Session = Depends(get_db)):
    url = str(data.url)

    # Run URL detection engine
    result = detect_url(url)

    verdict = result["verdict"]
    risk_score = result["risk_score"]
    reasons = result["reasons"]

    # Save detection result in database
    new_scan = ScanHistory(
        scan_type="URL",
        scanned_input=url,
        verdict=verdict,
        risk_score=risk_score,
        reasons=json.dumps(reasons)
    )

    db.add(new_scan)
    db.commit()
    db.refresh(new_scan)

    # Record scan on Ethereum blockchain
    blockchain_result = None
    blockchain_error = None

    try:
        blockchain_result = record_scan(
            scanned_input=url,
            scan_type="URL",
            verdict=verdict,
            risk_score=risk_score
        )

    except Exception as error:
        blockchain_error = str(error)
        print("Blockchain recording failed:", blockchain_error)

    return {
        "id": new_scan.id,
        "verdict": verdict,
        "risk_score": risk_score,
        "reasons": reasons,
        "blockchain": {
            "recorded": blockchain_result is not None,
            "transaction_hash": (
                blockchain_result["transaction_hash"]
                if blockchain_result else None
            ),
            "block_number": (
                blockchain_result["block_number"]
                if blockchain_result else None
            ),
            "blockchain_scan_id": (
                blockchain_result["scan_id"]
                if blockchain_result else None
            ),
            "input_hash": (
                blockchain_result["input_hash"]
                if blockchain_result else None
            ),
            "error": blockchain_error
        },
        "details": {
            "summary": "URL analysis completed successfully.",
            "is_mock": False
        }
    }
