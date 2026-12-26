import React, { useEffect, useRef } from 'react';

export default function Modal({
  isOpen,
  onClose,
  title,
  icon = null,
  children,
  maxWidth = 'max-w-lg',
  showCloseButton = true,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [isOpen]);

  // Handle native cancel event (e.g. Escape key)
  const handleCancel = (e) => {
    e.preventDefault();
    if (onClose) {
      onClose();
    }
  };

  // Handle clicking on the backdrop
  const handleDialogClick = (e) => {
    if (!onClose) return;
    const dialog = dialogRef.current;
    if (!dialog || e.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();
    const isInside = (
      rect.top <= e.clientY &&
      e.clientY <= rect.top + rect.height &&
      rect.left <= e.clientX &&
      e.clientX <= rect.left + rect.width
    );

    if (!isInside) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      onClick={handleDialogClick}
      className={`modern-dialog bg-surface w-[calc(100%-2rem)] sm:w-full ${maxWidth} max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-card-lg p-6 shadow-2xl space-y-5 border border-border/60 text-text-primary fixed inset-0 m-auto`}
    >
      <div className="flex items-center justify-between pb-2 border-b border-border/40">
        <div className="flex items-center gap-2.5">
          {icon && <span className="material-symbols-outlined text-primary text-[22px]">{icon}</span>}
          {title && <h3 className="font-heading font-semibold text-lg text-text-primary tracking-tight">{title}</h3>}
        </div>
        {showCloseButton && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-variant transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        )}
      </div>
      <div>{children}</div>
    </dialog>
  );
}
