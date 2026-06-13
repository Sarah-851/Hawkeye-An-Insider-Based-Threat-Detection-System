# ml_service/dashboard.py
import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.ensemble import IsolationForest
from sklearn.cluster import KMeans

def analyze_dashboard():
    """
    Performs ML analysis for the Dashboard page.
    Uses dataset-provided 'risk' column directly.
    """

    df = pd.read_csv("insider_threat_detection.csv")

    # --- 1. Numeric preprocessing for ML ---
    numeric = df.select_dtypes(include=['float64', 'int64']).fillna(0)
    scaler = MinMaxScaler()
    scaled = scaler.fit_transform(numeric)

    # --- 2. Anomaly Detection (optional insight) ---
    iso = IsolationForest(contamination=0.1, random_state=42)
    df["is_anomaly"] = iso.fit_predict(scaled)
    df["anomaly_score"] = -iso.decision_function(scaled)

    # --- 3. Clustering ---
    kmeans = KMeans(n_clusters=3, random_state=42)
    df["cluster"] = kmeans.fit_predict(scaled)

    # --- 4. USE EXISTING RISK COLUMN (🔥 IMPORTANT FIX 🔥) ---
    if "risk" in df.columns:
        df["risk_level"] = df["risk"].astype(str).str.capitalize()
    else:
        # safety fallback
        df["risk_level"] = "Low"

    # --- 5. Threat Distribution ---
    activity_counts = (
        df["activity"].value_counts().head(10).to_dict()
        if "activity" in df.columns
        else {"Unknown": len(df)}
    )

    # --- 6. Recent Alerts (NO CALCULATION, PURE DATA) ---
    possible_user_cols = ["User", "user", "username", "actor", "employee"]
    user_col = next((c for c in possible_user_cols if c in df.columns), None)

    base_cols = ["risk_level", "activity"]
    if "riskScore" in df.columns:
        base_cols.append("riskScore")

    if user_col:
        base_cols.insert(0, user_col)

    recent_alerts = (
        df[base_cols]
        .head(10)
        .rename(columns={
            user_col: "User",
            "activity": "EventType"
        })
        .to_dict(orient="records")
    )

    # --- 7. Aggregates ---
    cluster_counts = df["cluster"].value_counts().to_dict()

    # --- 8. Risk Trend ---
    step = max(1, len(df) // 6)
    risk_trends = [
        {
            "time": i,
            "highRisk": int((df.iloc[:i]["risk_level"] == "High").sum()),
            "mediumRisk": int((df.iloc[:i]["risk_level"] == "Medium").sum()),
            "lowRisk": int((df.iloc[:i]["risk_level"] == "Low").sum()),
        }
        for i in range(0, len(df), step)
    ]

    # --- 9. Final Response ---
    return {
        "summary": {
            "total_records": len(df),
            "high_risk": int((df["risk_level"] == "High").sum()),
            "medium_risk": int((df["risk_level"] == "Medium").sum()),
            "low_risk": int((df["risk_level"] == "Low").sum()),
            "clusters": cluster_counts,
        },
        "risk_trends": risk_trends,
        "recent_alerts": recent_alerts,
        "threat_distribution": [
            {"name": k, "value": v} for k, v in activity_counts.items()
        ],
    }
