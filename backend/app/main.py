from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# 환경변수 로드 (.env)
load_dotenv()

app = FastAPI(
    title="Proposal Master API",
    description="모두의 제안 마스터 (Proposal Master) Backend API",
    version="1.0.0"
)

# CORS 설정 (프론트엔드 URL 허용)
origins = [
    "http://localhost:5173", # Vite 기본 포트
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.core.database import engine, Base
from app.api.endpoints import router as api_router
from app.api.websocket import router as ws_router
from app.api.auth import router as auth_router

# Create DB tables
Base.metadata.create_all(bind=engine)

app.include_router(auth_router, prefix="/api")
app.include_router(api_router, prefix="/api/v1")
app.include_router(ws_router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Proposal Master API!"}

@app.get("/health")
def health_check():
    return {"status": "ok"}
