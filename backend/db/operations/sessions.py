from db.models_sql import Session
from datetime import datetime
import uuid

def create_session(db, user_id: str):
    """Creates a new session for the given user."""
    session = Session(
        session_id=str(uuid.uuid4()),
        user_id=user_id,
        created_at=datetime.utcnow(),
        last_active=datetime.utcnow()
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session
