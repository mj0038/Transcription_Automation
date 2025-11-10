// src/components/TranscriptTabs/TranscriptTabs.jsx
import React, { useState, useEffect } from "react";
import TranscriptViewer from "../ChatBubble/TranscriptViewer";
import "./TranscriptTabs.css";

/**
 * TranscriptTabs
 * --------------------------------------------------
 * - Inline transcript with Regular / Timestamped tabs
 * - Click anywhere to expand into a focused modal
 * - ESC or ❌ closes the modal
 */
export default function TranscriptTabs({
  baseText,
  timestampedText,
  loading,
  progress,
}) {
  const [activeTab, setActiveTab] = useState("regular");
  const [isFocused, setIsFocused] = useState(false); // ✅ expand state

  const activeText =
    activeTab === "regular" ? baseText : timestampedText;

  /** ✅ Allow ESC key to close modal */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsFocused(false);
      }
    };
    if (isFocused) {
      document.addEventListener("keydown", handleKeyDown);
    } else {
      document.removeEventListener("keydown", handleKeyDown);
    }
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isFocused]);

  return (
    <div className="transcript-tabs">
      {/* ---------------- TAB BUTTONS ---------------- */}
      <div className="tabs">
        <button
          className={activeTab === "regular" ? "active" : ""}
          onClick={() => setActiveTab("regular")}
        >
          Regular
        </button>
        <button
          className={activeTab === "timestamped" ? "active" : ""}
          onClick={() => setActiveTab("timestamped")}
        >
          Timestamped
        </button>
      </div>

      {/* ---------------- INLINE TRANSCRIPT VIEW ---------------- */}
      <div
        className="transcription-scroll"
        onClick={() => setIsFocused(true)}
        style={{ cursor: "zoom-in" }}
      >
        <TranscriptViewer
          text={activeText}
          loading={loading}
          progress={progress}
        />
      </div>

      {/* ---------------- FOCUSED MODAL VIEW ---------------- */}
      {isFocused && (
        <div
          className="transcript-modal"
          onClick={() => setIsFocused(false)}
        >
          <div
            className="transcript-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-btn"
              onClick={() => setIsFocused(false)}
            >
              ❌
            </button>
            <TranscriptViewer
              text={activeText}
              loading={loading}
              progress={progress}
            />
          </div>
        </div>
      )}
    </div>
  );
}
