import math
import os
from typing import Any, Dict, List


def cosine_similarity(vector_a: List[float], vector_b: List[float]) -> float:
    """
    Computes deterministic cosine similarity between two float vectors.
    Returns value between -1.0 and 1.0.
    """
    if not vector_a or not vector_b:
        return 0.0

    if len(vector_a) != len(vector_b):
        min_len = min(len(vector_a), len(vector_b))
        vector_a = vector_a[:min_len]
        vector_b = vector_b[:min_len]

    dot_product = sum(a * b for a, b in zip(vector_a, vector_b))
    mag_a = math.sqrt(sum(a * a for a in vector_a))
    mag_b = math.sqrt(sum(b * b for b in vector_b))

    if mag_a == 0.0 or mag_b == 0.0:
        return 0.0

    return dot_product / (mag_a * mag_b)


def chunk_text(
    text: str,
    chunk_size_words: int = 250,
    overlap_words: int = 30,
) -> List[Dict[str, Any]]:
    """
    Splits document text into overlapping token/word windows with sequence tracking.
    """
    words = text.split()
    if not words:
        return []

    chunks = []
    start = 0
    chunk_idx = 0

    while start < len(words):
        end = min(start + chunk_size_words, len(words))
        chunk_content = " ".join(words[start:end])

        chunks.append({
            "chunk_index": chunk_idx,
            "content": chunk_content,
            "word_count": end - start,
            "start_word": start,
            "end_word": end,
        })

        chunk_idx += 1
        if end >= len(words):
            break
        start += (chunk_size_words - overlap_words)

    return chunks


import io


def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    """
    Extracts text from PDF binary content using pypdf.
    """
    try:
        import pypdf
        reader = pypdf.PdfReader(io.BytesIO(pdf_bytes))
        extracted_pages = []
        for idx, page in enumerate(reader.pages, start=1):
            text = page.extract_text()
            if text:
                extracted_pages.append(text.strip())
        return "\n\n".join(extracted_pages)
    except Exception as e:
        return f"[PDF Extraction Error: {str(e)}]"


def extract_text_from_bytes(file_bytes: bytes, filename: str) -> str:
    """
    Extracts text from raw bytes based on file extension.
    """
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf_bytes(file_bytes)
    try:
        return file_bytes.decode("utf-8")
    except UnicodeDecodeError:
        return file_bytes.decode("latin-1", errors="ignore")


def extract_text_from_file(file_path: str) -> str:
    """
    Reads plain text, markdown, or PDF files.
    """
    if not os.path.exists(file_path):
        return ""

    _, ext = os.path.splitext(file_path)
    ext = ext.lower()

    if ext == ".pdf":
        with open(file_path, "rb") as f:
            return extract_text_from_pdf_bytes(f.read())

    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()
