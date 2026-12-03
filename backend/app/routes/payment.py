
import json

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.scan import ScanHistory
from app.schemas.scan import PaymentScanRequest
from app.services.payment_detector import detect_payment
from app.blockchain import record_scan

router = APIRouter()


@router.post("/check/payment")
def check_payment(
    data: PaymentScanRequest,
    db: Session = Depends(get_db)
):
    payee = data.payee.strip()

    transaction_time = (
        data.time.isoformat()
        if hasattr(data.time, "isoformat")
        else str(data.time)
    )

    # Run payment detection engine
    result = detect_payment(
        payee=payee,
        amount=data.amount,
        transaction_time=transaction_time,
        is_new_payee=data.is_new_payee
    )

    verdict = result["verdict"]
    risk_score = result["risk_score"]
    reasons = result["reasons"]

    # Save scan result in database
    new_scan = ScanHistory(
        scan_type="PAYMENT",
        scanned_input=payee,
        verdict=verdict,
        risk_score=risk_score,
        reasons=json.dumps(reasons)
    )

    db.add(new_scan)
    db.commit()
    db.refresh(new_scan)

    # Prepare complete payment details for blockchain hashing
    payment_data = json.dumps(
        {
            "payee": payee,
            "amount": str(data.amount),
            "transaction_time": transaction_time,
            "is_new_payee": data.is_new_payee
        },
        sort_keys=True,
        separators=(",", ":")
    )

    # Record payment scan on Ethereum blockchain
    blockchain_result = None
    blockchain_error = None

    try:
        blockchain_result = record_scan(
            scanned_input=payment_data,
            scan_type="PAYMENT",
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
        "details": {
            "summary": "Payment analysis completed successfully.",
            "is_mock": False
        },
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
        }
    }
