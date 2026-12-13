"""Basel-aligned Expected Loss (EL = PD * LGD * EAD) & credit decisioning engine."""

from __future__ import annotations

from dataclasses import dataclass
import numpy as np
import pandas as pd

# Standard Basel-style Loss Given Default (LGD) assumptions by collateral/purpose
LGD_BY_PURPOSE: dict[str, float] = {
    "Home": 0.25,       # Secured by residential property
    "Auto": 0.40,       # Secured by depreciating vehicle
    "Education": 0.65,  # Unsecured, moderate recovery
    "Business": 0.55,   # Partially collateralized / cash-flow backed
    "Personal": 0.75,   # Unsecured consumer credit
}

BASE_COST_OF_FUNDS_PCT = 6.50
OPERATING_COST_PCT = 1.25
TARGET_PROFIT_SPREAD_PCT = 1.75


@dataclass(frozen=True)
class RiskAssessment:
    pd_prob: float
    lgd_pct: float
    ead_inr: float
    expected_loss_inr: float
    risk_tier: str
    decision: str
    suggested_rate_pct: float
    risk_drivers: list[str]


def get_lgd(loan_purpose: str) -> float:
    """Return Loss Given Default (0-1) based on loan collateral/purpose."""
    return LGD_BY_PURPOSE.get(loan_purpose, 0.60)


def assign_risk_tier(pd_prob: float) -> str:
    """Map Probability of Default to credit risk tier."""
    if pd_prob < 0.08:
        return "Prime (Tier A)"
    if pd_prob < 0.18:
        return "Near-Prime (Tier B)"
    if pd_prob < 0.32:
        return "Subprime (Tier C)"
    return "High Risk (Tier D)"


def assign_decision(pd_prob: float, credit_score: int, dti_ratio: float) -> str:
    """Apply underwriting policy rules on top of model PD."""
    if pd_prob < 0.15 and credit_score >= 680 and dti_ratio <= 0.55:
        return "Auto-Approve"
    if pd_prob < 0.32 and credit_score >= 580:
        return "Manual Underwriting"
    return "Decline"


def suggest_risk_adjusted_rate(pd_prob: float, lgd: float) -> float:
    """Compute risk-based interest rate: CoF + OpEx + Expected Loss Spread + Target Margin."""
    expected_loss_spread_pct = (pd_prob * lgd) * 100.0 * 1.15
    raw_rate = (
        BASE_COST_OF_FUNDS_PCT
        + OPERATING_COST_PCT
        + TARGET_PROFIT_SPREAD_PCT
        + expected_loss_spread_pct
    )
    return float(np.clip(round(raw_rate, 2), 8.25, 26.0))


def identify_risk_drivers(row: pd.Series | dict) -> list[str]:
    """Identify human-readable underwriting risk & strength drivers for an applicant."""
    drivers: list[str] = []
    score = float(row.get("credit_score", 700))
    dti = float(row.get("dti_ratio", 0.2))
    emi_pct = float(row.get("emi_to_income_pct", 25.0))
    delinq = int(row.get("delinquencies_2yr", 0))
    util = float(row.get("credit_utilization_pct", 30.0))
    emp_years = float(row.get("years_employed", 3.0))

    if score < 650:
        drivers.append(f"Low CIBIL/Credit Score ({int(score)})")
    elif score >= 760:
        drivers.append(f"Strong Credit Score ({int(score)})")

    if dti > 0.45:
        drivers.append(f"Elevated Debt-to-Income ({dti:.0%})")
    if emi_pct > 40.0:
        drivers.append(f"High EMI Burden ({emi_pct:.1f}% of monthly income)")
    if delinq >= 2:
        drivers.append(f"Recent Delinquencies ({delinq} in past 2 yrs)")
    elif delinq == 0:
        drivers.append("Clean Repayment History (0 delinquencies)")
    if util > 65.0:
        drivers.append(f"High Credit Utilization ({util:.1f}%)")
    if emp_years < 1.5:
        drivers.append(f"Short Employment Tenure ({emp_years:.1f} yrs)")

    if not drivers:
        drivers.append("Balanced Financial & Credit Profile")
    return drivers[:4]


def assess_applicant(row: pd.Series | dict, pd_prob: float) -> RiskAssessment:
    """Produce full Basel-aligned credit risk assessment for a single applicant."""
    purpose = str(row.get("loan_purpose", "Personal"))
    ead = float(row.get("loan_amount_inr", 0.0))
    lgd = get_lgd(purpose)
    el = round(pd_prob * lgd * ead, 2)
    score = int(row.get("credit_score", 700))
    dti = float(row.get("dti_ratio", 0.0))

    return RiskAssessment(
        pd_prob=round(float(pd_prob), 4),
        lgd_pct=round(lgd * 100.0, 1),
        ead_inr=round(ead, 2),
        expected_loss_inr=el,
        risk_tier=assign_risk_tier(pd_prob),
        decision=assign_decision(pd_prob, score, dti),
        suggested_rate_pct=suggest_risk_adjusted_rate(pd_prob, lgd),
        risk_drivers=identify_risk_drivers(row),
    )


def score_portfolio_dataframe(df: pd.DataFrame, pd_probs: np.ndarray) -> pd.DataFrame:
    """Attach PD, LGD, Expected Loss, Risk Tier, Decision, and Suggested Rate to a DataFrame."""
    out = df.copy()
    out["pd_probability"] = np.round(pd_probs, 4)
    out["lgd_pct"] = out["loan_purpose"].map(lambda p: get_lgd(str(p)) * 100.0)
    out["ead_inr"] = out["loan_amount_inr"].astype(float)
    out["expected_loss_inr"] = np.round(
        out["pd_probability"] * (out["lgd_pct"] / 100.0) * out["ead_inr"], 2
    )
    out["risk_tier"] = [assign_risk_tier(p) for p in out["pd_probability"]]
    out["credit_decision"] = [
        assign_decision(p, int(s), float(d))
        for p, s, d in zip(
            out["pd_probability"], out["credit_score"], out["dti_ratio"]
        )
    ]
    out["suggested_rate_pct"] = [
        suggest_risk_adjusted_rate(p, l / 100.0)
        for p, l in zip(out["pd_probability"], out["lgd_pct"])
    ]
    return out
