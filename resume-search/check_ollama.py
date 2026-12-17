import requests

url = "http://localhost:11434/api/embed"

data = {
    "model": "nomic-embed-text",
    "input": "Python developer with FastAPI and SQL experience"
}

response = requests.post(url, json=data, timeout=120)

print("Status:", response.status_code)
response.raise_for_status()
print("Embedding dimensions:", len(response.json()["embeddings"][0]))
