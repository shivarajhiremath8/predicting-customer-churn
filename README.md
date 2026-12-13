# Credit Risk & Loan Default Scoring Engine

An end-to-end Python & Streamlit credit underwriting, Probability of Default (PD) modeling, and Basel-aligned Expected Loss (`EL = PD × LGD × EAD`) decisioning platform.

> **Note:** The previous `predicting-customer-churn` project is preserved on the `backup/main-snapshot` branch.

---

## Key Capabilities

1. **Portfolio Risk Overview** — Executive KPIs for Total Exposure (EAD), Expected Loss (₹), Portfolio Average PD, Auto-Approval Rate, and Model Gini Coefficient, with interactive Plotly breakdowns by loan purpose and risk tier.
2. **Live Underwriting & PD Simulator** — Real-time applicant scoring with PD gauge, Basel Expected Loss (`EL = PD × LGD × EAD`), Monthly EMI, Risk-Adjusted Interest Rate, Credit Decision (`Auto-Approve`, `Manual Underwriting`, `Decline`), and top underwriting drivers.
3. **Batch Portfolio Scoring (CSV)** — Download a sample applicant template, upload a batch CSV, and export scored results with PD, LGD, Expected Loss, and underwriting decisions.
4. **Model Governance & Benchmarking** — Compares **Logistic Regression**, **Random Forest**, and **Gradient Boosting** on ROC-AUC, Gini (`2*AUC - 1`), KS Statistic, PR-AUC, and Brier Score, plus feature importance analysis.

---

## Project Structure

```text
├── app.py                          # Streamlit Executive Dashboard
├── requirements.txt                # Python dependencies
├── scripts/
│   └── train_pipeline.py           # CLI data generator & model training script
├── src/
│   └── credit_risk/
│       ├── __init__.py
│       ├── data_generator.py       # Synthetic Indian retail & SME loan portfolio
│       ├── features.py             # EMI & financial ratio engineering (DTI, LTI)
│       ├── model.py                # Multi-model training, Gini/KS evaluation & export
│       └── risk_engine.py          # Basel Expected Loss, risk-based pricing & policy rules
├── data/                           # Generated loan_portfolio.csv
├── models/                         # Saved credit_risk_model.joblib & metrics.json
└── tests/
    └── test_credit_risk.py         # Pytest unit & integration tests
```

---

## Quick Start

```powershell
# 1. Install dependencies
pip install -r requirements.txt

# 2. (Optional) Regenerate dataset & retrain models
python scripts/train_pipeline.py

# 3. Run unit tests
python -m pytest -v

# 4. Launch the Streamlit dashboard
python -m streamlit run app.py
```
