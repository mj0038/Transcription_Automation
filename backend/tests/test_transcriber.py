"""
tests/test_api.py
-----------------
Integration tests for all backend API routes.
Run with: pytest -v
"""

import io
import os
import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

# ----------------------------------------------------------
# FIXTURES
# ----------------------------------------------------------

@pytest.fixture(scope="session")
def sample_audio_file(tmp_path_factory):
    """Create a temporary fake audio file for upload testing."""
    temp_dir = tmp_path_factory.mktemp("data")
    file_path = temp_dir / "test_audio.wav"
    with open(file_path, "wb") as f:
        f.write(b"fake-audio-bytes")
    return file_path


# ----------------------------------------------------------
# TESTS
# ----------------------------------------------------------

def test_root_route():
    """Check that the root API returns a healthy message."""
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert "message" in data
    assert data["message"].startswith("Transcription Backend")
    print("Root endpoint works!")


def test_transcribe_upload(sample_audio_file):
    """
    Test POST /api/transcribe/ with a fake audio file.
    Confirms that FastAPI accepts the file and responds with JSON.
    """
    with open(sample_audio_file, "rb") as f:
        files = {"file": ("test_audio.wav", f, "audio/wav")}
        res = client.post("/api/transcribe/", files=files)

    assert res.status_code == 200
    json_data = res.json()
    assert json_data["status"] == "success"
    assert "transcription" in json_data["data"]
    print("Transcribe endpoint returns success!")


def test_youtube_route(monkeypatch):
    """
    Test GET /api/youtube?url=... without downloading a real video.
    Uses monkeypatch to fake youtube_service.download_youtube_audio.
    """

    from services import youtube_service

    def mock_download(url):
        return "temp/fake_audio.mp3"

    # Patch the real function temporarily
    monkeypatch.setattr(youtube_service, "download_youtube_audio", mock_download)

    res = client.get("/api/youtube", params={"url": "https://youtu.be/test"})

    assert res.status_code == 200
    json_data = res.json()
    assert json_data["status"] == "success"
    assert "transcription" in json_data["data"]
    print("YouTube endpoint works with mock download!")
