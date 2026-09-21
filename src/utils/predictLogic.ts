import { modelArtifact } from '../ml/modelArtifact';

export function calculatePrediction(data: Record<string, string | number>) {
  // 1. Prepare input vector
  let logit = modelArtifact.intercept;
  const driverImpacts: any[] = [];
  const protectiveImpacts: any[] = [];

  // Numerical features scaling and adding to logit
  modelArtifact.numericalFeatures.forEach(feat => {
    const val = Number(data[feat]) || 0;
    const stats = modelArtifact.numericalStats[feat as keyof typeof modelArtifact.numericalStats];
    const scaledVal = (val - stats.mean) / stats.scale;
    const coef = modelArtifact.coefficients[feat as keyof typeof modelArtifact.coefficients] || 0;
    const contribution = scaledVal * coef;
    
    logit += contribution;

    if (Math.abs(contribution) > 0.1) {
      if (contribution > 0) {
        driverImpacts.push({ factor: `High ${feat}`, impact: contribution, originalValue: val });
      } else {
        protectiveImpacts.push({ factor: `Low ${feat}`, impact: contribution, originalValue: val });
      }
    }
  });

  // Categorical features
  modelArtifact.categoricalFeatures.forEach(feat => {
    const val = data[feat];
    const dummyColName = `${feat}_${val}`;
    
    if (modelArtifact.features.includes(dummyColName)) {
      const coef = modelArtifact.coefficients[dummyColName as keyof typeof modelArtifact.coefficients] || 0;
      logit += coef;

      if (Math.abs(coef) > 0.1) {
        if (coef > 0) {
          driverImpacts.push({ factor: `${feat}: ${val}`, impact: coef });
        } else {
          protectiveImpacts.push({ factor: `${feat}: ${val}`, impact: coef });
        }
      }
    }
  });

  // 2. Calculate probability (sigmoid)
  const probability = 1 / (1 + Math.exp(-logit));
  const riskScore = Math.round(probability * 100);
  
  let riskLevel = 'Low';
  let retentionPriority = 'Low';
  if (riskScore >= 67) {
    riskLevel = 'High';
    retentionPriority = 'High';
  } else if (riskScore >= 34) {
    riskLevel = 'Medium';
    retentionPriority = 'Medium';
  }

  // Sort impacts
  driverImpacts.sort((a, b) => b.impact - a.impact);
  protectiveImpacts.sort((a, b) => a.impact - b.impact);

  // Map to business recommendations
  const recommendations: string[] = [];
  const driversToDisplay = driverImpacts.slice(0, 4).map(d => {
    let impactLabel = 'High';
    if (d.impact < 0.5) impactLabel = 'Medium';
    if (d.impact < 0.2) impactLabel = 'Low';
    
    if (d.factor.includes('Contract: Month-to-month') && !recommendations.includes('Review Contract Options')) {
      recommendations.push('Review Contract Options');
    }
    if (d.factor.includes('Fiber optic') && !recommendations.includes('Review Service Experience')) {
      recommendations.push('Review Service Experience');
    }
    if (d.factor.includes('tenure') && !recommendations.includes('Early-stage retention intervention')) {
      recommendations.push('Early-stage retention intervention');
    }
    if (d.factor.includes('MonthlyCharges') && !recommendations.includes('Review plan value and pricing perception')) {
      recommendations.push('Review plan value and pricing perception');
    }

    return { factor: d.factor, impact: `${impactLabel} impact`, raw: d.impact };
  });

  const protectiveToDisplay = protectiveImpacts.slice(0, 3).map(p => {
    return { factor: p.factor, impact: 'Protective signal', raw: p.impact };
  });

  if (recommendations.length === 0) {
    recommendations.push('Consider targeted retention offer');
    recommendations.push('Proactive support outreach');
  }

  const monthlyCharges = Number(data['MonthlyCharges']) || 0;
  const revenueExposure = monthlyCharges * probability;

  return {
    churn_probability: Number(probability.toFixed(4)),
    risk_score: riskScore,
    risk_level: riskLevel,
    top_drivers: driversToDisplay,
    protective_factors: protectiveToDisplay,
    monthly_charges: monthlyCharges,
    estimated_monthly_revenue_exposure: Number(revenueExposure.toFixed(2)),
    retention_priority: retentionPriority,
    retention_considerations: recommendations.slice(0, 4),
    executive_summary: `This customer is classified as ${riskLevel.toLowerCase()} churn risk, with a ${riskScore}% estimated probability of churning. The strongest contributing signals include ${driversToDisplay.map(d=>d.factor).join(', ')}. The account currently generates ₹${monthlyCharges.toFixed(2)} in monthly charges, creating an estimated ₹${revenueExposure.toFixed(2)} in monthly revenue exposure based on the model's risk estimate.`
  };
}
