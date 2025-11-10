import React, { createContext, useContext } from "react";
import useSessions from "../hooks/useSessions";

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const sessionData = useSessions();
  return (
    <SessionContext.Provider value={sessionData}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSessionContext() {
  const ctx = useContext(SessionContext);
  if (!ctx)
    throw new Error("useSessionContext must be used within a SessionProvider");
  return ctx;
}
