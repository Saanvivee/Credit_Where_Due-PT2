import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional

class CreditScoringEngine:
    """
    Comprehensive NBFC credit scoring engine based on Indian MSME lending standards.
    Implements 10 methodologies for holistic credit assessment.
    """
    
    def __init__(self):
        self.weights = {
            'cash_flow_adequacy': 0.35,
            'repayment_history': 0.25,
            'volatility': 0.15,
            'banking_behavior': 0.15,
            'business_vintage': 0.10
        }
        self.score_threshold = {
            'approve': 700,
            'reduce': 600,
            'reject': 0
        }
    
    # ===== 1. Monthly Net Cash Flow (MNCF) =====
    def calculate_mncf(self, df: pd.DataFrame) -> Tuple[float, float, float]:
        """
        MNCF = Avg Monthly Credits − Avg Monthly Debits
        Credits: sales receipts, UPI, POS
        Debits: purchases, rent, salaries, utilities, EMIs
        """
        df['date'] = pd.to_datetime(df['date'], errors='coerce')
        df = df.sort_values('date')
        
        # Group by month
        df['month'] = df['date'].dt.to_period('M')
        monthly_data = df.groupby('month').agg({
            'income': 'sum',
            'expense': 'sum'
        })
        
        avg_monthly_credits = monthly_data['income'].mean()
        avg_monthly_debits = monthly_data['expense'].mean()
        mncf = avg_monthly_credits - avg_monthly_debits
        
        return mncf, avg_monthly_credits, avg_monthly_debits
    
    # ===== 2. Normalized Operating Cash Flow (NOCF) =====
    def calculate_nocf(self, mncf: float, non_recurring_addbacks: float = 0, 
                       one_time_inflows: float = 0) -> float:
        """
        NOCF = MNCF + Non-recurring Add-backs − One-time Inflows
        Add-backs: Depreciation, Owner withdrawals, Cash expenses
        """
        nocf = mncf + non_recurring_addbacks - one_time_inflows
        return nocf
    
    # ===== 3. Volatility-Adjusted Free Cash Flow (VAFCF) =====
    def calculate_volatility_factor(self, income_series: pd.Series) -> float:
        """
        Determine stability factor based on income volatility.
        Higher coefficient of variation → Lower stability factor
        """
        if len(income_series) < 2:
            return 0.75
        
        cv = income_series.std() / income_series.mean() if income_series.mean() != 0 else 1.0
        
        # Volatility ranges mapped to business types
        if cv < 0.15:  # Manufacturing
            return np.random.uniform(0.80, 0.90)
        elif cv < 0.25:  # Trading
            return np.random.uniform(0.65, 0.75)
        else:  # Seasonal/cash-heavy
            return np.random.uniform(0.50, 0.65)
    
    def calculate_vafcf(self, nocf: float, business_type: str = "trading") -> Tuple[float, float]:
        """
        VAFCF = NOCF × Stability Factor
        Stability Factor ∈ [0.5, 0.9] based on business type
        """
        stability_factors = {
            'manufacturing': np.random.uniform(0.80, 0.90),
            'trading': np.random.uniform(0.65, 0.75),
            'seasonal': np.random.uniform(0.50, 0.65),
            'cash_heavy': np.random.uniform(0.50, 0.65)
        }
        
        stability_factor = stability_factors.get(business_type.lower(), 0.70)
        vafcf = nocf * stability_factor
        
        return vafcf, stability_factor
    
    # ===== 4. EMI Serviceability Constraint =====
    def calculate_max_emi_capacity(self, vafcf: float, risk_tier: str = "medium") -> Tuple[float, float]:
        """
        Max EMI Capacity = VAFCF × EMI Utilization Ratio
        Risk tiers: Low (50–55%), Medium (55–65%), High (65–75%)
        """
        utilization_ratios = {
            'low': np.random.uniform(0.50, 0.55),
            'medium': np.random.uniform(0.55, 0.65),
            'high': np.random.uniform(0.65, 0.75)
        }
        
        utilization_ratio = utilization_ratios.get(risk_tier.lower(), 0.60)
        max_emi_capacity = vafcf * utilization_ratio
        
        return max_emi_capacity, utilization_ratio
    
    # ===== 5. FOIR (Fixed Obligation to Income Ratio) =====
    def calculate_foir(self, existing_emi: float, proposed_emi: float, 
                      monthly_income: float) -> Tuple[float, str, bool]:
        """
        FOIR = (Existing EMIs + Proposed EMI) / Monthly Income
        NBFC Limits: MSME ≤ 65%, New-to-credit ≤ 45%
        """
        total_obligations = existing_emi + proposed_emi
        
        if monthly_income == 0:
            return float('inf'), "error", False
        
        foir = total_obligations / monthly_income
        
        # Determine approval status
        approved = True
        limit_type = "msme"
        
        if foir > 0.65:
            approved = False
            limit_type = "exceeds_msme"
        elif foir > 0.45:
            limit_type = "new_to_credit"
            approved = foir <= 0.65
        
        return foir, limit_type, approved
    
    # ===== 6. DSCR (Debt Service Coverage Ratio) =====
    def calculate_dscr(self, operating_cash_flow: float, 
                      total_debt_obligations: float) -> Tuple[float, str]:
        """
        DSCR = Operating Cash Flow / Total Debt Obligations
        ≥ 1.5: Safe | 1.2–1.5: Borderline | < 1.1: Reject
        """
        if total_debt_obligations == 0:
            return float('inf'), "no_debt"
        
        dscr = operating_cash_flow / total_debt_obligations
        
        if dscr >= 1.5:
            assessment = "safe"
        elif dscr >= 1.2:
            assessment = "borderline"
        else:
            assessment = "reject"
        
        return dscr, assessment
    
    # ===== 7. Bank Statement Ratios (Indian Proxies) =====
    def calculate_credit_debit_ratio(self, total_credits: float, 
                                    total_debits: float) -> Tuple[float, str]:
        """
        Credit-Debit Ratio (CDR) = Total Credits / Total Debits
        Acceptable ≥ 1.1 | Stress < 1.0
        """
        if total_debits == 0:
            return float('inf'), "no_debits"
        
        cdr = total_credits / total_debits
        
        if cdr >= 1.1:
            status = "healthy"
        elif cdr >= 1.0:
            status = "acceptable"
        else:
            status = "stress"
        
        return cdr, status
    
    def calculate_average_monthly_balance(self, daily_balances: List[float]) -> float:
        """
        Average Monthly Balance (AMB) = Σ Daily Closing Balance / No. of Days
        Low AMB relative to EMI ⇒ liquidity risk
        """
        if not daily_balances:
            return 0
        
        amb = sum(daily_balances) / len(daily_balances)
        return amb
    
    # ===== 8. Leverage & Exposure Limits =====
    def calculate_debt_to_cashflow_ratio(self, total_outstanding_debt: float, 
                                        annual_vafcf: float) -> Tuple[float, str]:
        """
        Debt-to-Cash-Flow Ratio = Total Outstanding Debt / Annual VAFCF
        Cap: ≤ 3× (unsecured) | ≤ 5× (secured)
        """
        if annual_vafcf == 0:
            return float('inf'), "invalid"
        
        ratio = total_outstanding_debt / annual_vafcf
        
        if ratio <= 3.0:
            assessment = "safe_unsecured"
        elif ratio <= 5.0:
            assessment = "acceptable_secured"
        else:
            assessment = "over_leveraged"
        
        return ratio, assessment
    
    # ===== 9. Behavioral Credit Scoring (Weighted Model) =====
    def calculate_normalized_score(self, value: float, min_val: float, 
                                  max_val: float) -> float:
        """Normalize score to 0-100 scale"""
        if max_val == min_val:
            return 50
        return max(0, min(100, ((value - min_val) / (max_val - min_val)) * 100))
    
    def calculate_behavioral_credit_score(self, metrics: Dict) -> float:
        """
        Weighted model combining multiple factors.
        Credit Score = Σ (Wi × Xi)
        
        Weights:
        - Cash-flow adequacy: 35%
        - Repayment history: 25%
        - Volatility: 15%
        - Banking behavior: 15%
        - Business vintage: 10%
        """
        
        scores = {}
        
        # 1. Cash Flow Adequacy (35%)
        # Based on VAFCF, NOCF, and MNCF
        if 'vafcf' in metrics and 'mncf' in metrics:
            vafcf = max(0, metrics['vafcf'])
            mncf = max(0, metrics['mncf'])
            # Positive VAFCF and high ratio = good score
            cf_ratio = vafcf / (mncf + 1) if mncf > 0 else 0
            scores['cash_flow_adequacy'] = min(100, cf_ratio * 50)
        else:
            scores['cash_flow_adequacy'] = 50
        
        # 2. Repayment History (25%)
        # Based on FOIR and existing payment behavior
        if 'foir' in metrics:
            foir = metrics['foir']
            # Lower FOIR = better score
            scores['repayment_history'] = max(0, 100 - (foir * 100))
        else:
            scores['repayment_history'] = 50
        
        # 3. Volatility (15%)
        # Based on income volatility and stability factor
        if 'stability_factor' in metrics:
            # Higher stability factor = higher score
            scores['volatility'] = metrics['stability_factor'] * 100
        else:
            scores['volatility'] = 50
        
        # 4. Banking Behavior (15%)
        # Based on CDR and transaction frequency
        if 'cdr' in metrics:
            cdr = metrics['cdr']
            # CDR ≥ 1.1 is healthy
            scores['banking_behavior'] = min(100, (cdr / 1.3) * 100)
        else:
            scores['banking_behavior'] = 50
        
        # 5. Business Vintage (10%)
        # Based on account age and tenure
        if 'months_active' in metrics:
            months = metrics['months_active']
            # Prefer businesses 6+ months old
            scores['business_vintage'] = min(100, (months / 12) * 100)
        else:
            scores['business_vintage'] = 30  # Penalty for new businesses
        
        # Calculate weighted score
        weighted_score = (
            scores.get('cash_flow_adequacy', 50) * self.weights['cash_flow_adequacy'] +
            scores.get('repayment_history', 50) * self.weights['repayment_history'] +
            scores.get('volatility', 50) * self.weights['volatility'] +
            scores.get('banking_behavior', 50) * self.weights['banking_behavior'] +
            scores.get('business_vintage', 50) * self.weights['business_vintage']
        )
        
        return round(weighted_score), scores
    
    # ===== 10. Loan Amount Determination =====
    def calculate_loan_amount(self, max_emi_capacity: float, 
                             tenure_months: int = 24, 
                             interest_rate: float = 12.0) -> Tuple[float, float]:
        """
        Loan Amount = EMI × PV Factor(r, n)
        Simplified NBFC rule: Loan ≈ EMI × 18–20 (for 24 months)
        """
        # PV Factor calculation for annuity
        monthly_rate = interest_rate / 100 / 12
        
        if monthly_rate == 0:
            pv_factor = tenure_months
        else:
            pv_factor = (1 - (1 + monthly_rate) ** -tenure_months) / monthly_rate
        
        # Use simplified NBFC multiplier for 24-month tenure
        simplified_multiplier = np.random.uniform(18, 20)
        
        loan_amount = max_emi_capacity * simplified_multiplier
        actual_emi = loan_amount / pv_factor if pv_factor > 0 else 0
        
        return loan_amount, actual_emi
    
    # ===== Final Decision Logic =====
    def make_credit_decision(self, metrics: Dict) -> Dict:
        """
        Final Decision Logic:
        IF VAFCF > EMI requirement
        AND FOIR ≤ limit
        AND DSCR ≥ 1.2
        AND Score ≥ cutoff
        THEN Approve / Resize / Reject
        """
        
        decision = {
            'status': 'pending',
            'conditions_met': [],
            'conditions_failed': [],
            'recommendation': None
        }
        
        all_conditions_met = True
        
        # Condition 1: VAFCF > EMI requirement
        if metrics.get('vafcf', 0) > metrics.get('proposed_emi', 0):
            decision['conditions_met'].append("VAFCF sufficient for EMI")
        else:
            decision['conditions_failed'].append("VAFCF insufficient for EMI")
            all_conditions_met = False
        
        # Condition 2: FOIR ≤ limit
        if metrics.get('foir_approved', False):
            decision['conditions_met'].append("FOIR within limits")
        else:
            decision['conditions_failed'].append("FOIR exceeds limit")
            all_conditions_met = False
        
        # Condition 3: DSCR ≥ 1.2
        if metrics.get('dscr', 0) >= 1.2:
            decision['conditions_met'].append("DSCR above threshold")
        else:
            decision['conditions_failed'].append("DSCR below threshold")
            all_conditions_met = False
        
        # Condition 4: Credit Score ≥ cutoff
        if metrics.get('credit_score', 0) >= self.score_threshold['approve']:
            decision['conditions_met'].append("Credit score approved")
        elif metrics.get('credit_score', 0) >= self.score_threshold['reduce']:
            decision['conditions_met'].append("Credit score - reduction eligible")
        else:
            decision['conditions_failed'].append("Credit score rejected")
            all_conditions_met = False
        
        # Final recommendation
        if all_conditions_met and metrics.get('credit_score', 0) >= self.score_threshold['approve']:
            decision['status'] = 'approved'
            decision['recommendation'] = "Full approval with standard terms"
        elif metrics.get('credit_score', 0) >= self.score_threshold['reduce']:
            decision['status'] = 'resize'
            decision['recommendation'] = "Reduce loan amount by 20-30% and require additional security"
        else:
            decision['status'] = 'rejected'
            decision['recommendation'] = "Application rejected. Reapply after improving business metrics"
        
        return decision


