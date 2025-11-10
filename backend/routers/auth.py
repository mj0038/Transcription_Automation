# routers/auth.py
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from db.connection import get_db
from services.user_service import (
    get_or_create_user,
    create_user_session,
    create_guest_user,
)
from utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(tags=["Auth"])


# ---------------------------------------------------
# 🔹 Login / Signup
# ---------------------------------------------------
@router.post("/login")
def login_user(data: dict, db: Session = Depends(get_db)):
    name = data.get("name")
    email = data.get("email")

    if not name:
        logger.warning("⚠️ Missing name field in login")
        raise HTTPException(status_code=400, detail="Name is required")

    user = get_or_create_user(db, name, email)
    session = create_user_session(db, user.user_id)

    return {
        "user_id": user.user_id,
        "name": user.name,
        "email": user.email,
        "session_id": session.session_id,
    }


# ---------------------------------------------------
# 🔹 Anonymous login (Guest mode)
# ---------------------------------------------------
@router.post("/anonymous")
def anonymous_login(db: Session = Depends(get_db)):
    user = create_guest_user(db)
    session = create_user_session(db, user.user_id)

    return {
        "user_id": user.user_id,
        "name": user.name,
        "email": user.email,
        "session_id": session.session_id,
    }
