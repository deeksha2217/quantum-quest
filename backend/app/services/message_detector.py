
import re


def detect_message(message: str):
    risk_score = 0
    reasons = []
    message_lower = message.lower()

    # Check 1: Urgency and threatening language
    urgency_keywords = [
        "urgent", "immediately", "act now",
        "account blocked", "account suspended",
        "expires today", "final warning"
    ]

    for keyword in urgency_keywords:
        if keyword in message_lower:
            risk_score += 15
            reasons.append({
                "text": f"Urgency or threatening phrase detected: {keyword}",
                "impact": "+15"
            })

    # Check 2: Requests for sensitive information
    sensitive_keywords = [
        "password", "otp", "pin", "cvv",
        "bank details", "card details", "verify your account"
    ]

    for keyword in sensitive_keywords:
        if keyword in message_lower:
            risk_score += 20
            reasons.append({
                "text": f"Sensitive information request detected: {keyword}",
                "impact": "+20"
            })

    # Check 3: Suspicious links
    urls = re.findall(r"https?://\S+|www\.\S+", message_lower)

    if urls:
        risk_score += 20
        reasons.append({
            "text": "Message contains an external link",
            "impact": "+20"
        })

    # Check 4: Financial reward or prize claims
    reward_keywords = [
        "won a prize", "claim your reward",
        "lottery winner", "free money",
        "cashback", "gift card"
    ]

    for keyword in reward_keywords:
        if keyword in message_lower:
            risk_score += 15
            reasons.append({
                "text": f"Suspicious reward or prize phrase detected: {keyword}",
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
