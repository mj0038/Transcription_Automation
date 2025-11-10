import React from "react";
import MediaPreview from "./MediaPreview";
import TranscriptViewer from "./TranscriptViewer";
import TranscriptActions from "./TranscriptActions";
import "./ChatBubble.css";

export default function ChatBubble({ media }) {
  return (
    <div className="chat-bubble">
      <div className="media-preview">
        <MediaPreview type={media.type} src={media.src} />
      </div>

      <TranscriptViewer
        text={media.timestampedText || media.transcription}
        loading={media.loading}
        progress={media.progress}
      />

      {!media.loading && media.transcription && (
        <TranscriptActions media={media} />
      )}
    </div>
  );
}

