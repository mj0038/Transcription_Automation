// src/components/InputBar/InputBar.jsx
import React, { useState, useRef } from "react";
import "./inputbar.css";
import UploadButton from "./UploadButton";
import InputField from "./InputField";
import TranscribeButton from "./TranscribeButton";
import useTranscriptionFlow from "../../hooks/useTranscriptionFlow";

export default function InputBar({ BACKEND_URL, onAddMedia, onUpdateMedia }) {
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const fileRef = useRef(null);

  const {
    handleFileUpload,
    handleYouTubeLink,
    isProcessing,
    cancelCurrentJob,
  } = useTranscriptionFlow(BACKEND_URL, onAddMedia, onUpdateMedia);

  /** 🔹 File selected */
  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setInput(selectedFile.name);
    console.log("[InputBar] 📁 File selected:", selectedFile.name);
  };

  /** 🔹 Start or Stop transcription */
const handleTranscribe = async () => {
  try {
    // ⛔ Stop case
    if (isProcessing) {
      console.log("[InputBar] ⏹ Stopping transcription...");
      cancelCurrentJob();

      // ✅ Just clear the input bar (don’t add a new media)
      setFile(null);
      setInput("");
      return;
    }

    // ✅ Immediately clear the bar once user submits
    const currentFile = file;
    const currentInput = input;
    setFile(null);
    setInput("");

    // ▶️ Start case
    if (file) {
      console.log("[InputBar] 🎧 Transcribing file:", file.name);
      await handleFileUpload(file);
    } else if (input && input.startsWith("http")) {
      console.log("[InputBar] 🔗 Transcribing YouTube link:", input);
      await handleYouTubeLink(input);
    } else {
      alert("⚠️ Please select a file or paste a valid YouTube link.");
    }

    // ✅ Reset after completion
    setFile(null);
    setInput("");
  } catch (err) {
    console.error("[InputBar] ❌ Transcription failed:", err);
    alert("❌ Transcription failed: " + err.message);
    setFile(null);
    setInput("");
  }
};


  return (
    <form className="input-bar" onSubmit={(e) => e.preventDefault()}>
      <UploadButton fileRef={fileRef} onFileSelect={handleFileSelect} />
      <InputField input={input} setInput={setInput} />
      <TranscribeButton
        isProcessing={isProcessing}
        onToggle={handleTranscribe}
      />
    </form>
  );
}
