# Semantic résumé search

What changes when the query and document use different words? Compare the word-count baseline in similarity.py with the learned vectors below.

1. Create a Python virtual environment here and run `python -m pip install -r requirements.txt`.
2. Start local Ollama and run `ollama pull nomic-embed-text`. Run check_ollama.py to confirm the embedding dimensions. Llama 3.2 is optional for explanations.
3. In a fresh local MySQL instance, run schema.sql as a database administrator. Give a dedicated lab_user SELECT, INSERT and UPDATE on HRAgent.resumes. Set MYSQL_USER for a different account. The scripts prompt for its password.
4. Run these commands in order.

~~~sh
python generate_resumes.py
python ingest.py
python hragent.py
~~~

Try “building systems that retrieve documents by meaning”. Ingestion extracts text, requests one vector per document and stores it with its filename. Search embeds the query with the same model and sorts by cosine similarity. Re-ingesting a filename updates that row. Rebuild the index after changing models. Deleting a source file does not delete its indexed text.

Use synthetic profiles only. Both document text and embeddings remain in MySQL. Scores measure textual similarity and have no validated meaning for employment decisions.

For an isolated MySQL instance, set MYSQL_PORT in both terminals before ingestion and search. The default port is 3306. The optional Llama explanation runs only if requested. Search itself uses nomic-embed-text.
