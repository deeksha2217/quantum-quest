
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from web3 import Web3

BACKEND_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BACKEND_DIR / ".env")

BLOCKCHAIN_ENABLED = (
    os.getenv("BLOCKCHAIN_ENABLED", "false").lower() == "true"
)

BLOCKCHAIN_RPC_URL = os.getenv("BLOCKCHAIN_RPC_URL")
CONTRACT_ADDRESS = os.getenv("CONTRACT_ADDRESS")
PRIVATE_KEY = os.getenv("ETHEREUM_PRIVATE_KEY")

web3 = None
account = None
fraud_contract = None

if BLOCKCHAIN_ENABLED:
    if not all([BLOCKCHAIN_RPC_URL, CONTRACT_ADDRESS, PRIVATE_KEY]):
        raise RuntimeError(
            "Blockchain configuration is incomplete."
        )

    web3 = Web3(Web3.HTTPProvider(
        BLOCKCHAIN_RPC_URL,
        request_kwargs={"timeout": 30}
    ))

    account = web3.eth.account.from_key(PRIVATE_KEY)

    ABI_PATH = Path(__file__).parent / "fraud_registry_abi.json"

    with open(ABI_PATH, "r", encoding="utf-8") as file:
        contract_data = json.load(file)

    fraud_contract = web3.eth.contract(
        address=Web3.to_checksum_address(CONTRACT_ADDRESS),
        abi=contract_data["abi"]
    )


def is_blockchain_connected():
    if not BLOCKCHAIN_ENABLED or web3 is None:
        return False

    try:
        return web3.is_connected()
    except Exception:
        return False


def record_scan(scanned_input, scan_type, verdict, risk_score):

    if not BLOCKCHAIN_ENABLED:
        raise RuntimeError("Blockchain recording is disabled.")

    if not web3.is_connected():
        raise ConnectionError("Sepolia RPC connection failed.")

    if web3.eth.chain_id != 11155111:
        raise RuntimeError("Connected network is not Ethereum Sepolia.")

    owner = fraud_contract.functions.owner().call()

    if owner.lower() != account.address.lower():
        raise PermissionError(
            "Configured wallet is not the smart contract owner."
        )

    input_hash = Web3.keccak(text=scanned_input)

    function_call = fraud_contract.functions.recordScan(
        input_hash,
        scan_type,
        verdict,
        int(risk_score)
    )

    nonce = web3.eth.get_transaction_count(
        account.address,
        "pending"
    )

    base_gas_price = web3.eth.gas_price
    gas_price = max(
        base_gas_price,
        web3.to_wei(1, "gwei")
    )

    estimated_gas = function_call.estimate_gas({
        "from": account.address
    })

    gas_limit = int(estimated_gas * 1.3)

    transaction = function_call.build_transaction({
        "from": account.address,
        "nonce": nonce,
        "gas": gas_limit,
        "gasPrice": gas_price,
        "chainId": 11155111
    })

    signed_transaction = account.sign_transaction(transaction)

    tx_hash = web3.eth.send_raw_transaction(
        signed_transaction.raw_transaction
    )

    receipt = web3.eth.wait_for_transaction_receipt(
        tx_hash,
        timeout=120
    )

    if receipt.status != 1:
        raise RuntimeError(
            f"Blockchain transaction failed: {tx_hash.hex()}"
        )

    return {
        "transaction_hash": tx_hash.hex(),
        "block_number": receipt.blockNumber,
        "scan_id": fraud_contract.functions.scanCount().call(),
        "input_hash": input_hash.hex()
    }
