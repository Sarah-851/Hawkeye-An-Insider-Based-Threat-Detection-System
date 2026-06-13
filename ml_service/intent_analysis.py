# intent_analysis.py

import pandas as pd
import ast
import requests

DATASET_PATH = "insider_threat_detection.csv"

# -------------------------------------------------
# Expert insider-threat keywords (domain knowledge)
# -------------------------------------------------
EXTRA_SUSPICIOUS_KEYWORDS = {
    "confidential", "internal", "restricted", "sensitive", "private", "classified",
    "credentials", "password", "otp", "token", "api key", "secret",
    "financial", "financial data", "salary", "payroll",
    "source code", "intellectual property", "ip", "design document", "roadmap",
    "database", "dump", "export", "download", "upload",
    "share externally", "send outside", "personal email", "gmail",
    "dropbox", "google drive", "onedrive",
    "usb", "pendrive", "external drive",
    "leak", "breach", "exfiltrate", "steal", "copy",
    "unauthorized", "bypass", "disable security",
    "phishing", "malware", "ransomware", "trojan", "keylogger", "backdoor"
}

# -------------------------------------------------
# Load dataset ONCE (module-level cache)
# -------------------------------------------------
_dataset_df = None
_suspicious_keywords = None

BACKEND_CALLBACK_URL = "http://localhost:5000/api/enriched/email"

def callback_to_backend(enriched_email):
    try:
        requests.post(
            BACKEND_CALLBACK_URL,
            json=enriched_email,
            timeout=5
        )
        print("✅ Enriched email sent to backend")
    except Exception as e:
        print("❌ Backend callback failed:", e)


def _load_dataset_and_keywords():
    global _dataset_df, _suspicious_keywords

    if _dataset_df is not None and _suspicious_keywords is not None:
        return

    _dataset_df = pd.read_csv(DATASET_PATH)

    keywords = set()

    if "suspiciousKeywords" in _dataset_df.columns:
        for row in _dataset_df["suspiciousKeywords"].dropna():
            try:
                parsed = ast.literal_eval(row)
                if isinstance(parsed, list):
                    for kw in parsed:
                        keywords.add(str(kw).lower().strip())
            except Exception:
                pass

    # Merge dataset + expert keywords
    keywords.update(EXTRA_SUSPICIOUS_KEYWORDS)

    _suspicious_keywords = keywords

    print("🧠 Dataset loaded inside intent_analysis")
    print("🧠 Total suspicious keywords:", len(_suspicious_keywords))


# -------------------------------------------------
# MAIN FUNCTION: Email → Intent + Risk
# -------------------------------------------------
def analyze_email_event(email: dict) -> dict:
    """
    Full email intent analysis & risk scoring
    """

    _load_dataset_and_keywords()

    body = (email.get("body") or "").lower()

    # -------------------------
    # Keyword matching
    # -------------------------
    matched_keywords = [
        kw for kw in _suspicious_keywords if kw in body
    ]

    # -------------------------
    # Risk score calculation
    # -------------------------
    base_score = len(matched_keywords) * 15

    if "riskScore" in _dataset_df.columns:
        avg_dataset_risk = _dataset_df["riskScore"].mean()
    else:
        avg_dataset_risk = 40

    risk_score = min(100, int(base_score + avg_dataset_risk / 2))

    # -------------------------
    # Risk → Intent mapping
    # -------------------------
    if risk_score >= 70:
        risk = "High"
        intent = "Data Exfiltration"
    elif risk_score >= 40:
        risk = "Medium"
        intent = "Policy Violation"
    else:
        risk = "Low"
        intent = "Benign"

    # -------------------------
    # Final enriched alert
    # -------------------------
    # -------------------------
# Merge FULL email + ML risk
# -------------------------
    enriched_email = dict(email)  # 🔥 keep EVERYTHING from Kafka

    enriched_email.update({
        "riskScore": risk_score,
        "risk_level": risk.upper(),                     # High / Medium / Low
        "intentCategory": intent,          # Data Exfiltration etc.
        "matchedKeywords": matched_keywords,
        "keywordsChecked": len(_suspicious_keywords),
        "analysisSource": "intent_analysis"
    })

# 🔥 CALLBACK TO BACKEND
    callback_to_backend(enriched_email)

    return enriched_email


