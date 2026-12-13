"""CLI script to generate synthetic loan portfolio data and train credit risk models."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.credit_risk.data_generator import generate_loan_portfolio  # noqa: E402
from src.credit_risk.model import train_and_evaluate  # noqa: E402


def main() -> None:
    data_path = ROOT / "data" / "loan_portfolio.csv"
    model_dir = ROOT / "models"

    print("Generating synthetic loan portfolio (5,000 applicants)...")
    df = generate_loan_portfolio(n_samples=5000, seed=42, output_path=data_path)
    print(f"Saved dataset to {data_path} (default rate: {df['default_flag'].mean():.2%})")

    print("Training & benchmarking models...")
    metrics = train_and_evaluate(df, model_dir=model_dir, seed=42)
    print(f"Best model: {metrics['best_model']}")
    for name, m in metrics["models"].items():
        print(
            f"  - {name:20s} | ROC-AUC: {m['roc_auc']:.4f} | "
            f"Gini: {m['gini']:.4f} | KS: {m['ks_statistic']:.4f}"
        )


if __name__ == "__main__":
    main()
