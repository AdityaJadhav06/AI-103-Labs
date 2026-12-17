import json
import getpass
from pathlib import Path

import requests
import mysql.connector
from pypdf import PdfReader
from docx import Document


# =========================
# CONFIGURATION
# =========================

RESUME_FOLDER = Path(__file__).resolve().parent / "resumes"

OLLAMA_URL = "http://localhost:11434/api/embed"
EMBEDDING_MODEL = "nomic-embed-text"

MYSQL_HOST = "127.0.0.1"
import os
MYSQL_PORT = int(os.getenv("MYSQL_PORT", "3306"))
MYSQL_USER = os.getenv("MYSQL_USER", "lab_user")
MYSQL_DATABASE = "HRAgent"


# =========================
# READ RESUME
# =========================

def read_pdf(file_path):
    reader = PdfReader(str(file_path))

    text = []

    for page in reader.pages:
        page_text = page.extract_text()

        if page_text:
            text.append(page_text)

    return "\n".join(text)


def read_docx(file_path):
    document = Document(str(file_path))

    paragraphs = []

    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            paragraphs.append(paragraph.text)

    return "\n".join(paragraphs)


def read_resume(file_path):

    extension = file_path.suffix.lower()

    if extension == ".pdf":
        return read_pdf(file_path)

    elif extension == ".docx":
        return read_docx(file_path)

    else:
        return None


# =========================
# CREATE EMBEDDING
# =========================

def create_embedding(text):

    payload = {
        "model": EMBEDDING_MODEL,
        "input": text
    }

    response = requests.post(
        OLLAMA_URL,
        json=payload,
        timeout=120
    )

    response.raise_for_status()

    data = response.json()

    embedding = data["embeddings"][0]

    return embedding


# =========================
# MYSQL CONNECTION
# =========================

def connect_mysql():

    password = getpass.getpass("Enter MySQL lab password: ")

    connection = mysql.connector.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=password,
        database=MYSQL_DATABASE
    )

    return connection


# =========================
# SAVE RESUME
# =========================

def save_resume(connection, file_path, resume_text, embedding):

    cursor = connection.cursor()

    sql = """
        INSERT INTO resumes
        (
            filename,
            file_path,
            resume_text,
            embedding
        )
        VALUES
        (
            %s,
            %s,
            %s,
            %s
        )
        ON DUPLICATE KEY UPDATE resume_text=VALUES(resume_text), embedding=VALUES(embedding)
    """

    values = (
        file_path.name,
        file_path.name,
        resume_text,
        json.dumps(embedding)
    )

    cursor.execute(sql, values)

    connection.commit()

    cursor.close()


# =========================
# MAIN
# =========================

def main():

    print()
    print("=" * 60)
    print("        HR AGENT - RESUME INGESTION")
    print("=" * 60)
    print()

    if not RESUME_FOLDER.exists():

        print("Resume folder does not exist:")
        print(RESUME_FOLDER)

        return

    files = []

    for extension in ["*.pdf", "*.docx"]:

        files.extend(
            RESUME_FOLDER.rglob(extension)
        )

    if not files:

        print("No PDF or DOCX resumes found.")
        print()
        print("Put resumes inside:")
        print(RESUME_FOLDER)

        return

    print(f"Found {len(files)} resume(s).")
    print()

    connection = connect_mysql()

    print("Connected to MySQL.")
    print()

    failures = 0
    for file_path in files:

        print("-" * 60)
        print(f"Processing: {file_path.name}")

        try:

            resume_text = read_resume(file_path)

            if not resume_text:
                failures += 1
                print("WARNING: Could not extract text.")
                continue

            print(f"Extracted {len(resume_text)} characters.")

            print("Creating embedding with Ollama...")

            embedding = create_embedding(resume_text)

            print(
                f"Embedding created: {len(embedding)} dimensions."
            )

            save_resume(
                connection,
                file_path,
                resume_text,
                embedding
            )

            print("Saved to MySQL.")

        except Exception as error:

            failures += 1
            connection.rollback()
            print(f"ERROR: {error}")

    connection.close()
    if failures:
        raise SystemExit(f"{failures} documents failed to index")

    print()
    print("=" * 60)
    print("          INGESTION COMPLETE")
    print("=" * 60)


if __name__ == "__main__":
    main()
