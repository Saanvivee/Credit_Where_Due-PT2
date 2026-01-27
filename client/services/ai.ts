import type { MSMEData, CreditAssessment, AggregatedInsight, LoanScheme } from "@shared/types";

/**
 * AI Service Layer - Handles all AI logic independent of UI
 * This separation ensures AI logic can be reused, tested, and potentially
 * moved to backend without UI changes
 */

/**
 * Generate credit assessment based on MSME data
 * This is a simulation of AI credit scoring
 */
export function generateCreditAssessment(data: Partial<MSMEData>): CreditAssessment {
  let score = 300; // Base score

  // Revenue stability (max +200 points)
  if (data.annualRevenue) {
    const revenueScore = Math.min((data.annualRevenue / 10000000) * 200, 200);
    score += revenueScore;
  }

  // Years in business (max +150 points)
  if (data.yearsInBusiness) {
    const yearsScore = Math.min(data.yearsInBusiness * 15, 150);
    score += yearsScore;
  }

  // Employee count as stability indicator (max +100 points)
  if (data.employeeCount) {
    const employeeScore = Math.min((data.employeeCount / 100) * 100, 100);
    score += employeeScore;
  }

  // Credit history (bonus/penalty)
  if (data.creditHistory) {
    const historyBonus = {
      excellent: 150,
      good: 100,
      fair: 50,
      poor: -50,
    };
    score += historyBonus[data.creditHistory] || 0;
  }

  // Repayment history (bonus/penalty)
  if (data.repaymentHistory) {
    const repaymentBonus = {
      "on-time": 100,
      delayed: -50,
      default: -150,
    };
    score += repaymentBonus[data.repaymentHistory] || 0;
  }

  // Existing loans (penalty)
  if (data.existingLoans && data.existingLoans > 0) {
    score -= Math.min(data.existingLoans * 20, 100);
  }

  // Cap score between 300-900
  score = Math.max(300, Math.min(900, Math.round(score)));

  // Determine risk level based on score
  let riskLevel: "very-low" | "low" | "medium" | "high" | "very-high";
  if (score >= 750) riskLevel = "very-low";
  else if (score >= 650) riskLevel = "low";
  else if (score >= 550) riskLevel = "medium";
  else if (score >= 450) riskLevel = "high";
  else riskLevel = "very-high";

  // Calculate loan eligibility
  const eligible = score >= 450;
  let maxAmount = 0;

  if (eligible) {
    const revenueBase = (data.annualRevenue || 0) * 0.5; // 50% of annual revenue
    const scoreMultiplier = score / 900; // Score as multiplier
    maxAmount = Math.round(revenueBase * scoreMultiplier);
  }

  const recommendedAmount = Math.round(maxAmount * 0.7);

  // Generate improvement areas based on weak spots
  const improvementAreas: string[] = [];
  if (!data.yearsInBusiness || data.yearsInBusiness < 2) {
    improvementAreas.push("Establish longer business track record");
  }
  if (!data.creditHistory || data.creditHistory === "poor") {
    improvementAreas.push("Improve credit history");
  }
  if (data.repaymentHistory === "delayed" || data.repaymentHistory === "default") {
    improvementAreas.push("Maintain on-time loan repayments");
  }
  if ((data.annualRevenue || 0) < 5000000) {
    improvementAreas.push("Increase business revenue");
  }
  if ((data.employeeCount || 0) < 5) {
    improvementAreas.push("Expand workforce");
  }

  // Generate recommendations
  const recommendations: string[] = [];
  if (riskLevel === "very-low" || riskLevel === "low") {
    recommendations.push("Excellent credit profile - consider higher loan amounts for expansion");
    recommendations.push("You qualify for premium loan schemes with favorable terms");
  } else if (riskLevel === "medium") {
    recommendations.push("Build additional collateral to strengthen application");
    recommendations.push("Consider smaller loan amount initially to build payment history");
  } else {
    recommendations.push("Work on credit score before applying for larger loans");
    recommendations.push("Explore government-backed schemes designed for emerging businesses");
  }

  return {
    creditScore: score,
    riskLevel,
    loanEligibility: {
      eligible,
      maxAmount,
      recommendedAmount,
    },
    improvementAreas: improvementAreas.slice(0, 3),
    recommendations,
    generatedAt: new Date(),
  };
}

/**
 * Generate aggregated insights from multiple MSME assessments
 */
