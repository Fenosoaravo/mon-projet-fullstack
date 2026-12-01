// src/components/Notification.jsx
import React, { useEffect } from "react";
import "./Notification.css";

const Notification = ({
  type = "info",
  message,
  onClose,
}) => {

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className={`notification ${type}`}>
      <span>{message}</span>

      <button
        className="close-btn"
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
};

export default Notification;
