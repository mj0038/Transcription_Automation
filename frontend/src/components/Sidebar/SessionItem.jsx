import React, { useState } from "react";
import "./SessionItem.css";

export default function SessionItem({ session, isActive, onSelect, onRename }) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(session.title || "Untitled");

  const handleBlur = () => {
    onRename(session.id, title.trim() || "Untitled");
    setIsEditing(false);
  };

  return (
    <div
      className={`session-item ${isActive ? "active" : ""}`}
      onClick={() => onSelect(session.id)}
      onDoubleClick={() => setIsEditing(true)}
    >
      {isEditing ? (
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleBlur}
          autoFocus
        />
      ) : (
        <>
          <span className="session-title">{title}</span>
          <span className="session-date">
            {new Date(session.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        </>
      )}
    </div>
  );
}
