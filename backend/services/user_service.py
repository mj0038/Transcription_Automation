# services/user_service.py

from sqlalchemy.orm import Session
from db.models_sql import User, Session as UserSession, GuestCounter
from datetime import datetime
from utils.logger import get_logger
import uuid

logger = get_logger(__name__)


# ---------------------------------------------------
# 🔹 Create or get user by email
# ---------------------------------------------------
def get_or_create_user(db: Session, name: str, email: str = None):
    """Find user by email; create new if not found."""
    user = None

    if email:
        user = db.query(User).filter(User.email == email).first()

    if not user:
        user = User(
            user_id=str(uuid.uuid4()),
            name=name,
            email=email or "",
            created_at=datetime.utcnow(),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        logger.info(f"🆕 [DB] New user created: {user.name} ({user.email}) [{user.user_id}]")
    else:
        logger.info(f"🔑 [DB] Existing user logged in: {user.name} ({user.email}) [{user.user_id}]")

    return user


# ---------------------------------------------------
# 🔹 Create a new session for user
# ---------------------------------------------------
def create_user_session(db: Session, user_id: str):
    """Create and return a new session for given user_id."""
    session = UserSession(
        session_id=str(uuid.uuid4()),
        user_id=user_id,
        created_at=datetime.utcnow(),
        last_active=datetime.utcnow(),
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    logger.info(f"💬 [DB] Session created for user_id={user_id} | session_id={session.session_id}")
    return session


# ---------------------------------------------------
# 🔹 Create an anonymous (guest) user
# ---------------------------------------------------
def create_guest_user(db: Session):
    """Create a guest user with incremental Guest # count."""
    counter = db.query(GuestCounter).first()
    if not counter:
        counter = GuestCounter(count=1)
        db.add(counter)
        logger.info("🆕 [DB] Initialized GuestCounter = 1")
    else:
        counter.count += 1
        logger.info(f"👥 [DB] Incremented GuestCounter to {counter.count}")

    db.commit()
    db.refresh(counter)

    guest_name = f"Guest #{counter.count}"
    user = User(
        user_id=str(uuid.uuid4()),
        name=guest_name,
        email=None,
        created_at=datetime.utcnow(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    logger.info(f"👤 [DB] Created guest user: {guest_name} (ID={user.user_id})")

    return user
