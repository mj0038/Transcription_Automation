// src/pages/Transcription/Transcription.jsx
import React from "react";
import ChatFeed from "../../components/ChatFeed/ChatFeed";
import InputBar from "../../components/InputBar/InputBar";
import Sidebar from "../../components/Sidebar/Sidebar";
import useSessions from "../../hooks/useSessions";
import usePageTitle from "../../hooks/usePageTitle";
import "./Transcription.css"; //

const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

/**
 * The App wires together:
 * - useSessions() → global state (media/transcripts)
 * - ChatFeed → display layer
 * - InputBar → user input + transcription trigger
 */
export default function App() {
  const {
    sessions,
    currentSession,
    currentSessionId,
    setCurrentSessionId,
    createSession,
    renameSession,
    addMedia,
    updateMedia,
  } = useSessions();

  console.log("[App] 🧠 Current session:", currentSessionId);
  console.log("[App] 🧩 Media count:", currentSession?.mediaList?.length || 0);

  return (
    <div className="app-layout">
      {/* ---------------- Sidebar ---------------- */}
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewSession={createSession}
        onSelectSession={setCurrentSessionId}
        onRenameSession={renameSession}
      />

      {/* ---------------- Chat Section ---------------- */}
      <div className="chat-section">
        <header className="header">
          <h1>🎧 Transcription Chat</h1>
        </header>

        {/* Feed renders videos + transcripts */}
        <ChatFeed
          key={currentSessionId} // ✅ re-render cleanly on new session
          mediaList={currentSession?.mediaList || []}
        />

        {/* Input bar: user triggers transcription */}
        <footer className="footer">
          <InputBar
            BACKEND_URL={BACKEND_URL}
            onAddMedia={addMedia}
            onUpdateMedia={updateMedia}
          />
        </footer>
      </div>
    </div>
  );
}
