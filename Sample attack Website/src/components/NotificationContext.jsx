import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const NotificationContext = createContext(null);

export const useNotification = () => useContext(NotificationContext);

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showNotification = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeNotification = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showSuccess = useCallback((msg) => showNotification(msg, "success"), [showNotification]);
  const showError = useCallback((msg) => showNotification(msg, "error"), [showNotification]);
  const showWarning = useCallback((msg) => showNotification(msg, "warning"), [showNotification]);
  const showInfo = useCallback((msg) => showNotification(msg, "info"), [showNotification]);

  // Expose helpers globally for raw script execution inside dangerouslySetInnerHTML
  useEffect(() => {
    window.showSuccess = showSuccess;
    window.showError = showError;
    window.showWarning = showWarning;
    window.showInfo = showInfo;
    window.showNotification = showNotification;
    
    return () => {
      delete window.showSuccess;
      delete window.showError;
      delete window.showWarning;
      delete window.showInfo;
      delete window.showNotification;
    };
  }, [showSuccess, showError, showWarning, showInfo, showNotification]);

  return (
    <NotificationContext.Provider
      value={{
        showNotification,
        showSuccess,
        showError,
        showWarning,
        showInfo,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onRemove={removeNotification} />
    </NotificationContext.Provider>
  );
}

function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

function Toast({ toast, onRemove }) {
  const { id, message, type } = toast;
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onRemove(id);
    }, 300); // matches the 0.3s CSS exit animation
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle size={20} className="flex-shrink-0" />;
      case "error":
        return <XCircle size={20} className="flex-shrink-0" />;
      case "warning":
        return <AlertTriangle size={20} className="flex-shrink-0" />;
      case "info":
      default:
        return <Info size={20} className="flex-shrink-0" />;
    }
  };

  return (
    <div
      className={`toast-card ${type} ${
        isExiting ? "animate-toast-out" : "animate-toast-in"
      }`}
    >
      <div className="toast-card-content">
        {getIcon()}
        <span>{message}</span>
      </div>
      <button onClick={handleClose} className="toast-card-close" aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );
}
