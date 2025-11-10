// src/context/SessionProvider.jsx
import React, { createContext, useContext } from "react";
import useSessions from "../hooks/useSessions";

// Create a React Context
const SessionContext = createContext(null);

// Provider wraps the app and shares one session state
export function SessionProvider({ children }) {
  const sessionData = useSessions();
  return (
    <SessionContext.Provider value={sessionData}>
      {children}
    </SessionContext.Provider>
  );
}

// Custom hook to access session context
export function useSessionContext() {
  const context = useContext(SessionContext);
  if (!context)
    throw new Error("useSessionContext must be used within a SessionProvider");
  return context;
}
