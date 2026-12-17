import pytest
from app.tools.document_parser import extract_text_from_bytes
from app.tools.scoring_engine import calculate_project_feasibility_score
from app.schemas.agent_contracts import AgentName, AgentState, AgentOutputContract, FindingItem, RiskItem, RiskImpact

def test_text_document_parsing():
    content = b'FinTech Policy: RBI Guidelines require licensed NBFC partnership.'
    extracted = extract_text_from_bytes(content, 'policy.txt')
    assert 'RBI Guidelines require licensed NBFC' in extracted

def test_pdf_document_parsing_fallback_or_reader():
    content = b'%PDF-1.4 dummy header text'
    extracted = extract_text_from_bytes(content, 'document.pdf')
    assert isinstance(extracted, str)

def test_feasibility_scoring_engine_high_viability():
    fin_output = AgentOutputContract(
        agent=AgentName.FINANCIAL,
        case_id='test-case',
        status=AgentState.COMPLETED,
        summary='Unit economics are highly attractive with 3.8x LTV/CAC.',
        findings=[FindingItem(title='Strong Unit Margin', description='Net margin positive', category='economics', severity='LOW')],
        calculations={
            'unit_economics': {'ltv_to_cac_ratio': 3.8, 'verdict': 'ATTRACTIVE'},
            'break_even': {'feasible': True, 'break_even_units': 450},
            'cash_runway': {'estimated_runway_months': 18, 'is_cash_flow_positive': True},
        },
    )
    legal_output = AgentOutputContract(
        agent=AgentName.LEGAL,
        case_id='test-case',
        status=AgentState.COMPLETED,
        summary='Clear regulatory path under NBFC partnership.',
        findings=[],
        human_review_required=True,
    )
    tech_output = AgentOutputContract(
        agent=AgentName.TECHNOLOGY,
        case_id='test-case',
        status=AgentState.COMPLETED,
        summary='Architecture satisfies Indian data residency and sub-50ms SLA.',
        findings=[],
        calculations={'latency_p99_ms': 42},
    )
    agent_outputs = {
        AgentName.FINANCIAL: fin_output,
        AgentName.LEGAL: legal_output,
        AgentName.TECHNOLOGY: tech_output,
    }
    score_result = calculate_project_feasibility_score(agent_outputs)
    assert score_result['overall_score'] >= 60
    assert 'breakdown' in score_result
    assert 'verdict' in score_result
    assert score_result['breakdown']['financial_viability']['score'] >= 20


def test_dynamic_pdf_report_generator():
    from app.tools.report_generator import generate_case_pdf_bytes

    case_data = {
        "id": "CASE-TEST-1234",
        "title": "AI-Driven SME Credit Underwriting Platform",
        "master_question": "Should we launch an automated MSME invoice discounting engine?",
        "business_context": "B2B financial technology platform operating across Tier 2 hubs in India.",
        "constraints_json": {"initial_capital": 50000000, "avg_loan_amount": 250000, "target_cac": 3500},
        "org_id": "ORG-TEST",
    }
    report_data = {
        "synthesis_summary": "Strong unit economics, viable under RBI guidelines with licensed NBFC sponsorship.",
        "human_review_required": False,
        "feasibility_score": {
            "overall_score": 88,
            "verdict": "STRONGLY VIABLE / PROCEED",
            "recommendation": "Advance to regulated sandbox deployment.",
            "status_color": "emerald",
            "breakdown": {
                "financial_viability": {"score": 25, "max": 25, "pct": 100, "notes": ["LTV/CAC 4.2x"]},
                "regulatory_clearance": {"score": 18, "max": 20, "pct": 90, "notes": ["NBFC SLA defined"]},
                "technical_readiness": {"score": 18, "max": 20, "pct": 90, "notes": ["P99 latency 45ms"]},
                "market_gtm_fit": {"score": 13, "max": 15, "pct": 87, "notes": ["Organic referral"]},
                "risk_resilience": {"score": 14, "max": 20, "pct": 70, "notes": ["Mitigations identified"]},
            }
        },
        "deterministic_metrics": {
            "financial": {
                "break_even": {"break_even_units": 450, "monthly_fixed_costs": 1500000},
                "unit_economics": {"net_margin_per_loan": 14500, "ltv_to_cac_ratio": 4.2, "verdict": "ATTRACTIVE"},
                "cash_runway": {"estimated_runway_months": 22, "burn_rate_monthly": 1500000},
            }
        },
        "domain_summaries": {
            "financial": "Unit economics highly robust with rapid payback.",
            "legal": "RBI Digital Lending directions fully satisfied.",
            "technology": "Active-active deployment in Mumbai AWS region meets residency rules.",
            "risk": "Credit default model stress-tested up to 8% delinquency.",
        }
    }
    risks_data = [
        {
            "risk_id": "RSK-001",
            "agent": "risk",
            "description": "Counterparty credit risk during economic downturn",
            "probability": "MEDIUM",
            "impact": "HIGH",
            "severity_score": 7,
            "mitigation": "First-loss default guarantee and programmatic escrow routing",
            "owner": "Chief Credit Officer",
        }
    ]
    approvals_data = [
        {
            "id": "APP-001",
            "category": "REGULATORY_COMPLIANCE",
            "reason": "FLDG cap at 5% requires NBFC counter-sign",
            "decision": "APPROVED",
            "comments": "Signed off by Head of Compliance",
        }
    ]

    pdf_bytes = generate_case_pdf_bytes(case_data, report_data, risks_data, approvals_data)
    assert isinstance(pdf_bytes, bytes)
    assert len(pdf_bytes) > 2000
    assert pdf_bytes.startswith(b"%PDF")
