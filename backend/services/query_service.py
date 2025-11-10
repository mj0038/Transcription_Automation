from sqlalchemy.orm import Session
from db.models_sql import Query
from datetime import datetime
import uuid
from utils.logger import get_logger

logger = get_logger(__name__)

def create_query(db: Session, session_id: str, query_type: str, input_text: str, model_name: str = None, job_id: str = None):
    """Create a new query record."""
    query = Query(
        query_id=str(uuid.uuid4()),
        session_id=session_id,
        job_id=job_id,
        query_type=query_type,
        input_text=input_text,
        model_name=model_name,
        created_at=datetime.utcnow(),
    )
    db.add(query)
    db.commit()
    db.refresh(query)
    logger.info(f"[DB] Query created: {query_type} | {input_text[:50]}... | session={session_id}")
    return query


def finalize_query(db: Session, query_id: str, response_text: str, time_taken: float, success: bool = True):
    """Update query record after model completes."""
    query = db.query(Query).filter(Query.query_id == query_id).first()
    if query:
        query.response_text = response_text
        query.time_taken = time_taken
        query.success = success
        db.commit()
        logger.info(f"[DB] Query finalized ({query.query_type}) | success={success}")
