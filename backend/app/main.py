
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models.scan import ScanHistory, ScanFeedback

from app.routes import (
    url,
    history,
    message,
    upi,
    payment,
    stats,
    metrics,
    feedback,
    qr,
    blockchain
)


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="CYBERSHIELD-X API",
    description="AI-Based Phishing and Digital Fraud Detection System",
    version="1.0.0"
)


# Read allowed frontend URLs from environment variables
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173"
    ).split(",")
    if origin.strip()
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(url.router)
app.include_router(history.router)
app.include_router(message.router)
app.include_router(upi.router)
app.include_router(payment.router)
app.include_router(stats.router)
app.include_router(metrics.router)
app.include_router(feedback.router)
app.include_router(qr.router)
app.include_router(blockchain.router)


@app.get("/")
def home():
    return {
        "project": "CYBERSHIELD-X",
        "message": "Backend server is running!",
        "status": "online"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CYBERSHIELD-X API"
    }
