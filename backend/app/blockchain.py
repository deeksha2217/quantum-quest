
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from web3 import Web3


# Load environment variables
BACKEND_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BACKEND_DIR / ".env")


# Blockchain configuration
BLOCKCHAIN_RPC_URL = os.getenv(
    "BLOCKCHAIN_RPC_URL",
    "http://127.0.0.1:8545"
)

CONTRACT_ADDRESS = os.getenv(
    "CONTRACT_ADDRESS",
    "0x5FbDB2315678afecb367f032d93F642f64180aa3"
)

PRIVATE_KEY = os.getenv("ETHEREUM_PRIVATE_KEY")

web3 = Web3(Web3.HTTPProvider(BLOCKCHAIN_RPC_URL))

account = (
    web3.eth.account.from_key(PRIVATE_KEY)
    if PRIVATE_KEY
    else None
)


# Load smart contract ABI
ABI_PATH = Path(__file__).parent / "fraud_registry_abi.json"

with open(ABI_PATH, "r", encoding="utf-8") as file:
    contract_data = json.load(file)

fraud_contract = web3.eth.contract(
    address=Web3.to_checksum_address(CONTRACT_ADDRESS),
    abi=contract_data["abi"]
)


def is_blockchain_connected():
    return web3.is_connected()


def record_scan(scanned_input, scan_type, verdict, risk_score):

    if not web3.is_connected():
        raise ConnectionError("Ethereum blockchain is unavailable.")

    if account is None:
        raise RuntimeError(
            "ETHEREUM_PRIVATE_KEY is missing from environment variables."
        )

    input_hash = Web3.keccak(text=scanned_input)

    transaction = fraud_contract.functions.recordScan(
        input_hash,
        scan_type,
        verdict,
        int(risk_score)
    ).build_transaction({
        "from": account.address,
        "nonce": web3.eth.get_transaction_count(account.address),
        "gas": 300000,
        "gasPrice": web3.eth.gas_price,
        "chainId": web3.eth.chain_id
    })

    signed_transaction = account.sign_transaction(transaction)

    tx_hash = web3.eth.send_raw_transaction(
        signed_transaction.raw_transaction
    )

    receipt = web3.eth.wait_for_transaction_receipt(tx_hash)

    return {
        "transaction_hash": tx_hash.hex(),
        "block_number": receipt.blockNumber,
        "scan_id": fraud_contract.functions.scanCount().call(),
        "input_hash": input_hash.hex()
    }
