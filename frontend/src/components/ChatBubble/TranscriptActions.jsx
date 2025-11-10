// src/components/ChatBubble/TranscriptActions.jsx
import React from "react";
import { formatTranscriptJSON } from "./utils";
import useAlert from "../../hooks/useAlerts.js";
import AlertModal from "../Common/AlertModal.jsx"; // 👈 correct path
import "./TranscriptActions.css"; // 👈 create this CSS file in same folder

export default function TranscriptActions({ media }) {
  const { message, visible, showAlert, closeAlert } = useAlert(2500);

  if (!media) return null;
  const transcriptText = media.timestampedText || media.transcription || "";

  const handleCopy = () => {
    if (!transcriptText) return showAlert("⚠️ Transcript not ready yet.");
    navigator.clipboard.writeText(transcriptText);
    showAlert("📋 Copied to clipboard!");
  };

  const handleDownload = (asJson = false) => {
    if (!transcriptText && !asJson)
      return showAlert("⚠️ Not available yet.");

    const blobData = asJson ? formatTranscriptJSON(media) : transcriptText;
    const blob = new Blob([blobData], {
      type: asJson ? "application/json" : "text/plain",
    });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${media.name || "transcript"}.${asJson ? "json" : "txt"}`;
    a.click();
    URL.revokeObjectURL(a.href);

    showAlert(asJson ? "🧾 JSON exported!" : "💾 Transcript downloaded!");
  };

  return (
    <>
      <div className="transcription-footer">
        {media.duration && (
          <span className="transcription-meta">
            ⏱️ Took {media.duration} seconds
          </span>
        )}
        <div className="transcription-controls">
          <button className="action-btn" onClick={handleCopy}>
            📋 Copy
          </button>
          <button className="action-btn" onClick={() => handleDownload(false)}>
            💾 Download
          </button>
          <button className="action-btn" onClick={() => handleDownload(true)}>
            🧾 Export JSON
          </button>
        </div>
      </div>

      {/* ✅ Alert modal for subtle feedback */}
      <AlertModal message={message} visible={visible} onClose={closeAlert} />
    </>
  );
}
