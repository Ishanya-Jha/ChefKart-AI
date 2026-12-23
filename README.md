# 🍳 ChefKart AI
### Intelligent Recipe Generation · AI-Powered Meal Planning · Personalized Cooking Assistant

ChefKart AI is a full-stack AI-powered cooking assistant that helps users discover recipes, generate meals from available ingredients, estimate nutritional information, and organize their weekly meal plans.

Built with **React, Node.js, Express, MongoDB, FastAPI, Google Gemini, and ChromaDB**, the project combines generative AI with Retrieval-Augmented Generation (RAG) to deliver an interactive and personalized cooking experience.

---

## ✨ Key Features

### 🔐 Authentication & Security
- User registration and login.
- JWT-based authentication.
- Protected routes and authenticated API access.
- Secure password handling.

### 🥗 AI Recipe Generation
- Generate recipes using available ingredients.
- Customize suggestions based on dietary preferences.
- Leverage Google Gemini for AI-powered recipe generation.
- Create and manage personalized recipes.

### 📊 Nutrition Estimation
- Approximate nutritional information for generated recipes.
- Dedicated nutrition estimation endpoint.
- Helps users understand estimated nutritional values.

### 📅 Smart Meal Planning
- Organize recipes into meal plans.
- Plan meals for a structured schedule.
- Automatically generate shopping lists from planned recipes.

### 🧠 Cookbook Intelligence (RAG)
- Upload PDF, TXT, and Markdown cookbook documents.
- Process and index document content.
- Generate embeddings using Sentence Transformers.
- Store and retrieve relevant information through ChromaDB.
- Ask questions about ingested cookbook content using RAG-based chat.

### 📱 Responsive Dashboard
- Interactive React dashboard.
- Recipe management interface.
- Meal planning and shopping-list views.
- AI-assisted cooking experience.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT |
| AI Integration | Google Gemini API |
| AI Service | Python, FastAPI |
| RAG & Vector Database | ChromaDB |
| Embeddings | Sentence Transformers |
| Document Processing | PDF, TXT, Markdown |
| API Testing | FastAPI Swagger UI |

---

## 🏗️ System Architecture

ChefKart AI follows a multi-service architecture consisting of a React frontend, an Express backend, and a dedicated Python AI service.

```text
                   ┌──────────────────────┐
                   │      React + Vite    │
                   │      Frontend        │
                   └──────────┬───────────┘
                              │
                 ┌────────────┴────────────┐
                 │                         │
                 ▼                         ▼
       ┌──────────────────┐      ┌──────────────────┐
       │  Express Backend │      │   FastAPI AI     │
       │  Node.js         │      │   Service        │
       └────────┬─────────┘      └────────┬─────────┘
                │                         │
                ▼                  ┌──────┴────────┐
       ┌──────────────────┐        │               │
       │    MongoDB       │        ▼               ▼
       │ User & Recipes   │   ┌──────────┐   ┌──────────┐
       └──────────────────┘   │ Gemini   │   │ ChromaDB │
                              │ API      │   │ RAG      │
                              └──────────┘   └──────────┘
```

---

## 📂 Project Structure

```text
ChefKart-AI/
│
├── client/
│   └── React + Vite frontend
│
├── server/
│   └── Express backend
│
├── ai-service/
│   ├── app/
│   │   └── FastAPI application
│   └── requirements.txt
│
├── README.md
└── .gitignore
```

*The directory structure above is a high-level overview.*

---

## ⚙️ Prerequisites

Make sure the following are installed:

- Node.js 20+
- npm
- Python 3.11+
- MongoDB (Local or Atlas)
- Google Gemini API Key
- Git

---

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd ChefKart-AI
```

### 2. Configure Environment Variables

Create `.env` files using the provided `.env.example` templates.

Required configuration:

**Server (`server/.env`)**
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

**Client (`client/.env`)**

Configure the frontend API URL according to the environment variable used by your application.

**AI Service (`ai-service/.env`)**
```env
GEMINI_API_KEY=your_gemini_api_key
```

Do not commit actual credentials or `.env` files.

### 3. Start the Backend

```bash
cd server
npm install
npm run dev
```

### 4. Start the AI Service

```bash
cd ai-service

python -m venv .venv
```

Activate the virtual environment:

**Windows**
```bash
.venv\Scripts\activate
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install dependencies and start FastAPI:

```bash
pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

### 5. Start the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

### 6. Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| AI Service | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |

---

## 🧠 AI & RAG Workflow

The cookbook intelligence feature uses Retrieval-Augmented Generation to answer questions using uploaded cooking documents.

```text
     Cookbook Upload
            │
            ▼
    Document Extraction
            │
            ▼
       Text Chunking
            │
            ▼
    Sentence Transformers
       (Embeddings)
            │
            ▼
         ChromaDB
       (Vector Store)
            │
            ▼
      Similarity Search
            │
            ▼
     Relevant Context
            │
            ▼
       Gemini API
            │
            ▼
       AI Response
```

This approach allows the application to retrieve relevant cookbook information before generating an answer.

---

## 🔒 Security & Development Notes

- Never expose API keys or database credentials.
- Use strong JWT secrets.
- Keep environment files out of version control.
- Validate user inputs and uploaded documents.
- Apply appropriate authentication to protected endpoints.

**Project status:** Local-development MVP. This project has not undergone a production security audit.

Before production deployment, recommended improvements include:

- Automated backend and frontend testing.
- API rate limiting.
- Refresh-token rotation.
- File upload scanning and validation.
- Centralized logging and observability.
- Database backups.
- Managed secrets and production environment configuration.

---

## ⚠️ Disclaimer

Nutritional values generated by the application are approximate estimates and should not be treated as medical or dietary advice.

AI-generated recipes and responses may occasionally contain inaccuracies. Verify ingredients, quantities, and dietary suitability before use.

---

## 👩‍💻 Developer

**Ishanya Jha**

MCA Student | Full-Stack Development | AI & Cybersecurity

- GitHub: https://github.com/Ishanya-Jha
- LinkedIn: https://linkedin.com/in/ishanya-jha-9279b324a/
- Portfolio: https://ishanya-portfolio.vercel.app/

---

<p align="center">
  <b>ChefKart AI</b><br/>
  Built with React, Python, Node.js & AI.
</p
