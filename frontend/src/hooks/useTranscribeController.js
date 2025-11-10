// src/hooks/useTranscribeController.js
import { useRef, useState } from "react";
import useTranscribeStream from "./useTranscribeStream";
import { cancelTranscription } from "../api/transcribeService";

/**
 * Handles toggle behavior (Start ↔ Stop transcription)
 * This sits between UI and the backend streaming hook.
 */
export default function useTranscribeController(
  BACKEND_URL,
  addMedia,
  updateMedia
) {
  const [isProcessing, setIsProcessing] = useState(false);
  const abortRef = useRef(null);
  const jobIdRef = useRef(null);
  const { startStream } = useTranscribeStream(BACKEND_URL, updateMedia);

  const handleToggle = async (file, input) => {
    // 🟥 Stop case
    if (isProcessing) {
      console.log("[Controller] ⏹ Stopping transcription...");
      abortRef.current?.abort();
      if (jobIdRef.current)
        await cancelTranscription({ BACKEND_URL, jobId: jobIdRef.current });
      setIsProcessing(false);
      return;
    }

    // 🟩 Start case
    if (!file && !input) return alert("Provide file or link!");
    console.log("[Controller] ▶️ Starting transcription...");

    const newMedia = {
      src: file ? URL.createObjectURL(file) : input,
      type: file ? "file" : "youtube",
      name: file?.name || input,
      loading: true,
      transcription: "",
      progress: 0,
    };
    const index = addMedia(newMedia);

    setIsProcessing(true);
    await startStream({ file, input, index, onAbortRef: abortRef, jobIdRef });
    setIsProcessing(false);
  };

  return { isProcessing, handleToggle };
}
