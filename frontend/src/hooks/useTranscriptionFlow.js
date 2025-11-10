// src/hooks/useTranscriptionFlow.js
import { useRef, useState } from "react";
import useTranscribeStream from "./useTranscribeStream";

/**
 * useTranscriptionFlow
 * -------------------------------------------------
 * Handles both local file and YouTube link transcription flows.
 * Works with useTranscribeStream to handle backend SSE streams.
 */
export default function useTranscriptionFlow(BACKEND_URL, addMedia, updateMedia) {
  const onAbortRef = useRef(null);
  const jobIdRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { startStream } = useTranscribeStream(BACKEND_URL, updateMedia);

  /** 🔹 Handle local file upload (audio/video) */
  const handleFileUpload = async (file) => {
    if (!file) return;
    console.log("[Flow] 📂 Handling file upload:", file);

    setIsProcessing(true);

    // ✅ Detect MIME type or fallback based on file extension
    const mimeType = file.type || "";
    const mediaType =
      mimeType.startsWith("video")
        ? "video"
        : mimeType.startsWith("audio")
        ? "audio"
        : file.name.match(/\.(mov|mp4|mkv|avi)$/i)
        ? "video"
        : file.name.match(/\.(mp3|wav|m4a)$/i)
        ? "audio"
        : "unknown";

    // ✅ Build local preview media object
    const media = {
      src: URL.createObjectURL(file),
      type: "file",
      name: file.name,
      mediaType, // required by MediaCard.jsx
      loading: true,
      progress: 0,
      transcription: "",
    };

    console.log("[Flow] 🧩 Added media:", media);

    const index = addMedia(media);

    // ✅ Start backend stream
    try {
      console.log("[Flow] 📨 Starting stream for:", file.name);
      await startStream({ file, input: "", index, onAbortRef, jobIdRef });
      console.log("[Flow] ✅ Stream finished for:", file.name);
    } catch (err) {
      console.error("[Flow] ❌ Stream error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  /** 🔹 Handle YouTube link input */
  const handleYouTubeLink = async (url) => {
    if (!url) return;
    console.log("[Flow] ▶️ Handling YouTube link:", url);

    setIsProcessing(true);

    const media = {
      src: url,
      type: "youtube",
      name: url,
      mediaType: "video",
      loading: true,
      progress: 0,
      transcription: "",
    };

    const index = addMedia(media);

    try {
      await startStream({ file: null, input: url, index, onAbortRef, jobIdRef });
      console.log("[Flow] ✅ YouTube stream finished:", url);
    } catch (err) {
      console.error("[Flow] ❌ YouTube stream error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  /** 🔹 Cancel active transcription */
  const cancelCurrentJob = () => {
    if (onAbortRef.current) {
      console.log("[Flow] 🛑 Cancelling current job...");
      onAbortRef.current.abort();
      setIsProcessing(false);
    }
  };

  return {
    handleFileUpload,
    handleYouTubeLink,
    cancelCurrentJob,
    isProcessing,
  };
}
