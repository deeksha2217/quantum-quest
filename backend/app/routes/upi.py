
import json

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.scan import ScanHistory
from app.schemas.scan import UPIScanRequest
from app.services.upi_detector import detect_upi
from app.blockchain import record_scan

router = APIRouter()


@router.post("/check/upi")
def check_upi(data: UPIScanRequest, db: Session = Depends(get_db)):
    upi_id = data.upi_id.strip()

    # Run UPI detection engine
    result = detect_upi(upi_id)

    verdict = result["verdict"]
    risk_score = result["risk_score"]
    reasons = result["reasons"]

    # Save scan result in database
    new_scan = ScanHistory(
        scan_type="UPI",
        scanned_input=upi_id,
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
            scanned_input=upi_id,
            scan_type="UPI",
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
            "summary": "UPI ID analysis completed successfully.",
            "is_mock": False
        }
    }
