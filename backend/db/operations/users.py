from db.models_sql import User
from datetime import datetime
import uuid

def create_user(db):
    """Creates a new anonymous user with a unique ID."""
    user = User(user_id=str(uuid.uuid4()), created_at=datetime.utcnow())
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
