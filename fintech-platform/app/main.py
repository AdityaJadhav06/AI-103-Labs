from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException


from app.config import settings
from app.db import init_db
from app.api import cases_router, agents_router, risks_router, approvals_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize DB schema & seed tenant
    await init_db()
    yield
    # Shutdown logic if needed


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description=(
        "FinTech Multi-Agent Decision-Support Platform with specialized domain agents: "
        "Marketing, Financial, Legal, Technology, HR, ESG, GTM, Risk, and Orchestrator."
    ),
    lifespan=lifespan,
)

# Register API Routers
app.include_router(cases_router)
app.include_router(agents_router)
app.include_router(risks_router)
app.include_router(approvals_router)


import os
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
INDEX_HTML = os.path.join(STATIC_DIR, "index.html")

if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/", tags=["Dashboard"], response_class=FileResponse)
async def serve_dashboard():
    """
    Serves the interactive FinTech Multi-Agent Web Dashboard.
    """
    if os.path.exists(INDEX_HTML):
        return FileResponse(INDEX_HTML)
    raise HTTPException(404, "Dashboard unavailable")


@app.get("/app", tags=["Dashboard"], response_class=FileResponse)
async def serve_app():
    return FileResponse(INDEX_HTML)


REPORT_PDF_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports", "FINTECH_10_PROJECTS_FEASIBILITY_REPORT.pdf")
FACULTY_REPORT_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports", "FACULTY_VIVA_SAMPLE_DATA_EVALUATION_REPORT.pdf")


@app.get("/report", tags=["Reports"], response_class=FileResponse)
@app.get("/api/report/10-ideas", tags=["Reports"], response_class=FileResponse)
async def download_10_ideas_report():
    """
    Serves and downloads the executive 12-page PDF report evaluating 10 FinTech ideas.
    """
    if os.path.exists(REPORT_PDF_PATH):
        return FileResponse(
            REPORT_PDF_PATH,
            media_type="application/pdf",
            filename="FINTECH_10_PROJECTS_FEASIBILITY_REPORT.pdf"
        )
    raise HTTPException(404, "Optional local report unavailable")


@app.get("/faculty-report", tags=["Reports"], response_class=FileResponse)
@app.get("/api/report/faculty-viva", tags=["Reports"], response_class=FileResponse)
async def download_faculty_report():
    """
    Serves and downloads the academic demonstration & faculty viva defense PDF report based on sample data.
    """
    if os.path.exists(FACULTY_REPORT_PATH):
        return FileResponse(
            FACULTY_REPORT_PATH,
            media_type="application/pdf",
            filename="FACULTY_VIVA_SAMPLE_DATA_EVALUATION_REPORT.pdf"
        )
    return {"error": "Faculty report not found. Run python generate_faculty_report.py first."}


@app.get("/health", tags=["System"])
async def health():
    return {
        "status": "healthy",
        "llm_provider": settings.LLM_PROVIDER,
        "embedding_provider": settings.EMBEDDING_PROVIDER,
        "mock_auth_enabled": settings.MOCK_AUTH_ENABLED,
    }
