# services/whisper/utils_audio.py
import os
import subprocess
import yt_dlp
import traceback
import numpy as np
import soundfile as sf
from utils.logger import get_logger

# ---------------------------------------------------------
# Setup
# ---------------------------------------------------------
logger = get_logger(__name__)

# ---------------------------------------------------------
# 1️⃣ Convert any input audio to 16kHz mono WAV
# ---------------------------------------------------------
def ensure_wav_16k(input_path: str) -> str:
    """
    Converts input media to 16kHz mono WAV.
    Returns the path to the converted .wav file.
    """
    try:
        output_path = os.path.splitext(input_path)[0] + "_16k.wav"
        logger.info(f"Converting → {input_path} → {output_path}")

        cmd = [
            "ffmpeg",
            "-y",
            "-i", input_path,
            "-vn",
            "-ar", "16000",
            "-ac", "1",
            output_path,
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        if not os.path.exists(output_path):
            raise RuntimeError("FFmpeg conversion failed — output file missing")

        logger.info(f"Conversion complete → {output_path}")
        return output_path

    except Exception as e:
        logger.error(f"Error in ensure_wav_16k({input_path}): {e}", exc_info=True)
        raise


# ---------------------------------------------------------
# 2️⃣ YouTube Audio Downloader
# ---------------------------------------------------------
def download_youtube_audio(url: str, max_retries: int = 3) -> str:
    """
    Downloads audio from YouTube as MP3 (192kbps) with retries.
    Returns path to the downloaded .mp3 file.
    """
    import time
    output_dir = "downloads"
    os.makedirs(output_dir, exist_ok=True)

    ydl_opts = {
        "format": "bestaudio/best",
        "outtmpl": f"{output_dir}/%(title)s.%(ext)s",
        "noplaylist": True,
        "quiet": False,
        "socket_timeout": 15,
        "postprocessors": [
            {"key": "FFmpegExtractAudio", "preferredcodec": "mp3", "preferredquality": "192"},
        ],
    }

    for attempt in range(1, max_retries + 1):
        try:
            logger.info(f"Download attempt {attempt}/{max_retries} → {url}")
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=False)
                filename = ydl.prepare_filename(info)
                base, _ = os.path.splitext(filename)
                audio_path = f"{base}.mp3"

                if os.path.exists(audio_path):
                    logger.info(f"File already exists: {audio_path}")
                    return audio_path

                ydl.download([url])
                logger.info(f"YouTube download complete → {audio_path}")
                return audio_path

        except Exception as e:
            logger.warning(f"Attempt {attempt} failed for {url}: {e}")
            if attempt < max_retries:
                time.sleep(2)
            else:
                logger.error(f"All download attempts failed for {url}", exc_info=True)
                raise RuntimeError(f"Download failed after {max_retries} attempts: {e}")


# ---------------------------------------------------------
# 3️⃣ Generate (start, end) chunk indices
# ---------------------------------------------------------
def chunk_indices(total_s: float, chunk_s: float = 30.0, overlap_s: float = 1.0):
    """
    Generates (start, end) times in seconds for overlapping chunks.
    Example: total_s=100 → [(0,30), (29,59), (58,88), (87,100)]
    """
    starts = np.arange(0, total_s, chunk_s - overlap_s)
    logger.debug(f"Generating {len(starts)} chunks (chunk={chunk_s}s, overlap={overlap_s}s)")
    for s in starts:
        e = min(s + chunk_s, total_s)
        yield (float(s), float(e))


# ---------------------------------------------------------
# 4️⃣ Write NumPy array → temp WAV
# ---------------------------------------------------------
def write_temp_wav_from_array(audio_array: np.ndarray, sr: int) -> str:
    """
    Writes a NumPy audio array to a temporary WAV file and returns its path.
    """
    try:
        os.makedirs("temp", exist_ok=True)
        tmp_path = f"temp/chunk_{np.random.randint(1e9)}.wav"
        sf.write(tmp_path, audio_array, sr)
        logger.debug(f"Temp WAV created → {tmp_path}")
        return tmp_path
    except Exception as e:
        logger.error(f"Error writing temp WAV: {e}", exc_info=True)
        raise


# ---------------------------------------------------------
# 5️⃣ Merge overlapping text segments
# ---------------------------------------------------------
def stitch_segments(segments: list, min_gap_s: float = 0.3) -> list:
    """
    Merges consecutive overlapping or near-contiguous text segments.
    """
    if not segments:
        logger.warning("stitch_segments() called with empty segment list.")
        return []

    stitched = [segments[0]]
    for seg in segments[1:]:
        last = stitched[-1]
        if seg["start"] - last["end"] <= min_gap_s:
            stitched[-1]["end"] = seg["end"]
            stitched[-1]["text"] = (last["text"].strip() + " " + seg["text"].strip()).strip()
        else:
            stitched.append(seg)

    logger.debug(f"Stitched {len(segments)} → {len(stitched)} segments (min_gap={min_gap_s}s)")
    return stitched
