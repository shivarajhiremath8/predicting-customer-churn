// Generated Model Artifact for Logistic Regression

export const modelArtifact = {
  intercept: -1.3400796024057202,
  numericalStats: {
  "tenure": {
    "mean": 32.373091941782036,
    "scale": 24.422371131887495
  },
  "MonthlyCharges": {
    "mean": 64.86425275115373,
    "scale": 30.086653726010134
  },
  "TotalCharges": {
    "mean": 2287.087948171814,
    "scale": 2262.997038518594
  }
},
  coefficients: {
  "tenure": -1.363827511177552,
  "MonthlyCharges": -0.3350579538969424,
  "TotalCharges": 0.6612212143128662,
  "gender_Male": -0.05140254974650486,
  "SeniorCitizen_1": 0.160949694198842,
  "Partner_Yes": 0.054089736235423645,
  "Dependents_Yes": -0.15953599827352014,
  "PhoneService_Yes": -0.5150401833074275,
  "MultipleLines_No phone service": -0.08238744578441388,
  "MultipleLines_Yes": 0.28993473500769074,
  "InternetService_Fiber optic": 1.0006218889288745,
  "InternetService_No": -0.1498999866951728,
  "OnlineSecurity_No internet service": -0.1498999866951728,
  "OnlineSecurity_Yes": -0.40057394927488377,
  "OnlineBackup_No internet service": -0.1498999866951728,
  "OnlineBackup_Yes": -0.14318725454903677,
  "DeviceProtection_No internet service": -0.1498999866951728,
  "DeviceProtection_Yes": 0.006601386706475587,
  "TechSupport_No internet service": -0.1498999866951728,
  "TechSupport_Yes": -0.31900857071826294,
  "StreamingTV_No internet service": -0.1498999866951728,
  "StreamingTV_Yes": 0.26991940653067753,
  "StreamingMovies_No internet service": -0.1498999866951728,
  "StreamingMovies_Yes": 0.36733455304355067,
  "Contract_One year": -0.6338523568413053,
  "Contract_Two year": -1.3968520327855252,
  "PaperlessBilling_Yes": 0.33199894740023894,
  "PaymentMethod_Credit card (automatic)": -0.08793921814484842,
  "PaymentMethod_Electronic check": 0.320311687870216,
  "PaymentMethod_Mailed check": -0.03562324878094785
},
  features: ["tenure", "MonthlyCharges", "TotalCharges", "gender_Male", "SeniorCitizen_1", "Partner_Yes", "Dependents_Yes", "PhoneService_Yes", "MultipleLines_No phone service", "MultipleLines_Yes", "InternetService_Fiber optic", "InternetService_No", "OnlineSecurity_No internet service", "OnlineSecurity_Yes", "OnlineBackup_No internet service", "OnlineBackup_Yes", "DeviceProtection_No internet service", "DeviceProtection_Yes", "TechSupport_No internet service", "TechSupport_Yes", "StreamingTV_No internet service", "StreamingTV_Yes", "StreamingMovies_No internet service", "StreamingMovies_Yes", "Contract_One year", "Contract_Two year", "PaperlessBilling_Yes", "PaymentMethod_Credit card (automatic)", "PaymentMethod_Electronic check", "PaymentMethod_Mailed check"],
  numericalFeatures: ["tenure", "MonthlyCharges", "TotalCharges"],
  categoricalFeatures: ["gender", "SeniorCitizen", "Partner", "Dependents", "PhoneService", "MultipleLines", "InternetService", "OnlineSecurity", "OnlineBackup", "DeviceProtection", "TechSupport", "StreamingTV", "StreamingMovies", "Contract", "PaperlessBilling", "PaymentMethod"]
};
