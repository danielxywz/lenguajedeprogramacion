"""Entrypoint de la app FastAPI."""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import init_db
from .routers import auth, cats


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Se ejecuta al arrancar/parar la app. Crea las tablas al inicio."""
    init_db()
    yield


app = FastAPI(
    title="API Gatos — Backend",
    description="Auth JWT + proxy a The Cat API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS: permite que el frontend (en otro puerto) llame al backend.
# En desarrollo con "*" es cómodo; en prod se restringe a los orígenes reales.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(cats.router)


@app.get("/")
def root():
    return {"ok": True}