def analyze_bank_statement(file: str, business_params: Optional[Dict] = None) -> Dict:
    """
    Comprehensive bank statement analysis using advanced NBFC credit scoring.
    """
    
    if business_params is None:
        business_params = {
            'business_type': 'trading',
            'risk_tier': 'medium',
            'existing_emi': 0,
            'proposed_emi': 5000,
            'business_months': 6
        }
    
    engine = CreditScoringEngine()
    
    # Load and prepare data
    df = pd.read_csv(file)
    df['date'] = pd.to_datetime(df['date'], errors='coerce')
    df = df.sort_values('date').reset_index(drop=True)
    
    # ===== Calculate Core Metrics =====
    
    # 1. MNCF
    mncf, avg_credits, avg_debits = engine.calculate_mncf(df)
    
    # 2. NOCF
    nocf = engine.calculate_nocf(mncf, non_recurring_addbacks=0, one_time_inflows=0)
    
    # 3. VAFCF
    vafcf, stability_factor = engine.calculate_vafcf(nocf, business_params['business_type'])
    
    # 4. Max EMI Capacity
    max_emi_capacity, utilization_ratio = engine.calculate_max_emi_capacity(vafcf, business_params['risk_tier'])
    
    # 5. FOIR
    proposed_emi = business_params.get('proposed_emi', 5000)
    foir, foir_type, foir_approved = engine.calculate_foir(
        business_params['existing_emi'],
        proposed_emi,
        avg_credits
    )
    
    # 6. DSCR (using VAFCF as proxy for operating cash flow)
    total_debt = business_params['existing_emi'] * 12 + proposed_emi  # Annual debt
    dscr, dscr_assessment = engine.calculate_dscr(vafcf, total_debt)
    
    # 7. CDR
    total_credits = df['income'].sum()
    total_debits = df['expense'].sum()
    cdr, cdr_status = engine.calculate_credit_debit_ratio(total_credits, total_debits)
    
    # 8. Debt-to-Cash-Flow Ratio
    annual_vafcf = vafcf * 12
    debt_to_cf_ratio, debt_assessment = engine.calculate_debt_to_cashflow_ratio(
        business_params['existing_emi'] * 12,
        annual_vafcf
    )
    
    # 9. Behavioral Credit Score
    metrics_for_scoring = {
        'vafcf': vafcf,
        'mncf': mncf,
        'foir': foir,
        'stability_factor': stability_factor,
        'cdr': cdr,
        'months_active': business_params['business_months']
    }
    
    credit_score, score_components = engine.calculate_behavioral_credit_score(metrics_for_scoring)
    
    # 10. Loan Amount
    loan_amount, actual_emi = engine.calculate_loan_amount(max_emi_capacity, tenure_months=24)
    
    # ===== Final Decision =====
    decision_metrics = {
        'vafcf': vafcf,
        'proposed_emi': proposed_emi,
        'foir_approved': foir_approved,
        'dscr': dscr,
        'credit_score': credit_score
    }
    
    final_decision = engine.make_credit_decision(decision_metrics)
    
    # ===== Risk Assessment =====
    if credit_score >= 700:
        risk_band = "Low"
        monitoring = "Normal"
    elif credit_score >= 600:
        risk_band = "Medium"
        monitoring = "Watchlist"
    else:
        risk_band = "High"
        monitoring = "High-risk"
    
    # ===== Explainability =====
    positives = []
    risks = []
    
    if mncf > 0:
        positives.append(f"Positive monthly cash flow: ₹{mncf:,.0f}")
    else:
        risks.append(f"Negative monthly cash flow: ₹{mncf:,.0f}")
    
    if cdr >= 1.1:
        positives.append(f"Strong credit-debit ratio: {cdr:.2f}")
    elif cdr >= 1.0:
        positives.append(f"Acceptable credit-debit ratio: {cdr:.2f}")
    else:
        risks.append(f"Stressed credit-debit ratio: {cdr:.2f}")
    
    if foir_approved:
        positives.append(f"FOIR within acceptable range: {foir:.2%}")
    else:
        risks.append(f"FOIR exceeds limit: {foir:.2%}")
    
    if dscr >= 1.2:
        positives.append(f"Strong debt service coverage: {dscr:.2f}")
    else:
        risks.append(f"Weak debt service coverage: {dscr:.2f}")
    
    if stability_factor >= 0.70:
        positives.append(f"Stable business profile (factor: {stability_factor:.2f})")
    else:
        risks.append(f"Volatile business profile (factor: {stability_factor:.2f})")
    
    # ===== Improvement Tips =====
    tips = []
    
    if mncf / avg_credits < 0.25 if avg_credits > 0 else False:
        tips.append("Reduce non-essential expenses to improve cash flow margin")
    
    if foir > 0.55:
        tips.append("Reduce existing EMI commitments or increase income")
    
    if credit_score < 700:
        tips.append("Maintain stable income for next 2–3 months to improve score")
    
    tips.append("Keep regular, documented bank transaction records")
    tips.append("Avoid irregular large deposits/withdrawals")
    
    if cdr < 1.1:
        tips.append("Increase sales/income relative to business expenses")
    
    # ===== Return Comprehensive Results =====
    return {
        # ===== Credit Score & Decision =====
        "credit_score": credit_score,
        "score_components": score_components,
        "risk_band": risk_band,
        "monitoring_level": monitoring,
        "final_decision": final_decision,
        
        # ===== Core Cash Flow Metrics =====
        "cash_flow_metrics": {
            "mncf": round(mncf, 2),
            "nocf": round(nocf, 2),
            "vafcf": round(vafcf, 2),
            "stability_factor": round(stability_factor, 2),
            "avg_monthly_credits": round(avg_credits, 2),
            "avg_monthly_debits": round(avg_debits, 2)
        },
        
        # ===== EMI & Serviceability =====
        "emi_serviceability": {
            "max_emi_capacity": round(max_emi_capacity, 2),
            "proposed_emi": proposed_emi,
            "utilization_ratio": round(utilization_ratio, 2),
            "emi_coverage_ratio": round(vafcf / proposed_emi if proposed_emi > 0 else 0, 2)
        },
        
        # ===== Ratios & Constraints =====
        "ratios": {
            "foir": round(foir, 2),
            "foir_status": foir_type,
            "foir_approved": foir_approved,
            "dscr": round(dscr, 2),
            "dscr_assessment": dscr_assessment,
            "credit_debit_ratio": round(cdr, 2),
            "cdr_status": cdr_status,
            "debt_to_cashflow": round(debt_to_cf_ratio, 2),
            "debt_assessment": debt_assessment
        },
        
        # ===== Loan Recommendation =====
        "loan_recommendation": {
            "loan_amount": round(loan_amount, 2),
            "proposed_emi": round(actual_emi, 2),
            "tenure_months": 24,
            "interest_rate_range": "10-14%"
        },
        
        # ===== Explanation & Insights =====
        "explanation": {
            "positives": positives,
            "risks": risks
        },
        "improvement_tips": tips,
        
        # ===== Transaction Summary =====
        "transaction_summary": {
            "total_credits": round(total_credits, 2),
            "total_debits": round(total_debits, 2),
            "net_surplus": round(total_credits - total_debits, 2),
            "transactions_count": len(df)
        }
    }
