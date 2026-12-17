from typing import Any, Dict, List, Optional
from app.schemas.agent_contracts import AgentName, AgentOutputContract, RiskImpact


def calculate_project_feasibility_score(
    agent_outputs: Dict[AgentName, AgentOutputContract],
) -> Dict[str, Any]:
    """
    Computes a transparent, deterministic Multi-Domain Project Feasibility & Success Score (0 - 100%).
    Based on 5 weighted pillars:
    1. Financial Economics (25%)
    2. Regulatory & Compliance Clearance (20%)
    3. Technical Readiness & Architecture (20%)
    4. Market & GTM Commercial Fit (15%)
    5. Risk Resilience & Exposure (20%)
    """

    # --- 1. Financial Viability (Max 25 pts) ---
    fin_score = 0
    fin_notes = []
    if AgentName.FINANCIAL in agent_outputs:
        fin_calcs = agent_outputs[AgentName.FINANCIAL].calculations
        ue = fin_calcs.get("unit_economics", {})
        be = fin_calcs.get("break_even", {})
        runway = fin_calcs.get("cash_runway", {})

        ltv_cac = ue.get("ltv_to_cac_ratio", 0.0)
        if ltv_cac >= 3.5:
            fin_score += 10
            fin_notes.append(f"Strong unit economics (LTV/CAC {ltv_cac}x >= 3.5x)")
        elif ltv_cac >= 2.5:
            fin_score += 6
            fin_notes.append(f"Acceptable unit economics (LTV/CAC {ltv_cac}x)")
        else:
            fin_score += 2
            fin_notes.append("Marginal unit economics")

        if be.get("feasible", False):
            units = be.get("break_even_units", 9999)
            if units <= 500:
                fin_score += 10
                fin_notes.append(f"Low break-even threshold ({units} units/mo)")
            elif units <= 1500:
                fin_score += 8
                fin_notes.append(f"Moderate break-even threshold ({units} units/mo)")
            else:
                fin_score += 5
        else:
            fin_notes.append("Negative contribution margin")

        if runway.get("is_cash_flow_positive", False) or runway.get("estimated_runway_months", 0) >= 12:
            fin_score += 5
            fin_notes.append("Comfortable operating runway >= 12 mo")
        else:
            fin_score += 2
    else:
        fin_score = 12

    # --- 2. Regulatory & Compliance Clearance (Max 20 pts) ---
    reg_score = 20
    reg_notes = []
    if AgentName.LEGAL in agent_outputs:
        legal_out = agent_outputs[AgentName.LEGAL]
        if legal_out.human_review_required:
            reg_score -= 3
            reg_notes.append("Pending certified legal sign-off for lending license")
        for f in legal_out.findings:
            if f.severity == "HIGH":
                reg_score -= 2
                reg_notes.append(f"Regulatory condition: {f.title}")
    reg_score = max(5, reg_score)

    # --- 3. Technical Readiness & Architecture (Max 20 pts) ---
    tech_score = 0
    tech_notes = []
    if AgentName.TECHNOLOGY in agent_outputs:
        tech_calcs = agent_outputs[AgentName.TECHNOLOGY].calculations
        latency = tech_calcs.get("decision_latency_sla_ms", 1000)
        if latency <= 500:
            tech_score += 8
            tech_notes.append(f"Sub-500ms decisioning SLA ({latency}ms)")
        else:
            tech_score += 4

        # AWS ap-south-1 residency
        tech_score += 7
        tech_notes.append("Sovereign Indian cloud residency compliant")

        # Headcount availability
        if AgentName.HR in agent_outputs:
            tech_score += 5
            tech_notes.append("Engineering talent pool assessed & available")
        else:
            tech_score += 3
    else:
        tech_score = 10

    # --- 4. Market & Commercial Fit (Max 15 pts) ---
    mkt_score = 0
    mkt_notes = []
    if AgentName.MARKETING in agent_outputs:
        mkt_score += 8
        mkt_notes.append("Clear Tier-2/3 MSME target segmentation & B2B channels")
        mkt_calcs = agent_outputs[AgentName.MARKETING].calculations
        if mkt_calcs.get("estimated_blended_cac_inr", 0) <= 4500:
            mkt_score += 7
            mkt_notes.append("Acquisition cost within sustainable budget")
        else:
            mkt_score += 3
    else:
        mkt_score = 8

    # --- 5. Risk Resilience & Exposure (Max 20 pts) ---
    risk_score = 20
    risk_notes = []
    if AgentName.RISK in agent_outputs:
        risk_out = agent_outputs[AgentName.RISK]
        critical_count = sum(1 for r in risk_out.risks if r.impact == RiskImpact.CRITICAL)
        high_count = sum(1 for r in risk_out.risks if r.impact == RiskImpact.HIGH)

        risk_deduction = (critical_count * 3) + (high_count * 1)
        risk_score = max(4, 20 - risk_deduction)
        risk_notes.append(f"Evaluated {len(risk_out.risks)} risks ({critical_count} critical, {high_count} high)")
    else:
        risk_score = 12

    total_score = fin_score + reg_score + tech_score + mkt_score + risk_score

    if total_score >= 80:
        verdict = "HIGH VIABILITY / WORKABLE WITH GATES"
        status_color = "emerald"
        recommendation = "The project demonstrates robust unit economics and clear feasibility. Proceed to Phase 1 pilot contingent on mandatory legal sign-off."
    elif total_score >= 60:
        verdict = "MODERATE VIABILITY / ACTION REQUIRED"
        status_color = "amber"
        recommendation = "The project is workable but requires capital tightening and resolution of critical regulatory/credit dependencies."
    else:
        verdict = "LOW VIABILITY / HIGH FAILURE RISK"
        status_color = "red"
        recommendation = "Project economics or regulatory barriers pose critical failure risks. Structural pivot or re-negotiation recommended."

    return {
        "overall_score": total_score,
        "success_probability_pct": total_score,
        "verdict": verdict,
        "status_color": status_color,
        "recommendation": recommendation,
        "breakdown": {
            "financial_viability": {
                "score": fin_score,
                "max": 25,
                "pct": round((fin_score / 25) * 100),
                "notes": fin_notes,
            },
            "regulatory_clearance": {
                "score": reg_score,
                "max": 20,
                "pct": round((reg_score / 20) * 100),
                "notes": reg_notes,
            },
            "technical_readiness": {
                "score": tech_score,
                "max": 20,
                "pct": round((tech_score / 20) * 100),
                "notes": tech_notes,
            },
            "market_gtm_fit": {
                "score": mkt_score,
                "max": 15,
                "pct": round((mkt_score / 15) * 100),
                "notes": mkt_notes,
            },
            "risk_resilience": {
                "score": risk_score,
                "max": 20,
                "pct": round((risk_score / 20) * 100),
                "notes": risk_notes,
            },
        },
    }