export function generateAggregatedInsights(
  assessments: CreditAssessment[],
  msmeDataList: Partial<MSMEData>[]
): AggregatedInsight {
  const totalMSMEs = assessments.length;
  const averageCreditScore = totalMSMEs > 0 ? Math.round(assessments.reduce((sum, a) => sum + a.creditScore, 0) / totalMSMEs) : 0;

  // Distribution by risk
  const distributionByRisk: Record<string, number> = {
    "very-low": 0,
    low: 0,
    medium: 0,
    high: 0,
    "very-high": 0,
  };
  assessments.forEach((a) => {
    distributionByRisk[a.riskLevel]++;
  });

  // District distribution (simulated)
  const distributionByDistrict: Record<string, number> = {};
  msmeDataList.forEach((data) => {
    const district = data.businessAddress?.split(",").slice(-2)[0] || "Unknown";
    distributionByDistrict[district] = (distributionByDistrict[district] || 0) + 1;
  });

  // Sector distribution (simulated based on business type)
  const distributionBySector: Record<string, number> = {};
  msmeDataList.forEach((data) => {
    const sector = data.businessType || "Other";
    distributionBySector[sector] = (distributionBySector[sector] || 0) + 1;
  });

  // Identify credit gaps
  const creditGaps = Object.entries(distributionBySector)
    .map(([sector, count]) => {
      const avgScoreInSector = assessments
        .filter((_, i) => msmeDataList[i]?.businessType === sector)
        .reduce((sum, a) => sum + a.creditScore, 0) / Math.max(count, 1);
      return {
        sector,
        gap: Math.max(0, 600 - avgScoreInSector), // Target 600, gap is difference
      };
    })
    .sort((a, b) => b.gap - a.gap);

  // Generate recommended schemes based on analysis
  const recommendedSchemes: LoanScheme[] = generateRecommendedSchemes(
    averageCreditScore,
    distributionBySector
  );

  return {
    totalMSMEs,
    averageCreditScore,
    distributionByRisk,
    distributionByDistrict,
    distributionBySector,
    creditGaps: creditGaps.slice(0, 5),
    recommendedSchemes,
    timestamp: new Date(),
  };
}

/**
 * Generate loan scheme recommendations based on market analysis
 */
function generateRecommendedSchemes(avgScore: number, _sectorDistribution: Record<string, number>): LoanScheme[] {
  const schemes: LoanScheme[] = [];

  // Scheme for high-credit MSMEs
  if (avgScore >= 650) {
    schemes.push({
      id: "prime-growth",
      name: "Prime Growth Scheme",
      description: "For MSMEs with excellent credit history seeking expansion loans",
      eligibilityCriteria: ["Credit score > 650", "Annual revenue > 50 lakh", "2+ years in business"],
      interestRate: 7.5,
      maxLoanAmount: 5000000,
      tenure: 84,
      targetMSMETypes: ["Manufacturing", "Services", "Trading"],
    });
  }

  // Scheme for medium-credit MSMEs
  if (avgScore >= 500) {
    schemes.push({
      id: "inclusive-growth",
      name: "Inclusive Growth Scheme",
      description: "For emerging MSMEs with potential for development",
      eligibilityCriteria: ["Credit score > 500", "Annual revenue > 10 lakh", "1+ year in business"],
      interestRate: 9.5,
      maxLoanAmount: 2000000,
      tenure: 60,
      targetMSMETypes: ["Retail", "Service", "Agriculture-based"],
    });
  }

  // Scheme for all MSMEs
  schemes.push({
    id: "startup-nurture",
    name: "Startup Nurture Scheme",
    description: "For new and emerging businesses with growth potential",
    eligibilityCriteria: ["Registered business", "Clear business plan", "Collateral not mandatory"],
    interestRate: 11.5,
    maxLoanAmount: 1000000,
    tenure: 48,
    targetMSMETypes: ["All sectors"],
  });

  return schemes;
}

/**
 * Generate AI risk assessment for lenders
 */
export function generateLenderRiskAssessment(assessment: CreditAssessment, percentile: number) {
  const riskAssessmentMap = {
    "very-low": "Exceptional credit profile with minimal default risk",
    low: "Strong financial position with manageable risk",
    medium: "Moderate risk profile, requires standard monitoring",
    high: "Elevated risk, requires enhanced due diligence",
    "very-high": "High default probability, recommend decline or structured products",
  };

  const recommendationMap = {
    "very-low": "approve" as const,
    low: "approve" as const,
    medium: "review" as const,
    high: "review" as const,
    "very-high": "reject" as const,
  };

  return {
    riskAssessment: riskAssessmentMap[assessment.riskLevel],
    recommendedAction: recommendationMap[assessment.riskLevel],
    comparisonMetrics: {
      scorePercentile: percentile,
      riskPercentile: 100 - percentile,
    },
  };
}
