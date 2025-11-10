from db.connection import engine
from db.models_sql import Base

def init_db():
    print("Creating local database schema...")
    Base.metadata.create_all(bind=engine)
    print("Local database ready at backend/db/transcription.db")

if __name__ == "__main__":
    init_db()
