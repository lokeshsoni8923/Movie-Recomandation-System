from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import recommend, analytics

app = FastAPI(title="CineAI ML Service", version="1.0.0", redirect_slashes=False)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recommend.router)
app.include_router(analytics.router)

@app.get("/health")
def health():
    return {"status": "ok"}
