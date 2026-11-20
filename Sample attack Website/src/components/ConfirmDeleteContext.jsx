import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

const ConfirmDeleteContext = createContext(null);

export const useConfirmDelete = () => useContext(ConfirmDeleteContext);

export function ConfirmDeleteProvider({ children }) {
  const [modalState, setModalState] = useState({
    isOpen: false,
    isExiting: false,
    title: "Are you sure?",
    text: "This action cannot be undone.",
    onConfirm: null,
  });

  const closeConfirm = useCallback(() => {
    setModalState((prev) => ({ ...prev, isExiting: true }));
    setTimeout(() => {
      setModalState({
        isOpen: false,
        isExiting: false,
        title: "Are you sure?",
        text: "This action cannot be undone.",
        onConfirm: null,
      });
    }, 300); // matches transition time
  }, []);

  const confirmDelete = useCallback(({ title, text, onConfirm }) => {
    setModalState({
      isOpen: true,
      isExiting: false,
      title: title || "Are you sure?",
      text: text || "This action cannot be undone.",
      onConfirm,
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && modalState.isOpen) {
        closeConfirm();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalState.isOpen, closeConfirm]);

  return (
    <ConfirmDeleteContext.Provider value={{ confirmDelete, closeConfirm }}>
      {children}
      {modalState.isOpen && (
        <ConfirmDeleteModal
          state={modalState}
          onClose={closeConfirm}
        />
      )}
    </ConfirmDeleteContext.Provider>
  );
}

function ConfirmDeleteModal({ state, onClose }) {
  const { title, text, onConfirm, isExiting } = state;

  const handleConfirmClick = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  return (
    <div
      className={`confirm-delete-backdrop ${isExiting ? "fade-out" : "fade-in"}`}
      onClick={onClose}
    >
      <div
        className={`confirm-delete-modal-box ${isExiting ? "scale-out" : "scale-in"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="confirm-delete-header">
          <svg
            className="confirm-delete-warning-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <h3>{title}</h3>
        </div>
        <p>{text}</p>
        <div className="confirm-delete-actions">
          <button type="button" className="confirm-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="confirm-btn-delete" onClick={handleConfirmClick}>
            Yes, delete
          </button>
        </div>
      </div>
    </div>
  );
}
