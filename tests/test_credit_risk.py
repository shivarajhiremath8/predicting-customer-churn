"""Unit tests for the Credit Risk & Loan Default Scoring Engine."""

from __future__ import annotations

import numpy as np
import pandas as pd

from src.credit_risk.data_generator import generate_loan_portfolio
from src.credit_risk.features import compute_monthly_emi, engineer_features
from src.credit_risk.model import compute_ks_statistic, train_and_evaluate
from src.credit_risk.risk_engine import (
    assess_applicant,
    assign_decision,
    assign_risk_tier,
    score_portfolio_dataframe,
)


def test_emi_calculation_positive():
    emi = compute_monthly_emi(1_000_000, 10.0, 12)
    assert np.isclose(emi, 87_915.89, atol=1.0)


def test_feature_engineering_adds_ratios():
    raw = pd.DataFrame(
        [
            {
                "age": 30,
                "annual_income_inr": 1_200_000,
                "employment_type": "Salaried",
                "years_employed": 5.0,
                "credit_score": 760,
                "existing_debt_inr": 240_000,
                "loan_amount_inr": 600_000,
                "loan_tenure_months": 36,
                "interest_rate_pct": 11.0,
                "loan_purpose": "Personal",
                "num_open_credit_lines": 3,
                "delinquencies_2yr": 0,
                "credit_utilization_pct": 25.0,
                "home_ownership": "Rent",
            }
        ]
    )
    out = engineer_features(raw)
    assert out["dti_ratio"].iloc[0] == 0.2
    assert out["lti_ratio"].iloc[0] == 0.5
    assert out["monthly_emi_inr"].iloc[0] > 0
    assert out["emi_to_income_pct"].iloc[0] > 0


def test_basel_expected_loss_and_decision():
    row = {
        "loan_purpose": "Home",
        "loan_amount_inr": 4_000_000,
        "credit_score": 780,
        "dti_ratio": 0.25,
        "emi_to_income_pct": 22.0,
        "delinquencies_2yr": 0,
        "credit_utilization_pct": 20.0,
        "years_employed": 8.0,
    }
    res = assess_applicant(row, pd_prob=0.05)
    # Home LGD = 0.25 -> EL = 0.05 * 0.25 * 4,000,000 = 50,000
    assert res.expected_loss_inr == 50_000.0
    assert res.decision == "Auto-Approve"
    assert res.risk_tier == "Prime (Tier A)"
    assert assign_decision(0.40, 550, 0.70) == "Decline"
    assert assign_risk_tier(0.35) == "High Risk (Tier D)"


def test_ks_statistic_bounds():
    y = np.array([0, 0, 1, 1])
    p = np.array([0.1, 0.2, 0.8, 0.9])
    assert compute_ks_statistic(y, p) == 1.0


def test_end_to_end_training_and_batch_scoring(tmp_path):
    df = generate_loan_portfolio(n_samples=300, seed=7)
    metrics = train_and_evaluate(df, model_dir=tmp_path, seed=7)
    assert metrics["best_model"] in metrics["models"]
    assert (tmp_path / "credit_risk_model.joblib").exists()
    assert (tmp_path / "metrics.json").exists()

    scored = score_portfolio_dataframe(df.head(10), np.full(10, 0.12))
    assert "expected_loss_inr" in scored.columns
    assert "credit_decision" in scored.columns
