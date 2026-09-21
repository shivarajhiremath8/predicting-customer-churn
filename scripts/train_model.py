import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix
from sklearn.preprocessing import StandardScaler
import json
import os

def main():
    # Load Data
    data_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'raw', 'WA_Fn-UseC_-Telco-Customer-Churn.csv')
    df = pd.read_csv(data_path)

    # Preprocess
    df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')
    df['TotalCharges'] = df['TotalCharges'].fillna(0)
    df = df.drop(columns=['customerID'])

    df['Churn'] = df['Churn'].map({'Yes': 1, 'No': 0})
    target = 'Churn'

    # Ensure categorical features are explicitly string type for get_dummies consistency
    categorical_features = ['gender', 'SeniorCitizen', 'Partner', 'Dependents', 
                            'PhoneService', 'MultipleLines', 'InternetService', 'OnlineSecurity',
                            'OnlineBackup', 'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies',
                            'Contract', 'PaperlessBilling', 'PaymentMethod']
    
    df['SeniorCitizen'] = df['SeniorCitizen'].astype(str)
    numerical_features = ['tenure', 'MonthlyCharges', 'TotalCharges']

    # One-hot encoding
    df_encoded = pd.get_dummies(df, columns=categorical_features, drop_first=True)
    features = df_encoded.columns.drop(target).tolist()

    X = df_encoded[features]
    y = df_encoded[target]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Scale numeric features
    scaler = StandardScaler()
    X_train_scaled = X_train.copy()
    X_test_scaled = X_test.copy()

    X_train_scaled[numerical_features] = scaler.fit_transform(X_train[numerical_features])
    X_test_scaled[numerical_features] = scaler.transform(X_test[numerical_features])

    # Train candidates
    models = {
        'LogisticRegression': LogisticRegression(max_iter=1000, random_state=42),
        'RandomForest': RandomForestClassifier(n_estimators=100, random_state=42),
        'GradientBoosting': GradientBoostingClassifier(random_state=42)
    }

    results = {}
    for name, m in models.items():
        m.fit(X_train_scaled, y_train)
        preds = m.predict(X_test_scaled)
        proba = m.predict_proba(X_test_scaled)[:, 1]
        
        results[name] = {
            'accuracy': accuracy_score(y_test, preds),
            'precision': precision_score(y_test, preds),
            'recall': recall_score(y_test, preds),
            'f1': f1_score(y_test, preds),
            'roc_auc': roc_auc_score(y_test, proba)
        }
    
    print("Model Comparison:")
    for name, metrics in results.items():
        print(f"{name}: {metrics}")

    # Choose Logistic Regression for interpretability as requested
    final_model = models['LogisticRegression']
    y_pred = final_model.predict(X_test_scaled)
    y_proba = final_model.predict_proba(X_test_scaled)[:, 1]

    final_metrics = {
        'accuracy': accuracy_score(y_test, y_pred),
        'precision': precision_score(y_test, y_pred),
        'recall': recall_score(y_test, y_pred),
        'f1': f1_score(y_test, y_pred),
        'roc_auc': roc_auc_score(y_test, y_proba),
        'confusion_matrix': confusion_matrix(y_test, y_pred).tolist()
    }

    # Prepare model artifact
    numerical_stats = {
        col: {'mean': scaler.mean_[i], 'scale': scaler.scale_[i]} 
        for i, col in enumerate(numerical_features)
    }

    coefs = dict(zip(features, final_model.coef_[0]))
    intercept = final_model.intercept_[0]

    # Generate modelArtifact.ts
    artifact_ts = f"""// Generated Model Artifact for Logistic Regression

export const modelArtifact = {{
  intercept: {intercept},
  numericalStats: {json.dumps(numerical_stats, indent=2)},
  coefficients: {json.dumps(coefs, indent=2)},
  features: {json.dumps(features)},
  numericalFeatures: {json.dumps(numerical_features)},
  categoricalFeatures: {json.dumps(categorical_features)}
}};
"""
    ml_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'ml')
    os.makedirs(ml_dir, exist_ok=True)
    
    with open(os.path.join(ml_dir, 'modelArtifact.ts'), 'w') as f:
        f.write(artifact_ts)

    metadata = {
        'dataset_size': len(df),
        'features_count': len(features),
        'numerical_features': numerical_features,
        'categorical_features': categorical_features,
        'metrics': final_metrics,
        'model_selected': 'LogisticRegression',
        'training_date': pd.Timestamp.now().isoformat()
    }

    with open(os.path.join(ml_dir, 'model_metadata.json'), 'w') as f:
        json.dump(metadata, f, indent=2)

    # Precompute insights data for frontend
    insights = {
        'total_customers': int(len(df)),
        'churn_rate': float(df['Churn'].mean()),
        'churn_by_contract': df.groupby('Contract')['Churn'].mean().to_dict(),
        'churn_by_tenure_group': pd.cut(df['tenure'], bins=[0, 12, 24, 48, 72], labels=['0-12m', '13-24m', '25-48m', '49-72m']).groupby(df['Churn']).value_counts(normalize=True).unstack().to_dict(),
        'churn_by_internet': df.groupby('InternetService')['Churn'].mean().to_dict(),
        'churn_by_payment': df.groupby('PaymentMethod')['Churn'].mean().to_dict(),
        'monthly_charges_avg_churn': float(df[df['Churn']==1]['MonthlyCharges'].mean()),
        'monthly_charges_avg_retain': float(df[df['Churn']==0]['MonthlyCharges'].mean())
    }
    
    data_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'data')
    os.makedirs(data_dir, exist_ok=True)
    with open(os.path.join(data_dir, 'insights.json'), 'w') as f:
        json.dump(insights, f, indent=2)

    print("Successfully generated modelArtifact.ts, model_metadata.json, and insights.json")

if __name__ == "__main__":
    main()
