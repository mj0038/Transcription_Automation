from db.connection import get_db
from db.models_sql import User, Session, TranscriptionJob
from datetime import datetime
import uuid

def test_insert():
    with get_db() as db:
        user = User(user_id=str(uuid.uuid4()))
        db.add(user)
        db.commit()
        print("✅ Added user:", user.user_id)

        session = Session(session_id=str(uuid.uuid4()), user_id=user.user_id)
        db.add(session)
        db.commit()
        print("✅ Added session:", session.session_id)

        job = TranscriptionJob(
            job_id=str(uuid.uuid4()),
            session_id=session.session_id,
            input_type="file",
            source_name="sample.mov",
            file_type="mov",
            duration_sec=12.5,
            model_name="whisper-tiny",
        )
        db.add(job)
        db.commit()
        print("✅ Added transcription job:", job.job_id)

if __name__ == "__main__":
    test_insert()
