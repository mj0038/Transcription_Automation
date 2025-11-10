// src/components/Sidebar/Sidebar.jsx
import React, { useState } from "react";
import SessionItem from "./SessionItem";
import "./Sidebar.css";

export default function Sidebar({
  sessions,
  currentSessionId,
  onNewSession,
  onSelectSession,
  onRenameSession,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const toggleSidebar = () => setCollapsed(!collapsed);

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* ---------- HEADER ---------- */}
      <div className="sidebar-header">
        <button className="new-session-btn" onClick={onNewSession}>
          + New Chat
        </button>

        <button className="collapse-btn" onClick={toggleSidebar}>
          {collapsed ? "⮞" : "⮜"}
        </button>
      </div>

      {/* ---------- SESSION LIST ---------- */}
      {!collapsed && (
        <div className="session-list">
          {sessions.length === 0 ? (
            <p className="empty-text">No sessions yet</p>
          ) : (
            sessions.map((session) => (
              <SessionItem
                key={session.id}
                session={session}
                isActive={session.id === currentSessionId}
                onSelect={onSelectSession}
                onRename={onRenameSession}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
