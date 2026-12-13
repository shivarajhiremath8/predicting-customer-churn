"""Feature engineering and schema definitions for credit risk modeling."""

from __future__ import annotations

import numpy as np
import pandas as pd

NUMERIC_FEATURES = [
    "age",
    "annual_income_inr",
    "years_employed",
    "credit_score",
    "existing_debt_inr",
    "loan_amount_inr",
    "loan_tenure_months",
    "interest_rate_pct",
    "num_open_credit_lines",
    "delinquencies_2yr",
    "credit_utilization_pct",
    "dti_ratio",
    "lti_ratio",
    "monthly_emi_inr",
    "emi_to_income_pct",
]

CATEGORICAL_FEATURES = [
    "employment_type",
    "loan_purpose",
    "home_ownership",
]

ALL_MODEL_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES

RAW_INPUT_COLUMNS = [
    "age",
    "annual_income_inr",
    "employment_type",
    "years_employed",
    "credit_score",
    "existing_debt_inr",
    "loan_amount_inr",
    "loan_tenure_months",
    "interest_rate_pct",
    "loan_purpose",
    "num_open_credit_lines",
    "delinquencies_2yr",
    "credit_utilization_pct",
    "home_ownership",
]


def compute_monthly_emi(
    principal: pd.Series | np.ndarray | float,
    annual_rate_pct: pd.Series | np.ndarray | float,
    tenure_months: pd.Series | np.ndarray | int,
) -> np.ndarray:
    """Compute standard reducing-balance monthly EMI."""
    p = np.asarray(principal, dtype=float)
    r = np.asarray(annual_rate_pct, dtype=float) / 12.0 / 100.0
    n = np.maximum(np.asarray(tenure_months, dtype=float), 1.0)

    emi = np.where(
        r > 0,
        p * r * np.power(1.0 + r, n) / (np.power(1.0 + r, n) - 1.0),
        p / n,
    )
    return np.round(emi, 2)


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """Add financial risk ratios (DTI, LTI, EMI-to-income) to applicant DataFrame."""
    out = df.copy()
    safe_income = np.maximum(out["annual_income_inr"].astype(float), 1.0)
    monthly_income = safe_income / 12.0

    out["dti_ratio"] = np.round(
        out["existing_debt_inr"].astype(float) / safe_income, 4
    )
    out["lti_ratio"] = np.round(
        out["loan_amount_inr"].astype(float) / safe_income, 4
    )
    out["monthly_emi_inr"] = compute_monthly_emi(
        out["loan_amount_inr"],
        out["interest_rate_pct"],
        out["loan_tenure_months"],
    )
    out["emi_to_income_pct"] = np.round(
        (out["monthly_emi_inr"] / monthly_income) * 100.0, 2
    )
    return out
