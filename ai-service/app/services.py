
import json
import math
import os
import re
import uuid
from functools import lru_cache

from google import genai
from google.genai import types


@lru_cache(maxsize=1)
def client():
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        raise RuntimeError(
            "GEMINI_API_KEY missing in ai-service/.env"
        )
    return genai.Client(api_key=key)


def model_name():
    return os.getenv("GEMINI_MODEL", "gemini-3.8-flash")


def model():
    return client()


async def ask(prompt):
    response = await client().aio.models.generate_content(
        model=model_name(),
        contents=prompt,
    )
    if not response.text:
        raise RuntimeError("Gemini returned an empty response")
    return response.text.strip()


async def ask_json(prompt):
    text = await ask(prompt)
    text = re.sub(
        r"^```(?:json)?|```$",
        "",
        text.strip(),
        flags=re.M,
    ).strip()

    start = text.find("{")
    end = text.rfind("}")

    if start < 0 or end < start:
        raise ValueError("Model did not return JSON")

    return json.loads(text[start:end + 1])


def storage_path():
    path = os.getenv("CHROMA_PATH", "./data/chroma")
    os.makedirs(path, exist_ok=True)
    return os.path.join(path, "cookbook_index.json")


def load_documents():
    path = storage_path()

    if not os.path.exists(path):
        return []

    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def save_documents(documents):
    path = storage_path()
    temp_path = path + ".tmp"

    with open(temp_path, "w", encoding="utf-8") as file:
        json.dump(documents, file, ensure_ascii=False)

    os.replace(temp_path, path)


def embed_texts(texts, task_type):
    response = client().models.embed_content(
        model="gemini-embedding-001",
        contents=texts,
        config=types.EmbedContentConfig(
            task_type=task_type,
            output_dimensionality=768,
        ),
    )

    if not response.embeddings:
        raise RuntimeError("Gemini returned no embeddings")

    return [item.values for item in response.embeddings]


def chunks(text, size=850, overlap=120):
    words = text.split()
    result = []
    start = 0

    while start < len(words):
        result.append(" ".join(words[start:start + size]))
        start += size - overlap

    return [part for part in result if part]


def index_text(text, source):
    parts = chunks(text)

    if not parts:
        return 0

    vectors = embed_texts(parts, "RETRIEVAL_DOCUMENT")
    documents = load_documents()

    for part, vector in zip(parts, vectors):
        documents.append({
            "id": str(uuid.uuid4()),
            "text": part,
            "source": source,
            "embedding": vector,
        })

    save_documents(documents)
    return len(parts)


def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))

    if not norm_a or not norm_b:
        return 0.0

    return dot / (norm_a * norm_b)


def search_docs(query, k=4):
    documents = load_documents()

    if not documents:
        return []

    query_vector = embed_texts(
        [query],
        "RETRIEVAL_QUERY",
    )[0]

    ranked = []

    for document in documents:
        score = cosine_similarity(
            query_vector,
            document["embedding"],
        )
        ranked.append((score, document))

    ranked.sort(key=lambda item: item[0], reverse=True)

    return [
        {
            "text": document["text"],
            "source": document.get("source", "Cookbook"),
        }
        for score, document in ranked[:max(1, min(k, len(ranked)))]
    ]
