import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv()

# Build absolute path to local SQLite file
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "transcription.db")

SQL_DB_URL = os.getenv("SQL_DB_URL", f"sqlite:///{DB_PATH}")

# Configure SQLAlchemy engine
connect_args = {"check_same_thread": False} if "sqlite" in SQL_DB_URL else {}
engine = create_engine(SQL_DB_URL, connect_args=connect_args)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# ✅ Proper FastAPI dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

if __name__ == "__main__":
    print(f"Connected to database: {SQL_DB_URL}")
