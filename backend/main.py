# main.py
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from routers import transcribe, youtube, transcribe_stream, auth
from utils.logger import get_logger
import time

# Setup App & Logger
logger = get_logger(__name__)
app = FastAPI(title="Transcription Backend", version="1.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TODO: restrict to your frontend domain later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(transcribe.router, prefix="/api/transcribe", tags=["Transcribe"])
app.include_router(youtube.router, prefix="/api/youtube", tags=["YouTube"])
app.include_router(transcribe_stream.router, prefix="/api/transcribe_stream", tags=["Streaming"])
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])

# Health Check
@app.get("/")
async def root():
    logger.info("Health check: Backend is running.")
    return {"message": "Backend is running "}

# Middleware for Request Logging
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = round(time.time() - start_time, 3)
    logger.info(
        f"{request.method} {request.url.path} | {response.status_code} | {duration}s"
    )
    return response

# Startup/Shutdown Events
@app.on_event("startup")
async def startup_event():
    logger.info("FastAPI application started successfully.")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("FastAPI application shutting down.")
