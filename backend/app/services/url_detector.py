
from urllib.parse import urlparse
from ipaddress import ip_address


def detect_url(url: str):
    risk_score = 0
    reasons = []

    parsed_url = urlparse(url)
    hostname = parsed_url.hostname or ""

    # Check whether hostname is an IP address
    try:
        ip_address(hostname)
        is_ip = True
    except ValueError:
        is_ip = False

    # Check 1: Missing HTTPS
    if parsed_url.scheme != "https":
        risk_score += 15
        reasons.append({
            "text": "Website does not use HTTPS encryption",
            "impact": "+15"
        })

    # Check 2: IP address instead of domain name
    if is_ip:
        risk_score += 30
        reasons.append({
            "text": "URL uses an IP address instead of a domain name",
            "impact": "+30"
        })

    # Check 3: Suspicious keywords
    suspicious_keywords = [
        "login", "verify", "secure", "update",
        "account", "banking", "password", "free"
    ]

    for keyword in suspicious_keywords:
        if keyword in url.lower():
            risk_score += 10
            reasons.append({
                "text": f"Suspicious keyword detected: {keyword}",
                "impact": "+10"
            })

    # Check 4: Excessive subdomains (only for domain names)
    if not is_ip and len(hostname.split(".")) > 3:
        risk_score += 15
        reasons.append({
            "text": "Unusually high number of subdomains",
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
