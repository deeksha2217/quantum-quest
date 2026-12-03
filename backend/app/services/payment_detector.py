
from datetime import datetime, timezone


def detect_payment(
    payee: str,
    amount: float,
    transaction_time: str,
    is_new_payee: bool
):
    risk_score = 0
    reasons = []

    # Check 1: Large transaction amount
    if amount >= 10000:
        risk_score += 30
        reasons.append({
            "text": "Unusually large transaction amount",
            "impact": "+30"
        })
    elif amount >= 5000:
        risk_score += 15
        reasons.append({
            "text": "Higher-than-usual transaction amount",
            "impact": "+15"
        })

    # Check 2: New payee
    if is_new_payee:
        risk_score += 20
        reasons.append({
            "text": "Payment is being made to a new payee",
            "impact": "+20"
        })

    # Check 3: Transaction outside normal hours
    try:
        parsed_time = datetime.fromisoformat(
            transaction_time.replace("Z", "+00:00")
        )

        if parsed_time.tzinfo is None:
            parsed_time = parsed_time.replace(tzinfo=timezone.utc)

        hour = parsed_time.hour

        if hour < 6 or hour >= 23:
            risk_score += 20
            reasons.append({
                "text": "Transaction occurred during unusual hours",
                "impact": "+20"
            })

    except ValueError:
        reasons.append({
            "text": "Transaction timestamp could not be analysed",
            "impact": "0"
        })

    # Check 4: Suspicious payee keywords
    suspicious_keywords = [
        "lottery", "prize", "refund",
        "reward", "unknown", "claim"
    ]

    for keyword in suspicious_keywords:
        if keyword in payee.lower():
            risk_score += 15
            reasons.append({
                "text": f"Suspicious payee name detected: {keyword}",
                "impact": "+15"
            })

    # Keep score within 0–100
    risk_score = min(risk_score, 100)

    # Determine verdict
    if risk_score >= 70:
        verdict = "suspicious"
    elif risk_score >= 30:
        verdict = "warning"
    else:
        verdict = "safe"

    return {
        "verdict": verdict,
        "risk_score": risk_score,
        "reasons": reasons
    }
