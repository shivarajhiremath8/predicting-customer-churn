# RetainAI - Customer Retention Intelligence

**AI-Powered Customer Churn Prediction and Retention Decision System**

RetainAI is a complete, polished, live web application that takes customer information as input and returns a visually impressive customer churn assessment. It transforms machine learning predictions into a premium business-intelligence product.

## Problem Statement
A company has thousands of customers. Some are likely to leave, but the company doesn't know:
- Which customers are at risk?
- Why are they at risk?
- How serious is the risk?
- What kind of retention action should the business consider?

RetainAI answers these questions directly in a user-friendly, non-technical dashboard.

## Dataset
This project uses the **Kaggle Telco Customer Churn / IBM Telco Customer Churn dataset** (7,043 records). It predicts churn using 21 customer attributes across demographics, services, and billing relationships, without relying on target-derived fields.

## Architecture & Tech Stack

This project uses a unified monorepo deployment approach exclusively via Cloudflare Pages and GitHub.

- **Frontend:** React, Vite, TypeScript, Tailwind CSS, Recharts, Lucide Icons.
- **Backend / Prediction Engine:** Cloudflare Pages Functions (V8 Isolates).
- **Machine Learning:** Scikit-Learn, Pandas (for local training).
- **Hosting:** Cloudflare Pages (Directly connected to GitHub).

**Model Approach:** We evaluated Logistic Regression, Random Forest, and Gradient Boosting. We chose Logistic Regression for the final production model because its coefficients provide high interpretability—allowing us to explain exactly *why* a customer is at risk (risk drivers vs protective factors)—while maintaining excellent classification performance. 

The trained model's weights and configuration are exported as a portable TypeScript artifact (`modelArtifact.ts`), enabling instant, serverless edge prediction on Cloudflare without needing a heavy Python backend.

## How to Run Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

### 3. Local Functions Testing (Optional)
To test the Cloudflare Pages Functions locally alongside the frontend, use Wrangler:
```bash
npx wrangler pages dev dist
```

## How to Retrain the Model

If you wish to retrain the ML model on new data:
1. Ensure you have Python 3 installed.
2. Install the required data science packages: `pip install pandas numpy scikit-learn`
3. Place your raw dataset at `data/raw/WA_Fn-UseC_-Telco-Customer-Churn.csv`.
4. Run the training script:
```bash
python scripts/train_model.py
```
This will automatically generate the new `modelArtifact.ts` and insights JSON files.

## How to Deploy to Cloudflare

1. Push this repository to GitHub.
2. Log in to your Cloudflare Dashboard.
3. Go to **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git**.
4. Select this repository.
5. Set the build command to `npm run build` and output directory to `dist`.
6. Cloudflare will automatically build the frontend and deploy the `functions/api` endpoints alongside it.

## Limitations
- Predictions are model-estimated probabilities, not guaranteed certainties.
- Recommendations are decision-support suggestions, not guaranteed solutions.
- The model is trained specifically on the IBM Telco Customer Churn dataset and represents that specific business context.

## Live Demo
*Cloudflare deployment URL will be generated automatically upon connecting the repository.*
