import React from "react";
import "./MediaCard.css";

function MediaCard({ media }) {
  if (!media) return null;

  // ✅ Defensive guards — avoid null/undefined src
  const src = media?.src || "";
  const name = media?.name || "";
  const type = media?.mediaType || "";

  // 🎯 Detect YouTube safely
  const isYouTube =
    typeof src === "string" &&
    (src.includes("youtube.com") || src.includes("youtu.be"));

  // 🎬 Convert YouTube link to embed format
  const getYouTubeEmbed = (url) => {
    try {
      if (!url) return "";
      if (url.includes("youtu.be")) {
        const id = url.split("youtu.be/")[1]?.split("?")[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      const params = new URL(url).searchParams;
      const id = params.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : url;
    } catch {
      return url;
    }
  };

  // ✅ Normalize media type detection
  const isLocalVideo =
    !isYouTube &&
    (type === "video" ||
      (typeof src === "string" && src.startsWith("blob:")) ||
      /\.(mp4|mov|avi|mkv)$/i.test(name));

  const isLocalAudio =
    !isYouTube &&
    (type === "audio" ||
      /\.(mp3|wav|m4a|aac|ogg)$/i.test(name));

  console.log("🎞 [MediaCard] Detected type:", {
    name,
    src,
    type,
    isYouTube,
    isLocalVideo,
    isLocalAudio,
  });

  // ✅ Handle system-type (like “Stopped” or “Transcript pending”)
  if (!src) {
    return (
      <div className="media-card system-card">
        <p>{media.transcription || "📝 No media source available."}</p>
      </div>
    );
  }

  return (
    <div className="media-card">
      {/* 🔹 YouTube Embed */}
      {isYouTube && (
        <div className="video-wrapper">
          <iframe
            src={getYouTubeEmbed(src)}
            title="YouTube video"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {/* 🎥 Local Video */}
      {isLocalVideo && (
        <video controls src={src}>
          Your browser does not support the video tag.
        </video>
      )}

      {/* 🎵 Local Audio */}
      {isLocalAudio && (
        <audio controls src={src}>
          Your browser does not support the audio tag.
        </audio>
      )}

      {/* 🚫 Unsupported fallback */}
      {!isYouTube && !isLocalVideo && !isLocalAudio && (
        <p className="unsupported">
          {media.transcription || "Unsupported media type"}
        </p>
      )}

      {/* 📄 Filename */}
      {name && <p className="file-name">{name}</p>}
    </div>
  );
}

export default MediaCard;
