import pandas as pd
import numpy as np
import pickle
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

def train_and_save_model(data_path="german (1).data", model_dir="."):
    print("--- Starting Credit Risk Model Training ---")
    
    # 1. Load Data
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Dataset not found at {data_path}")
        
    columns = [
        "status", "duration", "credit_history", "purpose", "credit_amount",
        "savings", "employment", "installment_rate", "personal_status",
        "other_debtors", "residence_since", "property", "age",
        "other_installment_plans", "housing", "existing_credits",
        "job", "people_liable", "telephone", "foreign_worker", "risk"
    ]
    
    df = pd.read_csv(data_path, sep=" ", header=None, names=columns)
    
    # Remap target variable: 1 = Good (0), 2 = Bad (1)
    df["risk"] = df["risk"].apply(lambda x: 0 if x == 1 else 1)
    
    # 2. Categorical Encoding (get_dummies)
    # Store original categorical columns to align dummy columns during prediction
    categorical_cols = df.select_dtypes(include=["object"]).columns.tolist()
    
    df_encoded = pd.get_dummies(df, columns=categorical_cols, drop_first=True)
    
    X = df_encoded.drop("risk", axis=1)
    y = df_encoded["risk"]
    
    # Save feature names for reference in predictions
    feature_names = X.columns.tolist()
    
    # 3. Train Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    # 4. Standard Scaling of Continuous Columns
    # Only scale the continuous ones to keep others intact or scale everything
    # Scaling everything is what was done in the notebook, so we scale everything.
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # 5. Fit Logistic Regression
    model = LogisticRegression(max_iter=10000, random_state=42)
    model.fit(X_train_scaled, y_train)
    
    # Evaluate
    train_pd = model.predict_proba(X_train_scaled)[:, 1]
    test_pd = model.predict_proba(X_test_scaled)[:, 1]
    
    train_auc = roc_auc_score(y_train, train_pd)
    test_auc = roc_auc_score(y_test, test_pd)
    
    print(f"Model trained successfully.")
    print(f"Train AUC: {train_auc:.4f} | Train Gini: {2*train_auc-1:.4f}")
    print(f"Test AUC : {test_auc:.4f} | Test Gini : {2*test_auc-1:.4f}")
    
    # 6. Save Model, Scaler, Columns, and LGD mapping
    model_data = {
        "model": model,
        "scaler": scaler,
        "feature_names": feature_names,
        "categorical_cols": categorical_cols,
        "training_columns": X.columns.tolist()
    }
    
    model_path = os.path.join(model_dir, "credit_risk_model.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(model_data, f)
        
    print(f"Saved model components to {model_path}")
    return model_data

# Loss Given Default (LGD) Mapping
LGD_MAP = {
    'A30': 0.80,  # no credits taken = high uncertainty
    'A31': 0.70,  # all credits paid back duly
    'A32': 0.50,  # existing credits paid back duly
    'A33': 0.60,  # delay in paying off
    'A34': 0.30,  # critical account
}

def calculate_metrics(pd_val, credit_amount, credit_history):
    # LGD proxy
    lgd = LGD_MAP.get(credit_history, 0.45)
    
    # EAD is credit amount
    ead = float(credit_amount)
    
    # Expected Loss (EL)
    el = pd_val * lgd * ead
    
    # Scorecard calculation
    # Target score 600 at odds of 50:1, PDO = 20
    # factor = 20 / ln(2) = 28.8539
    # offset = 600 - factor * ln(50) = 487.1229
    factor = 28.8539
    offset = 487.1229
    
    # Log-odds of good credit vs bad credit
    # odds = (1 - PD) / PD
    # Avoid log(0) or division by zero
    pd_val = clip_pd(pd_val)
    odds = (1.0 - pd_val) / pd_val
    score = int(round(offset + factor * np.log(odds)))
    
    # Decision rule
    if pd_val < 0.30:
        decision = "Approve"
    elif pd_val < 0.60:
        decision = "Review"
    else:
        decision = "Reject"
        
    return {
        "PD": float(pd_val),
        "LGD": float(lgd),
        "EAD": float(ead),
        "ExpectedLoss": float(el),
        "Score": score,
        "Decision": decision
    }

def clip_pd(pd_val):
    return np.clip(pd_val, 0.0001, 0.9999)

if __name__ == "__main__":
    train_and_save_model()
