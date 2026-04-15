# 🎬 CineAI — Movie Recommendation App

A full-stack Netflix-style movie recommendation application.

## Tech Stack
- **Frontend:** React.js + Tailwind CSS
- **Backend:** Node.js + Express.js + PostgreSQL
- **ML Service:** Python + FastAPI + Scikit-learn + Matplotlib

## Project Structure
```
movie-app/
├── client/          # React frontend (port 3000)
├── server/          # Node.js/Express backend (port 5000)
└── ml-service/      # Python FastAPI ML service (port 8000)
```

## Quick Start

### 1. Backend (Node.js)
```bash
cd server
cp .env.example .env   # fill in your values
npm install
npm run dev
```

### 2. ML Service (Python)
```bash
cd ml-service
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
uvicorn main:app --port 8000 --reload
```

### 3. Frontend (React)
```bash
cd client
cp .env.example .env
npm install
npm start
```

## Environment Variables
See `.env.example` in each service directory.
