import React, { useEffect, useRef } from "react";
import "./TranscriptViewer.css";

/**
 * TranscriptViewer
 * -------------------------------------------
 * Dynamically displays transcription updates.
 * - Shows progress and messages based on current state.
 * - Auto-scrolls as new text arrives.
 */
export default function TranscriptViewer({ text, loading, progress }) {
  const ref = useRef(null);

  // ✅ Auto-scroll as transcript grows
  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, [text]);

  // ✅ Determine message dynamically (no hardcoding)
  const renderStatusMessage = () => {
    if (!loading && !text) return "No transcription yet.";
    if (loading && progress < 1) return "🎤 Preparing audio...";
    if (loading && progress < 100)
      return `⏳ Transcribing... ${progress.toFixed(1)}%`;
    if (loading && progress >= 100)
      return "✨ Finalizing transcript...";
    return null;
  };

  return (
    <div className="transcript-viewer" ref={ref}>
      {/* 🌀 Status while loading */}
      {loading ? (
        <div className="spinner-container">
          <div className="spinner">{renderStatusMessage()}</div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min(progress || 0, 100)}%`,
              }}
            />
          </div>
        </div>
      ) : text ? (
        // ✅ Transcript once ready
        <pre
          className={`transcript-text ${
            text.includes("🛑") ? "cancelled" : ""
          }`}
          dangerouslySetInnerHTML={{ __html: text }}
        />

      ) : (
        <span className="no-text">No transcription yet.</span>
      )}
    </div>
  );
}
