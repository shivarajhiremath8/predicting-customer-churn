"""Credit Risk & Loan Default Scoring Engine (Streamlit Dashboard)."""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

from src.credit_risk.data_generator import (
    EMPLOYMENT_TYPES,
    HOME_OWNERSHIPS,
    LOAN_PURPOSES,
    generate_loan_portfolio,
)
from src.credit_risk.features import (
    ALL_MODEL_FEATURES,
    RAW_INPUT_COLUMNS,
    engineer_features,
)
from src.credit_risk.model import train_and_evaluate
from src.credit_risk.risk_engine import (
    LGD_BY_PURPOSE,
    assess_applicant,
    score_portfolio_dataframe,
)

ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "data" / "loan_portfolio.csv"
MODEL_PATH = ROOT / "models" / "credit_risk_model.joblib"
METRICS_PATH = ROOT / "models" / "metrics.json"

px.defaults.template = "plotly_white"


def inject_premium_theme() -> None:
    """Apply crisp light-mode fintech styling across metrics, tabs, and cards."""
    st.markdown(
        """
        <style>
        #MainMenu, footer, header[data-testid="stHeader"], [data-testid="stToolbar"] {
            display: none !important;
        }
        .stApp {
            background-color: #F8FAFC;
            color: #0F172A;
        }
        .block-container {
            padding-top: 1.75rem;
            padding-bottom: 2.5rem;
            max-width: 1280px;
        }
        .hero-banner {
            background: linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 100%);
            border: 1px solid #DBEAFE;
            border-radius: 14px;
            padding: 1.25rem 1.5rem;
            margin-bottom: 1.25rem;
            box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
        }
        .hero-title {
            font-size: 1.75rem;
            font-weight: 700;
            color: #0F172A;
            margin: 0;
            letter-spacing: -0.02em;
        }
        .hero-subtitle {
            font-size: 0.95rem;
            color: #475569;
            margin: 0.3rem 0 0 0;
        }
        [data-testid="stMetric"] {
            background-color: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 12px;
            padding: 0.95rem 1.1rem;
            box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
        }
        [data-testid="stMetricLabel"] {
            font-size: 0.82rem;
            font-weight: 600;
            color: #64748B;
        }
        [data-testid="stMetricValue"] {
            font-size: 1.55rem;
            font-weight: 700;
            color: #0F172A;
        }
        .stTabs [data-baseweb="tab-list"] {
            gap: 0.4rem;
            background-color: #FFFFFF;
            padding: 0.35rem;
            border-radius: 12px;
            border: 1px solid #E2E8F0;
        }
        .stTabs [data-baseweb="tab"] {
            border-radius: 8px;
            padding: 0.45rem 0.95rem;
            font-weight: 600;
            color: #475569;
        }
        .stTabs [aria-selected="true"] {
            background-color: #EFF6FF !important;
            color: #1D4ED8 !important;
        }
        [data-testid="stForm"] {
            background-color: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 14px;
            padding: 1.25rem;
            box-shadow: 0 1px 6px rgba(15, 23, 42, 0.03);
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


def format_inr(amount: float) -> str:
    """Format INR values cleanly in Cr / L / standard notation."""
    if amount >= 1e7:
        return f"₹{amount / 1e7:.2f} Cr"
    if amount >= 1e5:
        return f"₹{amount / 1e5:.2f} L"
    return f"₹{amount:,.0f}"


@st.cache_resource
def load_assets():
    """Load or auto-generate dataset, trained model, and benchmark metrics."""
    if not DATA_PATH.exists():
        df = generate_loan_portfolio(n_samples=5000, seed=42, output_path=DATA_PATH)
    else:
        df = pd.read_csv(DATA_PATH)

    if not MODEL_PATH.exists() or not METRICS_PATH.exists():
        metrics = train_and_evaluate(df, model_dir=ROOT / "models", seed=42)
    else:
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            metrics = json.load(f)

    model = joblib.load(MODEL_PATH)
    pd_probs = model.predict_proba(df[ALL_MODEL_FEATURES])[:, 1]
    scored_df = score_portfolio_dataframe(df, pd_probs)
    return scored_df, model, metrics


def render_overview_tab(scored_df: pd.DataFrame, metrics: dict) -> None:
    st.subheader("Portfolio Credit Risk & Basel Expected Loss Overview")

    total_ead = float(scored_df["ead_inr"].sum())
    total_el = float(scored_df["expected_loss_inr"].sum())
    avg_pd = float(scored_df["pd_probability"].mean())
    approval_rate = float((scored_df["credit_decision"] == "Auto-Approve").mean())
    best_name = metrics["best_model"]
    best_gini = metrics["models"][best_name]["gini"]

    c1, c2, c3, c4, c5 = st.columns(5)
    c1.metric("Total Exposure (EAD)", format_inr(total_ead))
    c2.metric("Expected Loss (EL)", format_inr(total_el), f"{(total_el / total_ead):.2%} of EAD")
    c3.metric("Portfolio Avg PD", f"{avg_pd:.2%}")
    c4.metric("Auto-Approval Rate", f"{approval_rate:.1%}")
    c5.metric(f"Model Gini ({best_name})", f"{best_gini:.3f}")

    st.divider()
    col_a, col_b = st.columns(2)

    with col_a:
        purpose_summary = (
            scored_df.groupby("loan_purpose", as_index=False)
            .agg(
                avg_pd=("pd_probability", "mean"),
                expected_loss_inr=("expected_loss_inr", "sum"),
                count=("applicant_id", "count"),
            )
            .sort_values("expected_loss_inr", ascending=False)
        )
        fig_purpose = px.bar(
            purpose_summary,
            x="loan_purpose",
            y="expected_loss_inr",
            color="avg_pd",
            color_continuous_scale="RdYlGn_r",
            text_auto=".2s",
            title="Expected Loss (₹) & Average PD by Loan Purpose",
            labels={
                "loan_purpose": "Loan Purpose",
                "expected_loss_inr": "Expected Loss (₹)",
                "avg_pd": "Avg PD",
            },
        )
        st.plotly_chart(fig_purpose, use_container_width=True)

    with col_b:
        tier_order = [
            "Prime (Tier A)",
            "Near-Prime (Tier B)",
            "Subprime (Tier C)",
            "High Risk (Tier D)",
        ]
        tier_counts = (
            scored_df["risk_tier"]
            .value_counts()
            .reindex(tier_order)
            .fillna(0)
            .reset_index()
        )
        tier_counts.columns = ["risk_tier", "applicants"]
        fig_tier = px.pie(
            tier_counts,
            names="risk_tier",
            values="applicants",
            hole=0.45,
            title="Portfolio Distribution by Risk Tier",
            color="risk_tier",
            color_discrete_map={
                "Prime (Tier A)": "#16a34a",
                "Near-Prime (Tier B)": "#eab308",
                "Subprime (Tier C)": "#f97316",
                "High Risk (Tier D)": "#dc2626",
            },
        )
        st.plotly_chart(fig_tier, use_container_width=True)

    sample_view = scored_df.sample(min(800, len(scored_df)), random_state=42)
    fig_scatter = px.scatter(
        sample_view,
        x="credit_score",
        y="pd_probability",
        color="credit_decision",
        size="loan_amount_inr",
        hover_data=["loan_purpose", "annual_income_inr", "dti_ratio"],
        title="Credit Score vs. Predicted Probability of Default (Sampled Portfolio)",
        color_discrete_map={
            "Auto-Approve": "#16a34a",
            "Manual Underwriting": "#eab308",
            "Decline": "#dc2626",
        },
        labels={"credit_score": "CIBIL / Credit Score", "pd_probability": "Predicted PD"},
    )
    st.plotly_chart(fig_scatter, use_container_width=True)


def render_simulator_tab(model) -> None:
    st.subheader("Live Credit Underwriting & Expected Loss Simulator")
    st.caption("Adjust applicant financials to evaluate real-time Probability of Default, Basel Expected Loss, and Risk-Based Pricing.")

    with st.form("underwriting_form"):
        c1, c2, c3 = st.columns(3)
        with c1:
            age = st.slider("Applicant Age", 21, 65, 32)
            annual_income_inr = st.number_input(
                "Annual Income (₹)", min_value=150_000, max_value=15_000_000, value=1_200_000, step=50_000
            )
            employment_type = st.selectbox("Employment Type", EMPLOYMENT_TYPES)
            years_employed = st.slider("Years Employed / Business Vintage", 0.0, 35.0, 5.0, 0.5)
            home_ownership = st.selectbox("Home Ownership", HOME_OWNERSHIPS)

        with c2:
            credit_score = st.slider("CIBIL / Credit Score", 350, 900, 740)
            existing_debt_inr = st.number_input(
                "Existing Debt Obligations (₹)", min_value=0, max_value=10_000_000, value=200_000, step=25_000
            )
            num_open_credit_lines = st.slider("Open Credit Lines", 1, 15, 4)
            delinquencies_2yr = st.slider("Delinquencies (Last 2 Years)", 0, 6, 0)
            credit_utilization_pct = st.slider("Credit Utilization (%)", 1.0, 99.0, 28.0, 1.0)

        with c3:
            loan_purpose = st.selectbox("Loan Purpose", LOAN_PURPOSES)
            loan_amount_inr = st.number_input(
                "Requested Loan Amount (₹)", min_value=50_000, max_value=15_000_000, value=800_000, step=50_000
            )
            loan_tenure_months = st.select_slider(
                "Tenure (Months)", options=[12, 24, 36, 48, 60, 84, 120, 180, 240], value=48
            )
            interest_rate_pct = st.slider("Quoted Interest Rate (% p.a.)", 7.5, 24.0, 11.5, 0.25)

        submitted = st.form_submit_button("Evaluate Credit Risk", type="primary", use_container_width=True)

    raw_df = pd.DataFrame(
        [
            {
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
        ]
    )
    feat_df = engineer_features(raw_df)
    pd_prob = float(model.predict_proba(feat_df[ALL_MODEL_FEATURES])[:, 1][0])
    assessment = assess_applicant(feat_df.iloc[0], pd_prob)
    monthly_emi = float(feat_df["monthly_emi_inr"].iloc[0])

    if submitted or True:
        st.divider()
        left, right = st.columns([1.1, 1.4])
        with left:
            fig_gauge = go.Figure(
                go.Indicator(
                    mode="gauge+number",
                    value=assessment.pd_prob * 100,
                    number={"suffix": "%", "valueformat": ".2f"},
                    title={"text": "Predicted Probability of Default (PD)"},
                    gauge={
                        "axis": {"range": [0, 100]},
                        "bar": {"color": "#1e293b"},
                        "steps": [
                            {"range": [0, 15], "color": "#bbf7d0"},
                            {"range": [15, 32], "color": "#fef08a"},
                            {"range": [32, 100], "color": "#fecaca"},
                        ],
                    },
                )
            )
            fig_gauge.update_layout(height=280, margin=dict(t=50, b=10, l=20, r=20))
            st.plotly_chart(fig_gauge, use_container_width=True)

        with right:
            decision_color = {
                "Auto-Approve": "green",
                "Manual Underwriting": "orange",
                "Decline": "red",
            }[assessment.decision]
            st.markdown(f"### Decision: :{decision_color}[{assessment.decision}]")
            st.markdown(f"**Risk Tier:** `{assessment.risk_tier}`")

            m1, m2, m3 = st.columns(3)
            m1.metric("Monthly EMI", format_inr(monthly_emi))
            m2.metric("Expected Loss (EL)", format_inr(assessment.expected_loss_inr))
            m3.metric("Risk-Adjusted Rate", f"{assessment.suggested_rate_pct:.2f}%")

            m4, m5, m6 = st.columns(3)
            m4.metric("LGD Assumption", f"{assessment.lgd_pct:.1f}%")
            m5.metric("DTI Ratio", f"{feat_df['dti_ratio'].iloc[0]:.2f}x")
            m6.metric("EMI / Income", f"{feat_df['emi_to_income_pct'].iloc[0]:.1f}%")

            st.markdown("**Key Underwriting Drivers:**")
            for drv in assessment.risk_drivers:
                st.write(f"- {drv}")


def render_batch_tab(scored_df: pd.DataFrame, model) -> None:
    st.subheader("Batch Portfolio Scoring (CSV Upload)")
    template_df = scored_df[RAW_INPUT_COLUMNS].head(25)
    st.download_button(
        "Download Sample Applicant CSV Template (25 rows)",
        data=template_df.to_csv(index=False).encode("utf-8"),
        file_name="sample_loan_applicants.csv",
        mime="text/csv",
    )

    uploaded = st.file_uploader("Upload Loan Applicants CSV", type=["csv"])
    if uploaded is None:
        st.info("Upload a CSV with the template columns above to run batch PD & Expected Loss scoring.")
        return

    raw_batch = pd.read_csv(uploaded)
    missing = [c for c in RAW_INPUT_COLUMNS if c not in raw_batch.columns]
    if missing:
        st.error(f"Missing required columns: {', '.join(missing)}")
        return

    feat_batch = engineer_features(raw_batch)
    probs = model.predict_proba(feat_batch[ALL_MODEL_FEATURES])[:, 1]
    scored_batch = score_portfolio_dataframe(feat_batch, probs)

    k1, k2, k3, k4 = st.columns(4)
    k1.metric("Applicants Scored", f"{len(scored_batch):,}")
    k2.metric("Total Exposure", format_inr(float(scored_batch["ead_inr"].sum())))
    k3.metric("Total Expected Loss", format_inr(float(scored_batch["expected_loss_inr"].sum())))
    k4.metric(
        "Auto-Approve Share",
        f"{(scored_batch['credit_decision'] == 'Auto-Approve').mean():.1%}",
    )

    st.dataframe(scored_batch, use_container_width=True, height=340)
    st.download_button(
        "Download Scored Portfolio CSV",
        data=scored_batch.to_csv(index=False).encode("utf-8"),
        file_name="scored_loan_portfolio.csv",
        mime="text/csv",
        type="primary",
    )


def render_governance_tab(metrics: dict) -> None:
    st.subheader("Model Benchmarking & Risk Governance")

    rows = []
    for name, m in metrics["models"].items():
        rows.append(
            {
                "Model": name + (" (Selected)" if name == metrics["best_model"] else ""),
                "ROC-AUC": m["roc_auc"],
                "Gini (2*AUC-1)": m["gini"],
                "KS Statistic": m["ks_statistic"],
                "PR-AUC": m["pr_auc"],
                "Brier Score": m["brier_score"],
            }
        )
    st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)

    c1, c2 = st.columns(2)
    with c1:
        fig_roc = go.Figure()
        for name, m in metrics["models"].items():
            fig_roc.add_trace(
                go.Scatter(
                    x=m["roc_curve"]["fpr"],
                    y=m["roc_curve"]["tpr"],
                    mode="lines",
                    name=f"{name} (AUC={m['roc_auc']:.3f})",
                )
            )
        fig_roc.add_trace(
            go.Scatter(
                x=[0, 1],
                y=[0, 1],
                mode="lines",
                line=dict(dash="dash", color="gray"),
                name="Random Baseline",
            )
        )
        fig_roc.update_layout(
            title="ROC Curve Comparison",
            xaxis_title="False Positive Rate",
            yaxis_title="True Positive Rate",
        )
        st.plotly_chart(fig_roc, use_container_width=True)

    with c2:
        best_imp = pd.DataFrame(metrics["models"][metrics["best_model"]]["feature_importance"])
        fig_imp = px.bar(
            best_imp.sort_values("importance"),
            x="importance",
            y="feature",
            orientation="h",
            title=f"Top Feature Importances ({metrics['best_model']})",
            labels={"importance": "Normalized Importance", "feature": "Feature"},
        )
        st.plotly_chart(fig_imp, use_container_width=True)


def render_methodology_tab() -> None:
    st.subheader("Credit Risk & Basel Expected Loss Framework")
    st.markdown(
        """
### 1. Basel III Expected Loss (EL) Architecture
The engine computes expected credit loss for every loan facility as:

$$EL = PD \\times LGD \\times EAD$$

- **PD (Probability of Default):** Predicted by the top-performing ML classifier (benchmarked across Logistic Regression, Random Forest, and Gradient Boosting).
- **LGD (Loss Given Default):** Collateral-adjusted loss severity by loan product:
  - Home Loan: **25%** | Auto Loan: **40%** | Business Loan: **55%** | Education Loan: **65%** | Personal Loan: **75%**
- **EAD (Exposure at Default):** Requested / outstanding loan principal (`₹`).

### 2. Risk-Based Pricing Formula
$$\\text{Suggested Rate} = \\text{Cost of Funds (6.50\\%)} + \\text{OpEx (1.25\\%)} + \\text{Target Margin (1.75\\%)} + 1.15 \\times (PD \\times LGD)$$

### 3. Underwriting Policy Rules
| Decision | Policy Rule |
| :--- | :--- |
| **Auto-Approve** | $PD < 15\\%$, Credit Score $\\ge 680$, and DTI $\\le 0.55$ |
| **Manual Underwriting** | $PD < 32\\%$ and Credit Score $\\ge 580$ (not auto-approved) |
| **Decline** | $PD \\ge 32\\%$ or Credit Score $< 580$ |
"""
    )


def main() -> None:
    st.set_page_config(
        page_title="Credit Risk & Loan Default Scoring Engine",
        page_icon="🏦",
        layout="wide",
    )
    inject_premium_theme()
    st.markdown(
        """
        <div class="hero-banner">
            <h1 class="hero-title">Credit Risk &amp; Loan Default Scoring Engine</h1>
            <p class="hero-subtitle">Basel-Aligned Probability of Default (PD) Modeling, Expected Loss (EL) &amp; Risk-Based Pricing Platform</p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    scored_df, model, metrics = load_assets()

    tab1, tab2, tab3, tab4, tab5 = st.tabs(
        [
            "Portfolio Overview",
            "Underwriting Simulator",
            "Batch CSV Scoring",
            "Model Governance",
            "Risk Methodology",
        ]
    )

    with tab1:
        render_overview_tab(scored_df, metrics)
    with tab2:
        render_simulator_tab(model)
    with tab3:
        render_batch_tab(scored_df, model)
    with tab4:
        render_governance_tab(metrics)
    with tab5:
        render_methodology_tab()


if __name__ == "__main__":
    main()
