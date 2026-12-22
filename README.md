# ChefKart AI
Full-stack local MVP: React/Vite, Express/MongoDB, FastAPI/Gemini, ChromaDB RAG.

## Features
- JWT registration/login and protected routes
- Recipe create/list/update/delete
- Gemini recipe generation from ingredients and dietary preferences
- Approximate nutrition estimation endpoint
- Meal planning and shopping-list generation from planned recipes
- PDF/TXT/Markdown cookbook ingestion and RAG chat with ChromaDB + sentence-transformers
- Responsive React dashboard

## Requirements
Node.js 20+, Python 3.11+, MongoDB local/Atlas, Gemini API key.

## Setup
Copy `.env.example` files to `.env` in `server`, `client`, and `ai-service`.
Set MongoDB URI, a long JWT secret, and Gemini API key.

Terminal 1:
```bash
cd server && npm install && npm run dev
```
Terminal 2:
```bash
cd ai-service
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Terminal 3:
```bash
cd client && npm install && npm run dev
```
Open http://localhost:5173. API docs: http://localhost:8000/docs.

## Important
Nutrition is an estimate, not medical advice. Never commit `.env`. This is a complete local-development MVP, not a security-audited production deployment. Before production add automated tests, rate limiting, refresh-token rotation, file scanning, observability, backups and managed secrets.
