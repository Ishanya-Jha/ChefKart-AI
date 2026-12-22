
import io
import os
from typing import Optional

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from .services import ask, ask_json, index_text, search_docs

load_dotenv()

app = FastAPI(title="ChefKart AI", version="1.0.0")

# Allow frontend origins configured through environment variables.
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CLIENT_URL",
        "http://localhost:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RecipeInput(BaseModel):
    ingredients: list[str] = Field(min_length=1)
    cuisine: str = "Any"
    dietary: list[str] = []
    avoid: list[str] = []
    servings: int = 2


class NutritionInput(BaseModel):
    ingredients: list[str]
    servings: int = 1


class ChatInput(BaseModel):
    question: str
    top_k: int = 4


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "chefkart-ai"
    }


@app.post("/api/v1/ai/recipe/generate")
async def recipe(p: RecipeInput):
    prompt = f"""Return JSON only with title,description,cuisine,servings,prepMinutes,cookMinutes,difficulty,ingredients (objects name and quantity),instructions (strings),dietaryTags,nutrition (calories,protein,carbs,fat). Create a practical recipe using {p.ingredients}. Cuisine {p.cuisine}; dietary {p.dietary}; avoid {p.avoid}; servings {p.servings}. Nutrition approximate."""

    try:
        data = await ask_json(prompt)
        data["source"] = "ai"
        return {"recipe": data}
    except Exception as e:
        raise HTTPException(502, str(e))


@app.post("/api/v1/ai/nutrition/estimate")
async def nutrition(p: NutritionInput):
    try:
        return {
            "nutrition": await ask_json(
                f"Return JSON only: calories, protein, carbs, fat, assumptions. Estimate these ingredients for {p.servings} servings: {p.ingredients}."
            )
        }
    except Exception as e:
        raise HTTPException(502, str(e))


@app.post("/api/v1/knowledge/ingest")
async def ingest(
    file: UploadFile = File(...),
    title: Optional[str] = Form(None)
):
    name = (file.filename or "").lower()
    raw = await file.read()

    try:
        if name.endswith(".pdf"):
            from pypdf import PdfReader

            text = "\n".join(
                p.extract_text() or ""
                for p in PdfReader(io.BytesIO(raw)).pages
            )

        elif name.endswith((".txt", ".md")):
            text = raw.decode("utf-8", errors="ignore")

        else:
            raise HTTPException(
                400,
                "Only PDF, TXT and MD files supported"
            )

        if len(text.strip()) < 30:
            raise HTTPException(400, "No readable text found")

        n = index_text(
            text,
            title or file.filename or "Cookbook"
        )

        return {
            "message": "Indexed",
            "chunks": n
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/api/v1/knowledge/chat")
async def chat(p: ChatInput):
    try:
        docs = search_docs(p.question, p.top_k)

        if not docs:
            return {
                "answer": "No cookbook has been indexed yet. Upload a PDF, TXT or MD file first.",
                "sources": []
            }

        context = "\n\n".join(
            f"[Source: {d['source']}]\n{d['text']}"
            for d in docs
        )

        answer = await ask(f"""
You are ChefKart's cooking and nutrition assistant.

Use the provided cookbook context to answer the user's question.
- Give clear, helpful answers.
- Use relevant information from the context.
- If the exact answer is missing, explain what information is available.
- Do not invent facts or claim information came from the cookbook if it did not.

Cookbook Context:
{context}

User Question:
{p.question}
""")

        return {
            "answer": answer,
            "sources": list(
                dict.fromkeys(d["source"] for d in docs)
            )
        }

    except Exception as e:
        raise HTTPException(500, str(e))
