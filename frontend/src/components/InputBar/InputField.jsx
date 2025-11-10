// src/components/InputBar/InputField.jsx
import React from "react";
import "./inputbar.css";

export default function InputField({ input, setInput, onKeyDown }) {
  return (
    <input
      type="text"
      className="input-field"
      placeholder="Paste YouTube link or upload audio/video..."
      value={input}
      onChange={(e) => setInput(e.target.value)}
      onKeyDown={onKeyDown} // ✅ triggers when user presses Enter
    />
  );
}
