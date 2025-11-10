// src/components/InputBar/UploadButton.jsx
import React from "react";
import { Mic, Video } from "lucide-react";
import "./UploadButton.css";

export default function UploadButton({ fileRef, onFileSelect }) {
  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log("🎧 Selected file:", file);
      onFileSelect(file);
    }
  };

  return (
    <div className="upload-button-wrapper">
      <label
        htmlFor="file-upload"
        className="upload-btn"
        title="Upload audio or video"
      >
        {/* 🎙️ Microphone + Video icons */}
        <Mic size={16} strokeWidth={2} />
        <Video size={16} strokeWidth={2} />
      </label>

      <input
        id="file-upload"
        type="file"
        accept="audio/*,video/*"
        ref={fileRef}
        onChange={handleChange}
        style={{ display: "none" }}
      />
    </div>
  );
}
