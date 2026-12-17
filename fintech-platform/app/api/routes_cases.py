from uuid import uuid4
import os
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.core import AuthenticatedUser, get_current_user, AuditLogger, verify_tenant_access
from app.db import Case, Document, get_db, vector_store
from app.schemas import CaseCreate, CaseResponse, DocumentResponse

router = APIRouter(prefix="/api/cases", tags=["Cases"])


@router.post("", response_model=CaseResponse, status_code=status.HTTP_201_CREATED)
async def create_case(
    payload: CaseCreate,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Creates a new multi-agent analysis case.
    """
    new_case = Case(
        org_id=user.org_id,
        created_by=user.user_id,
        title=payload.title,
        master_question=payload.master_question,
        business_context=payload.business_context or "",
        constraints_json=payload.constraints,
        status="CREATED",
    )
    db.add(new_case)
    await db.flush()

    await AuditLogger.log_event(
        db=db,
        org_id=user.org_id,
        user_id=user.user_id,
        case_id=new_case.id,
        action="CASE_CREATED",
        resource_type="Case",
        resource_id=new_case.id,
        details={"title": payload.title, "master_question": payload.master_question},
    )

    return new_case


@router.get("", response_model=List[CaseResponse])
async def list_cases(
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Lists all cases belonging to the authenticated tenant.
    """
    stmt = select(Case).where(Case.org_id == user.org_id).order_by(Case.created_at.desc())
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/{case_id}", response_model=CaseResponse)
async def get_case(
    case_id: str,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieves case details by ID with tenant security check.
    """
    stmt = select(Case).where(Case.id == case_id)
    result = await db.execute(stmt)
    case = result.scalars().first()

    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    verify_tenant_access(user, case.org_id)
    return case


@router.post("/{case_id}/documents", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    case_id: str,
    file: UploadFile = File(...),
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Uploads a document, extracts text, chunks it, and indexes it into the vector store.
    """
    stmt = select(Case).where(Case.id == case_id)
    result = await db.execute(stmt)
    case = result.scalars().first()

    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    verify_tenant_access(user, case.org_id)

    # Read content & extract text (supports PDF, TXT, MD, JSON)
    if not file.filename or any(c in file.filename for c in ('/', chr(92), chr(0))):
        raise HTTPException(400, "Invalid document name")
    suffix = os.path.splitext(file.filename)[1].lower()
    if suffix not in {".pdf", ".txt", ".md", ".json"}:
        raise HTTPException(415, "Use PDF, TXT, Markdown or JSON")
    limit = 5 * 1024 * 1024
    content_bytes = await file.read(limit + 1)
    if len(content_bytes) > limit:
        raise HTTPException(413, "Maximum document size is 5 MiB")
    if not content_bytes:
        raise HTTPException(400, "Empty document")
    from app.tools.document_parser import extract_text_from_bytes
    text_content = extract_text_from_bytes(content_bytes, file.filename)

    if not text_content.strip() or (suffix == ".pdf" and text_content.startswith("[PDF Extraction Error:")):
        raise HTTPException(422, "No readable document text")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    saved_path = os.path.join(settings.UPLOAD_DIR, uuid4().hex + suffix)
    with open(saved_path, "xb") as f:
        f.write(content_bytes)

    doc = Document(
        case_id=case_id,
        filename=file.filename,
        file_type=file.filename.split(".")[-1] if "." in file.filename else "txt",
        file_size=len(content_bytes),
        storage_path=saved_path,
        uploaded_by=user.user_id,
    )
    db.add(doc)
    await db.flush()

    # Index into vector store for RAG
    vector_store.add_document(
        document_id=doc.id,
        filename=file.filename,
        text_content=text_content,
    )

    await AuditLogger.log_event(
        db=db,
        org_id=user.org_id,
        user_id=user.user_id,
        case_id=case_id,
        action="DOCUMENT_UPLOADED",
        resource_type="Document",
        resource_id=doc.id,
        details={"filename": file.filename, "size_bytes": len(content_bytes)},
    )

    return doc


@router.get("/{case_id}/documents", response_model=List[DocumentResponse])
async def list_documents(
    case_id: str,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Lists all documents attached to a case.
    """
    stmt = select(Case).where(Case.id == case_id)
    result = await db.execute(stmt)
    case = result.scalars().first()

    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    verify_tenant_access(user, case.org_id)

    doc_stmt = select(Document).where(Document.case_id == case_id)
    doc_res = await db.execute(doc_stmt)
    return doc_res.scalars().all()


from fastapi.responses import Response


@router.get("/{case_id}/report/pdf", tags=["Reports"])
@router.get("/{case_id}/export-pdf", tags=["Reports"])
async def export_case_pdf(
    case_id: str,
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Dynamically generates and downloads an institutional-grade, 4-page Investment
    & Risk Committee Memorandum (PDF) for a specific evaluated case.
    """
    stmt = select(Case).where(Case.id == case_id)
    result = await db.execute(stmt)
    case = result.scalars().first()

    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    verify_tenant_access(user, case.org_id)

    # 1. Obtain synthesized report
    from app.api.routes_agents import get_case_report
    report = await get_case_report(case_id=case_id, user=user, db=db)

    # 2. Fetch risks
    from app.db import Risk, Approval
    risk_stmt = select(Risk).where(Risk.case_id == case_id)
    risk_res = await db.execute(risk_stmt)
    risks = [
        {
            "risk_id": r.risk_code or f"RSK-{r.id[:6]}",
            "agent": r.source_agent,
            "description": r.description,
            "probability": r.probability,
            "impact": r.impact,
            "severity_score": r.severity_score,
            "mitigation": r.mitigation,
            "owner": r.owner,
        }
        for r in risk_res.scalars().all()
    ]

    # 3. Fetch approvals
    appr_stmt = select(Approval).where(Approval.case_id == case_id)
    appr_res = await db.execute(appr_stmt)
    approvals = [
        {
            "id": a.id,
            "category": a.category,
            "reason": a.reason,
            "decision": a.decision,
            "comments": a.comments,
        }
        for a in appr_res.scalars().all()
    ]

    # 4. Generate PDF bytes
    from app.tools.report_generator import generate_case_pdf_bytes
    pdf_bytes = generate_case_pdf_bytes(
        case_data={
            "id": case.id,
            "title": case.title,
            "master_question": case.master_question,
            "business_context": case.business_context,
            "constraints_json": case.constraints_json or {},
            "org_id": case.org_id,
        },
        report_data=report.model_dump(),
        risks_data=risks,
        approvals_data=approvals,
    )

    clean_title = "".join(c for c in case.title if c.isalnum() or c in (" ", "_", "-")).rstrip()[:25]
    clean_title = clean_title.replace(" ", "_") or "FinTech_Dossier"
    filename = f"{clean_title}_{case_id[:8]}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        },
    )
