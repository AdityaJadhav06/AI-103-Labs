from similarity import rank_embeddings
import getpass

import requests
import mysql.connector


# ============================================================
# CONFIGURATION
# ============================================================

OLLAMA_EMBED_URL = "http://localhost:11434/api/embed"
OLLAMA_CHAT_URL = "http://localhost:11434/api/chat"

EMBEDDING_MODEL = "nomic-embed-text"
LLM_MODEL = "llama3.2"

MYSQL_HOST = "127.0.0.1"
import os
MYSQL_PORT = int(os.getenv("MYSQL_PORT", "3306"))
MYSQL_USER = os.getenv("MYSQL_USER", "lab_user")
MYSQL_DATABASE = "HRAgent"


# ============================================================
# OLLAMA - EMBEDDING
# ============================================================

def create_embedding(text):

    response = requests.post(
        OLLAMA_EMBED_URL,
        json={
            "model": EMBEDDING_MODEL,
            "input": text
        },
        timeout=120
    )

    response.raise_for_status()

    return response.json()["embeddings"][0]


# ============================================================
# OLLAMA - LLM
# ============================================================

def ask_llama(prompt):

    response = requests.post(
        OLLAMA_CHAT_URL,
        json={
            "model": LLM_MODEL,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "You are an HR resume analysis assistant. "
                        "Provide factual, evidence-based comparisons "
                        "between a job description and resume. "
                        "Use only information present in the supplied text. "
                        "Do not infer age, gender, race, religion, health, "
                        "nationality, disability, or any other sensitive "
                        "personal characteristic. "
                        "Do not make the hiring decision. "
                        "Do not say who should be hired. "
                        "Clearly distinguish matching evidence from missing "
                        "or unspecified information."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "stream": False
        },
        timeout=180
    )

    response.raise_for_status()

    return response.json()["message"]["content"]


# ============================================================
# DATABASE

def connect_mysql():

    password = getpass.getpass(
        "Enter MySQL lab password: "
    )

    return mysql.connector.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=password,
        database=MYSQL_DATABASE
    )


# ============================================================
# LOAD RESUMES
# ============================================================

def load_resumes(connection):

    cursor = connection.cursor(dictionary=True)

    cursor.execute("""
        SELECT
            id,
            filename,
            resume_text,
            embedding
        FROM resumes
    """)

    resumes = cursor.fetchall()

    cursor.close()

    return resumes


# ============================================================
# ANALYZE CANDIDATE
# ============================================================

def analyze_candidate(job_description, resume):

    prompt = f"""
JOB DESCRIPTION
---------------
{job_description}


RESUME
------
{resume["resume_text"]}


Analyze the resume against the job description.

Return exactly these sections:

1. MATCHING SKILLS
List skills explicitly present in both the JD and resume.

2. RELEVANT EXPERIENCE
Explain the relevant experience explicitly shown in the resume.

3. MISSING OR UNSPECIFIED REQUIREMENTS
List important JD requirements that are not clearly demonstrated
in the resume. Do not assume they are absent if the resume simply
does not mention them; say "not specified".

4. EVIDENCE SUMMARY
Give a short factual summary of how the resume relates to the JD.

Do not make a hiring recommendation or hiring decision.
"""

    return ask_llama(prompt)


# ============================================================
# MAIN
# ============================================================

def main():

    print()
    print("=" * 70)
    print("                         HR AGENT")
    print("=" * 70)
    print()

    job_description = input(
        "Enter Job Description:\n> "
    ).strip()

    if not job_description:

        print("Job description cannot be empty.")
        return

    # --------------------------------------------------------
    # JD EMBEDDING
    # --------------------------------------------------------

    print()
    print("Creating Job Description embedding...")

    job_embedding = create_embedding(
        job_description
    )

    print(
        f"JD embedding created: "
        f"{len(job_embedding)} dimensions."
    )

    # --------------------------------------------------------
    # MYSQL
    # --------------------------------------------------------

    print()
    print("Connecting to MySQL...")

    connection = connect_mysql()

    print("Connected.")

    try:
        resumes = load_resumes(connection)
    finally:
        connection.close()

    if not resumes:

        print("No resumes found.")
        return

    # --------------------------------------------------------
    # SEMANTIC SEARCH
    # --------------------------------------------------------

    print()
    print(
        f"Comparing JD against "
        f"{len(resumes)} resumes..."
    )

    results = rank_embeddings(job_embedding, resumes)

    # --------------------------------------------------------
    # SHOW RANKING
    # --------------------------------------------------------

    print()
    print("=" * 70)
    print("                    SEMANTIC SEARCH")
    print("=" * 70)
    print()

    print(
        f"{'Rank':<8}"
        f"{'Resume':<35}"
        f"{'Similarity':>12}"
    )

    print("-" * 58)

    for rank, result in enumerate(results, start=1):

        score = result["score"]

        print(
            f"{rank:<8}"
            f"{result['filename']:<35}"
            f"{score:>12.3f}"
        )

    # --------------------------------------------------------
    # ANALYZE TOP 3
    # --------------------------------------------------------

    if input("Explain up to three matches with local Llama? [y/N] ").lower() != "y":
        return
    top_results = results[:3]

    print()
    print("=" * 70)
    print("                 TOP MATCH ANALYSIS")
    print("=" * 70)

    for rank, result in enumerate(top_results, start=1):

        print()
        print("-" * 70)

        print(
            f"{rank}. {result['filename']} "
            f"({result['score']:.3f} cosine similarity)"
        )

        print("-" * 70)

        print()
        print("Llama 3.2 analysis:")
        print()

        try:

            analysis = analyze_candidate(
                job_description,
                result
            )

            print(analysis)

        except Exception as error:

            print(
                f"Could not analyze candidate: {error}"
            )

    print()
    print("=" * 70)
    print("                    ANALYSIS COMPLETE")
    print("=" * 70)
    print()


if __name__ == "__main__":
    main()
