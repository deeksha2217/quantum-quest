
import json
from urllib.parse import urlparse, parse_qs

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.scan import ScanHistory
from app.services.upi_detector import detect_upi
from app.blockchain import record_scan

router = APIRouter()


@router.post("/check/qr")
def check_qr(data: dict, db: Session = Depends(get_db)):

    qr_data = data.get("qr_data", "").strip()

    if not qr_data:
        raise HTTPException(
            status_code=400,
            detail="QR data is required."
        )

    try:
        parsed = urlparse(qr_data)

        if parsed.scheme.lower() != "upi" or parsed.netloc.lower() != "pay":
            raise ValueError("Not a UPI payment QR.")

        params = parse_qs(parsed.query)
        upi_id = params.get("pa", [""])[0].strip()

        if not upi_id or "@" not in upi_id:
            raise ValueError("Invalid UPI ID in QR.")

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    # Run UPI detection engine
    result = detect_upi(upi_id)

    # Save QR scan in database
    new_scan = ScanHistory(
        scan_type="QR",
        scanned_input=qr_data,
        verdict=result["verdict"],
        risk_score=result["risk_score"],
        reasons=json.dumps(result["reasons"])
    )

    db.add(new_scan)
    db.commit()
    db.refresh(new_scan)

    # Record QR scan on Ethereum blockchain
    blockchain_result = None
    blockchain_error = None

    try:
        blockchain_result = record_scan(
            scanned_input=qr_data,
            scan_type="QR",
            verdict=result["verdict"],
            risk_score=result["risk_score"]
        )

    except Exception as error:
        blockchain_error = str(error)
        print("Blockchain recording failed:", blockchain_error)

    return {
        "id": new_scan.id,
        "scan_type": "QR",
        "upi_id": upi_id,
        "verdict": result["verdict"],
        "risk_score": result["risk_score"],
        "reasons": result["reasons"],
        "merchant_verified": False,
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
        "message": (
            "QR decoded and UPI ID analyzed. "
            "Merchant identity has not been independently verified."
        )
    }
