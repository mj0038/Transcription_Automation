export default function TranscribeButton({ isProcessing, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`transcribe-btn ${isProcessing ? "stop" : ""}`}
    >
      {isProcessing ? "⏹ Stop" : "🎧 Transcribe"}
    </button>
  );
}
