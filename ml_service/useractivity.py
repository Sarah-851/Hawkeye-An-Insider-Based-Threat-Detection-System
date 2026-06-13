import pandas as pd

def analyze_user_activity():
    """
    Returns top 10 user activities directly from dataset.
    NO ML recalculation.
    Dataset is the single source of truth.
    """

    df = pd.read_csv("insider_threat_detection.csv")

    # Identify user column safely
    possible_user_cols = ["User", "user", "username", "actor", "employee"]
    user_col = next((col for col in possible_user_cols if col in df.columns), None)

    if not user_col:
        return []

    # Select ONLY dataset columns (no renaming except user)
    activity_df = df[
        [
            user_col,
            "activity",
            "details",
            "risk",
            "riskScore",
            "location",
            "device",
            "timestamp",
        ]
    ].head(10)

    # Normalize user column name ONLY
    activity_df = activity_df.rename(columns={user_col: "user"})

    return activity_df.to_dict(orient="records")
