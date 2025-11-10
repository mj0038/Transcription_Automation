// src/hooks/useSessions.js
import { useState, useEffect, useMemo } from "react";

/**
 * Global state hook managing all transcription sessions and their media lists.
 * This is the SINGLE SOURCE OF TRUTH for transcript data across the app.
 */
export default function useSessions() {
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);

  // ✅ Initialize only once (avoid re-creating the first session on each render)
  useEffect(() => {
    if (sessions.length === 0 && currentSessionId === null) {
      const first = {
        id: Date.now(),
        title: "Session 1",
        createdAt: new Date().toISOString(),
        mediaList: [],
      };
      setSessions([first]);
      setCurrentSessionId(first.id);
      console.log("[Sessions] 🆕 Created initial session:", first.id);
    }
  }, []); // run once

  // ✅ Compute current session
  const currentSession = useMemo(
    () => sessions.find((s) => s.id === currentSessionId),
    [sessions, currentSessionId]
  );

  /**
   * Update the mediaList of the current session atomically.
   * Supports both functional and object-style updates.
   */
  const updateMedia = (index, updates) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== currentSessionId) return s;

        const updatedList = [...s.mediaList];
        if (index >= 0 && index < updatedList.length) {
          const prevMedia = updatedList[index];
          updatedList[index] =
            typeof updates === "function"
              ? { ...prevMedia, ...updates(prevMedia) }
              : { ...prevMedia, ...updates };
          console.log(
            `[Sessions] 🔄 Updated media[${index}]`,
            updatedList[index]
          );
        }
        return { ...s, mediaList: updatedList };
      })
    );
  };

  /** Add new media entry to the current session */
  const addMedia = (media) => {
    if (!currentSessionId) return;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentSessionId
          ? { ...s, mediaList: [...s.mediaList, media] }
          : s
      )
    );
    console.log("[Sessions] ➕ Added media:", media.name);
    return currentSession?.mediaList.length ?? 0;
  };

  /** Create a new session */
  const createSession = () => {
    const newSession = {
      id: Date.now(),
      title: `Session ${sessions.length + 1}`,
      createdAt: new Date().toISOString(),
      mediaList: [],
    };
    setSessions((prev) => [...prev, newSession]);
    setCurrentSessionId(newSession.id);
    console.log("[Sessions] 🆕 Created new session:", newSession.id);
    return newSession;
  };

  return {
    sessions,
    currentSession,
    currentSessionId,
    setCurrentSessionId,
    createSession,
    addMedia,
    updateMedia,
  };
}
