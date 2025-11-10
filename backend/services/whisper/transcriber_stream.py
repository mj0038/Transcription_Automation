# services/whisper/transcriber_stream.py
# Streaming transcription with manual 30s chunks + 1s overlap.
import os
import time
import librosa
from utils.logger import get_logger
from .base_loader import load_whisper_model
from .utils_audio import chunk_indices, write_temp_wav_from_array, stitch_segments

# Setup
logger = get_logger(__name__)

_model, _device = load_whisper_model()  # lazy global singleton

# Streaming Transcription Generator
async def transcribe_audio_stream(file_path: str, chunk_s: float = 30.0, overlap_s: float = 1.0):
    """
    Async generator that yields transcription progress for SSE (Server-Sent Events).
    Emits dicts like:
      - {"progress": float, "chunk": int, "total_chunks": int, "partial_text": str}
      - {"done": True, "text": str, "segments": [...], "duration": float}
    """
    try:
        start_t = time.time()
        logger.info(f"Starting streaming transcription on {_device.upper()} | File: {file_path}")

        # 1️⃣ Load audio and compute chunks
        audio, sr = librosa.load(file_path, sr=16000, mono=True)
        total_seconds = len(audio) / sr
        windows = list(chunk_indices(total_seconds, chunk_s, overlap_s))
        total_chunks = len(windows)
        logger.info(f"Chunking complete → {total_chunks} chunks ({chunk_s}s each, {overlap_s}s overlap)")

        all_segments = []

        # Process chunks sequentially
        for i, (start_s, end_s) in enumerate(windows):
            s_idx = int(start_s * sr)
            e_idx = int(end_s * sr)
            chunk = audio[s_idx:e_idx]

            tmp_wav = write_temp_wav_from_array(chunk, sr)
            logger.debug(f"Transcribing chunk {i+1}/{total_chunks} [{start_s:.1f}s → {end_s:.1f}s]")

            result = _model.transcribe(tmp_wav, fp16=False)
            os.remove(tmp_wav)

            offset = start_s
            for seg in result.get("segments", []):
                all_segments.append({
                    "start": seg["start"] + offset,
                    "end": seg["end"] + offset,
                    "text": seg["text"],
                })

            partial_text = " ".join(s['text'].strip() for s in all_segments).strip()
            progress = round(((i + 1) / total_chunks) * 100, 2)

            if i % 3 == 0 or progress == 100.0:
                logger.info(f"Job stream progress: {progress:.1f}% (chunk {i+1}/{total_chunks})")

            yield {
                "progress": progress,
                "chunk": i + 1,
                "total_chunks": total_chunks,
                "partial_text": partial_text,
            }

        # 3️⃣ Final assembly
        stitched = stitch_segments(all_segments)
        full_text = " ".join(s["text"].strip() for s in stitched).strip()
        duration = round(time.time() - start_t, 2)

        logger.info(f"Stream finished | Duration: {duration}s | Segments: {len(stitched)}")

        yield {"done": True, "text": full_text, "segments": stitched, "duration": duration}

    except Exception as e:
        logger.error(f"Error during streaming transcription: {e}", exc_info=True)
        yield {"error": str(e)}
