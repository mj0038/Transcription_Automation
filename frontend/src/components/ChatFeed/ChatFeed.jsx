// src/components/ChatFeed/ChatFeed.jsx
import React from "react";
import "./ChatFeed.css";
import MediaCard from "../MediaCard/MediaCard";
import TranscriptTabs from "../TranscriptTabs/TranscriptTabs";
import TranscriptActions from "../ChatBubble/TranscriptActions";

/**
 * ChatFeed displays all media entries (YouTube, uploads, etc.)
 * and their live transcripts as they stream in.
 */
export default function ChatFeed({ mediaList }) {
  console.log("[ChatFeed] 🎧 Rendering mediaList:", mediaList);

  if (!mediaList || mediaList.length === 0) {
    return (
      <div className="chat-feed">
        <p style={{ color: "#888", textAlign: "center", marginTop: "2rem" }}>
          No media yet — upload or paste a YouTube link below.
        </p>
      </div>
    );
  }

  return (
    <div className="chat-feed">
      {mediaList.map((media, i) => (
        <div key={i} className="media-item">
          {/* 🎥 Media preview (audio/video/YouTube) */}
          <MediaCard media={media} />

          {/* Transcript viewer */}
          <TranscriptTabs
            baseText={media.transcription}
            timestampedText={media.timestampedText}
            loading={media.loading}
            progress={media.progress}
          />

          {/* 🔹 Transcript action buttons */}
          <TranscriptActions media={media} />  {/* ✅ FIXED */}

          
        </div>
      ))}
    </div>
  );
}
