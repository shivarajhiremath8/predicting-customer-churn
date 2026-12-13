"""Model training, benchmarking (ROC-AUC, Gini, KS), and persistence."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    average_precision_score,
    brier_score_loss,
    confusion_matrix,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from .features import ALL_MODEL_FEATURES, CATEGORICAL_FEATURES, NUMERIC_FEATURES


def compute_ks_statistic(y_true: np.ndarray, y_prob: np.ndarray) -> float:
    """Compute Kolmogorov-Smirnov (KS) statistic for credit scorecard discrimination."""
    fpr, tpr, _ = roc_curve(y_true, y_prob)
    return float(np.max(np.abs(tpr - fpr)))


def _build_preprocessor() -> ColumnTransformer:
    num_pipe = Pipeline(
        [
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    cat_pipe = Pipeline(
        [
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("ohe", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )
    return ColumnTransformer(
        [
            ("num", num_pipe, NUMERIC_FEATURES),
            ("cat", cat_pipe, CATEGORICAL_FEATURES),
        ]
    )


def _extract_feature_importance(pipeline: Pipeline) -> list[dict[str, Any]]:
    preprocessor: ColumnTransformer = pipeline.named_steps["preprocessor"]
    clf = pipeline.named_steps["classifier"]
    feature_names = preprocessor.get_feature_names_out()

    if hasattr(clf, "feature_importances_"):
        raw_imp = clf.feature_importances_
    elif hasattr(clf, "coef_"):
        raw_imp = np.abs(clf.coef_[0])
    else:
        return []

    total = float(np.sum(raw_imp)) or 1.0
    items = [
        {
            "feature": name.replace("num__", "").replace("cat__", ""),
            "importance": round(float(val / total), 4),
        }
        for name, val in zip(feature_names, raw_imp)
    ]
    items.sort(key=lambda x: x["importance"], reverse=True)
    return items[:12]


def train_and_evaluate(
    df: pd.DataFrame,
    model_dir: str | Path = "models",
    seed: int = 42,
) -> dict[str, Any]:
    """Train Logistic Regression, Random Forest, and Gradient Boosting; save best."""
    X = df[ALL_MODEL_FEATURES]
    y = df["default_flag"].astype(int).values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=seed, stratify=y
    )

    candidates = {
        "Logistic Regression": LogisticRegression(
            max_iter=1000, class_weight="balanced", random_state=seed
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=220,
            max_depth=8,
            min_samples_leaf=10,
            class_weight="balanced",
            random_state=seed,
            n_jobs=-1,
        ),
        "Gradient Boosting": GradientBoostingClassifier(
            n_estimators=180,
            learning_rate=0.06,
            max_depth=3,
            random_state=seed,
        ),
    }

    results: dict[str, Any] = {}
    best_name = ""
    best_auc = -1.0
    best_pipeline: Pipeline | None = None

    for name, clf in candidates.items():
        pipe = Pipeline(
            [
                ("preprocessor", _build_preprocessor()),
                ("classifier", clf),
            ]
        )
        pipe.fit(X_train, y_train)
        y_prob = pipe.predict_proba(X_test)[:, 1]
        y_pred = (y_prob >= 0.5).astype(int)

        roc_auc = float(roc_auc_score(y_test, y_prob))
        pr_auc = float(average_precision_score(y_test, y_prob))
        gini = 2.0 * roc_auc - 1.0
        ks = compute_ks_statistic(y_test, y_prob)
        brier = float(brier_score_loss(y_test, y_prob))
        cm = confusion_matrix(y_test, y_pred).tolist()
        fpr, tpr, _ = roc_curve(y_test, y_prob)

        # Downsample ROC curve points for compact JSON storage
        step = max(1, len(fpr) // 60)
        results[name] = {
            "roc_auc": round(roc_auc, 4),
            "pr_auc": round(pr_auc, 4),
            "gini": round(gini, 4),
            "ks_statistic": round(ks, 4),
            "brier_score": round(brier, 4),
            "confusion_matrix": cm,
            "roc_curve": {
                "fpr": [round(float(x), 4) for x in fpr[::step]] + [1.0],
                "tpr": [round(float(x), 4) for x in tpr[::step]] + [1.0],
            },
            "feature_importance": _extract_feature_importance(pipe),
        }

        if roc_auc > best_auc:
            best_auc = roc_auc
            best_name = name
            best_pipeline = pipe

    out_dir = Path(model_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    joblib.dump(best_pipeline, out_dir / "credit_risk_model.joblib")

    metadata = {
        "best_model": best_name,
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "default_rate": round(float(np.mean(y)), 4),
        "models": results,
    }
    with open(out_dir / "metrics.json", "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    return metadata
