import React from "react";

export default function MediaPreview({ type, src }) {
  const extractYouTubeId = (url) => {
    try {
      const match = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  };

  if (type === "youtube") {
    const id = extractYouTubeId(src);
    if (!id) return null;
    return (
      <iframe
        src={`https://www.youtube.com/embed/${id}`}
        title="YouTube video"
        frameBorder="0"
        allowFullScreen
        className="video-frame"
      ></iframe>
    );
  }

  if (type === "file") {
    return <video src={src} controls className="video-frame" />;
  }

  return null;
}
