# Fintech multi-agent platform

A local FastAPI experiment in splitting a product proposal into specialist reviews, combining the findings and flagging decisions for human review. The dashboard includes a risk register, feasibility scoring and case PDF export.

## Try a fictional case

Use Python 3.11 and a virtual environment. From this directory run

~~~sh
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
~~~

Open [the dashboard](http://127.0.0.1:8000/) or [interactive API docs](http://127.0.0.1:8000/docs). Try a proposal such as “A campus club wants to track a shared equipment budget.” Review the findings, compare the risk flags and inspect the PDF. Dashboard styling uses external web assets.

## What runs locally

- The default configuration uses mock identity, mock model responses and SQLite. It requires no paid model key.
- The case API accepts PDF, text, Markdown and JSON files up to 5 MiB. Files and extracted text stay in local storage in the default configuration. Use synthetic documents only.
- The orchestrator combines specialist outputs with deterministic calculations. A score illustrates this implementation's rules. It cannot establish financial feasibility or regulatory compliance.
- Standalone faculty and sample PDF reports are optional local files. Their endpoints return 404 when absent.

## Verification

Run `python -m pytest tests -q` for API, document, scoring and orchestration checks. Tests use a temporary database and upload directory.

This is a local teaching prototype. Keep mock authentication off public networks. External providers, authorization boundaries and isolation of retrieval results require independent review before deployment.

## Saved results

Run the analysis before requesting a PDF. The server stores the latest successful report in the case_reports table. Reading it and exporting a PDF reuse that snapshot. Existing cases without a snapshot need a new analysis. Unreadable files are rejected before indexing.
