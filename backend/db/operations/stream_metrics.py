from db.models_sql import StreamMetrics
from datetime import datetime

def log_stream_metrics(db, job_id, model_name, chunks, duration, total_time, success=True):
    """Stores Whisper SSE stream performance data."""
    metric = StreamMetrics(
        job_id=job_id,
        model_name=model_name,
        total_chunks=chunks,
        total_duration=duration,
        total_time_sec=total_time,
        success=success,
        created_at=datetime.utcnow()
    )
    db.add(metric)
    db.commit()
    return metric
