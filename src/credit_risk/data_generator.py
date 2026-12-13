"""Synthetic Indian retail & SME loan portfolio generator."""

from __future__ import annotations

from pathlib import Path
import numpy as np
import pandas as pd

from .features import engineer_features

EMPLOYMENT_TYPES = ["Salaried", "Self-Employed", "Business Owner"]
LOAN_PURPOSES = ["Home", "Auto", "Education", "Business", "Personal"]
HOME_OWNERSHIPS = ["Own", "Mortgage", "Rent"]


def generate_loan_portfolio(
    n_samples: int = 5000,
    seed: int = 42,
    output_path: str | Path | None = None,
) -> pd.DataFrame:
    """Generate a realistic synthetic loan portfolio dataset with default labels."""
    rng = np.random.default_rng(seed)

    age = rng.integers(21, 65, size=n_samples)
    employment_type = rng.choice(
        EMPLOYMENT_TYPES, size=n_samples, p=[0.58, 0.24, 0.18]
    )
    max_exp = np.maximum(age - 21, 1)
    years_employed = np.minimum(
        rng.exponential(scale=6.0, size=n_samples).round(1), max_exp
    )

    # Income in INR (log-normal distribution centered around ~7.5L - 12L)
    base_income = rng.lognormal(mean=13.55, sigma=0.55, size=n_samples)
    emp_mult = np.where(
        employment_type == "Business Owner",
        1.25,
        np.where(employment_type == "Self-Employed", 1.08, 1.0),
    )
    annual_income_inr = np.clip(
        (base_income * emp_mult).round(-3), 240_000, 7_500_000
    )

    # CIBIL-style credit score (300 - 900)
    credit_score = np.clip(
        rng.normal(loc=715, scale=75, size=n_samples).round(), 350, 895
    ).astype(int)

    home_ownership = rng.choice(
        HOME_OWNERSHIPS, size=n_samples, p=[0.32, 0.34, 0.34]
    )
    loan_purpose = rng.choice(
        LOAN_PURPOSES, size=n_samples, p=[0.24, 0.18, 0.14, 0.20, 0.24]
    )

    # Loan amount & tenure correlated with purpose and income
    purpose_lti = np.select(
        [
            loan_purpose == "Home",
            loan_purpose == "Business",
            loan_purpose == "Education",
            loan_purpose == "Auto",
            loan_purpose == "Personal",
        ],
        [2.4, 1.1, 0.85, 0.75, 0.45],
        default=0.6,
    )
    noise_mult = rng.uniform(0.55, 1.45, size=n_samples)
    loan_amount_inr = np.clip(
        (annual_income_inr * purpose_lti * noise_mult).round(-3),
        50_000,
        15_000_000,
    )

    tenure_map = {
        "Home": [120, 180, 240],
        "Business": [24, 36, 48, 60],
        "Education": [36, 48, 60, 84],
        "Auto": [24, 36, 48, 60],
        "Personal": [12, 24, 36, 48],
    }
    loan_tenure_months = np.array(
        [rng.choice(tenure_map[p]) for p in loan_purpose], dtype=int
    )

    # Interest rate inversely related to credit score and secured nature
    base_rate = np.select(
        [
            loan_purpose == "Home",
            loan_purpose == "Auto",
            loan_purpose == "Education",
            loan_purpose == "Business",
            loan_purpose == "Personal",
        ],
        [8.6, 9.5, 10.2, 12.8, 14.0],
        default=11.5,
    )
    score_adj = (720 - credit_score) * 0.015
    interest_rate_pct = np.clip(
        (base_rate + score_adj + rng.normal(0, 0.6, size=n_samples)).round(2),
        7.5,
        24.0,
    )

    existing_debt_inr = np.clip(
        (annual_income_inr * rng.beta(1.8, 4.5, size=n_samples) * 1.4).round(-3),
        0,
        8_000_000,
    )
    num_open_credit_lines = rng.integers(1, 14, size=n_samples)

    # Delinquencies higher for lower credit scores
    delinq_rate = np.clip((760 - credit_score) / 280.0, 0.05, 1.8)
    delinquencies_2yr = np.clip(rng.poisson(delinq_rate), 0, 6)

    credit_utilization_pct = np.clip(
        (
            35.0
            + (720 - credit_score) * 0.16
            + rng.normal(0, 15.0, size=n_samples)
        ).round(1),
        2.0,
        98.0,
    )

    df = pd.DataFrame(
        {
            "applicant_id": [f"APP-{10001 + i}" for i in range(n_samples)],
            "age": age,
            "annual_income_inr": annual_income_inr,
            "employment_type": employment_type,
            "years_employed": years_employed,
            "credit_score": credit_score,
            "existing_debt_inr": existing_debt_inr,
            "loan_amount_inr": loan_amount_inr,
            "loan_tenure_months": loan_tenure_months,
            "interest_rate_pct": interest_rate_pct,
            "loan_purpose": loan_purpose,
            "num_open_credit_lines": num_open_credit_lines,
            "delinquencies_2yr": delinquencies_2yr,
            "credit_utilization_pct": credit_utilization_pct,
            "home_ownership": home_ownership,
        }
    )

    df = engineer_features(df)

    # Realistic logistic PD data-generating process
    emp_risk = np.where(
        df["employment_type"] == "Business Owner",
        0.35,
        np.where(df["employment_type"] == "Self-Employed", 0.25, -0.15),
    )
    purpose_risk = np.select(
        [
            df["loan_purpose"] == "Personal",
            df["loan_purpose"] == "Business",
            df["loan_purpose"] == "Education",
            df["loan_purpose"] == "Auto",
            df["loan_purpose"] == "Home",
        ],
        [0.45, 0.30, 0.10, -0.15, -0.45],
        default=0.0,
    )
    rent_risk = np.where(df["home_ownership"] == "Rent", 0.22, -0.10)

    logit = (
        -1.65
        - 0.0145 * (df["credit_score"] - 700)
        + 1.35 * df["dti_ratio"]
        + 0.032 * (df["emi_to_income_pct"] - 25.0)
        + 0.022 * (df["credit_utilization_pct"] - 35.0)
        + 0.58 * df["delinquencies_2yr"]
        - 0.045 * np.minimum(df["years_employed"], 15.0)
        + emp_risk
        + purpose_risk
        + rent_risk
        + rng.normal(0, 0.35, size=n_samples)
    )
    true_pd = 1.0 / (1.0 + np.exp(-logit))
    df["default_flag"] = rng.binomial(1, true_pd)

    if output_path is not None:
        out_path = Path(output_path)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(out_path, index=False)

    return df
