"""Keep all test writes separate from a developer's local cases."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory

_workspace = TemporaryDirectory()
root = Path(_workspace.name)
os.environ.update(
    DATABASE_URL="sqlite+aiosqlite:///" + (root / "cases.db").as_posix(),
    UPLOAD_DIR=str(root / "uploads"),
    LLM_PROVIDER="mock", EMBEDDING_PROVIDER="mock", MOCK_AUTH_ENABLED="true",
)


def pytest_sessionfinish(session, exitstatus):
    import asyncio
    from app.db import engine
    asyncio.run(engine.dispose())
    _workspace.cleanup()
