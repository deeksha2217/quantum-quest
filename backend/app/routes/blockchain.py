
from fastapi import APIRouter, HTTPException
from web3 import Web3

from app.blockchain import (
    web3,
    fraud_contract,
    CONTRACT_ADDRESS,
    is_blockchain_connected
)

router = APIRouter()


@router.get("/blockchain/status")
def blockchain_status():
    connected = is_blockchain_connected()

    return {
        "connected": connected,
        "network": "Local Ethereum (Hardhat)",
        "contract_address": CONTRACT_ADDRESS,
        "latest_block": web3.eth.block_number if connected else None,
        "total_scans": (
            fraud_contract.functions.scanCount().call()
            if connected else 0
        )
    }


@router.get("/blockchain/scan/{scan_id}")
def get_blockchain_scan(scan_id: int):

    if not is_blockchain_connected():
        raise HTTPException(
            status_code=503,
            detail="Blockchain is unavailable."
        )

    try:
        record = fraud_contract.functions.getScan(scan_id).call()

        return {
            "scan_id": scan_id,
            "input_hash": Web3.to_hex(record[0]),
            "scan_type": record[1],
            "verdict": record[2],
            "risk_score": record[3],
            "timestamp": record[4]
        }

    except Exception:
        raise HTTPException(
            status_code=404,
            detail="Blockchain record not found."
        )
