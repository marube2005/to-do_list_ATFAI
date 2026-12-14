from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine, settings
from .routes import auth as auth_routes
from .routes import lists as list_routes
from .routes import items as item_routes

# Create tables on startup (fine for this project; use Alembic later if needed)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="To-Do List API", version="1.0.0")

# Adjust origins for your deployed frontend URL later
origins = [
    settings.FRONTEND_URL.rstrip("/"),   # <-- strips any accidental trailing slash
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://todolist-atf.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(set(origins)),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(list_routes.router)
app.include_router(item_routes.router)

@app.get("/")
def root():
    return {"status": "ok", "message": "To-Do API is running"}

@app.get("/api/health")
def health():
    return {"status": "ok"}