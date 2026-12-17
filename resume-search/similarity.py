"""Shared cosine score and a tiny, transparent bag-of-words baseline."""
import math
import re
import sys
from collections import Counter

def cosine_similarity(a, b):
    if len(a) != len(b) or not a:
        raise ValueError("Use nonempty vectors from the same embedding model")
    if not all(math.isfinite(x) for x in (*a, *b)):
        raise ValueError("Non-finite vector")
    scale = math.hypot(*a) * math.hypot(*b)
    return sum(x*y for x,y in zip(a,b)) / scale if scale else 0.0

def rank_embeddings(query, rows):
    """Accept both MySQL JSON strings and decoded vectors."""
    import json
    results = []
    for row in rows:
        vector = row["embedding"]
        if isinstance(vector, (bytes, str)):
            vector = json.loads(vector)
        results.append(dict(filename=row["filename"], resume_text=row["resume_text"],
                            score=cosine_similarity(query, vector)))
    return sorted(results, key=lambda row: (-row["score"], row["filename"]))


def rank(query):
    docs = {"Data lab": "python sql pandas dashboards",
            "Language lab": "python nlp embeddings transformers",
            "Network lab": "routing switches vlan ospf"}
    tokens = [Counter(re.findall(r"\w+", text.lower())) for text in [query, *docs.values()]]
    vocabulary = sorted(set().union(*tokens))
    q, *rows = [[bag[word] for word in vocabulary] for bag in tokens]
    return sorted(((cosine_similarity(q,row), name) for name,row in zip(docs,rows)), reverse=True)

if __name__ == "__main__":
    for score, name in rank(" ".join(sys.argv[1:]) or "python embeddings"):
        print(f"{score:.3f}  {name}")
