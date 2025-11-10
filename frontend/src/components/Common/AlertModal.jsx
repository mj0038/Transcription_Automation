import React from "react";
import "./AlertModal.css";

export default function AlertModal({ message, visible, onClose }) {
  if (!visible) return null;

  return (
    <div className="alert-overlay" onClick={onClose}>
      <div className="alert-modal" onClick={(e) => e.stopPropagation()}>
        <button className="alert-close" onClick={onClose}>
          ✕
        </button>
        <p>{message}</p>
      </div>
    </div>
  );
}
