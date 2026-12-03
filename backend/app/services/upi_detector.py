
import re


def detect_upi(upi_id: str):
    risk_score = 0
    reasons = []

    upi_id = upi_id.strip().lower()

    # Check 1: Basic UPI ID format
    upi_pattern = r"^[a-z0-9._-]{2,256}@[a-z0-9]{2,64}$"

    if not re.match(upi_pattern, upi_id):
        risk_score += 40
        reasons.append({
            "text": "UPI ID has an invalid or unusual format",
            "impact": "+40"
        })

    # Check 2: Suspicious keywords
    suspicious_keywords = [
        "refund", "reward", "prize",
        "cashback", "lottery", "winner",
        "claim", "bonus"
    ]

    for keyword in suspicious_keywords:
        if keyword in upi_id:
            risk_score += 15
            reasons.append({
                "text": f"Suspicious keyword detected: {keyword}",
                "impact": "+15"
            })

    # Check 3: Excessive numbers
    username = upi_id.split("@")[0]

    if sum(char.isdigit() for char in username) >= 8:
        risk_score += 15
        reasons.append({
            "text": "UPI ID contains an unusually high number of digits",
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
