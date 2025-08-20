'use client';

import { useEffect, useRef } from 'react';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export default function Dialog({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'md',
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleBackdropClick = (event: MouseEvent) => {
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        onClose();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('keydown', handleKeyDown);
    dialog.addEventListener('click', handleBackdropClick);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('keydown', handleKeyDown);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [onClose]);

  const maxWidthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  }[maxWidth];

  return (
    <dialog
      ref={dialogRef}
      className="
        fixed w-full h-full
        backdrop:bg-black/50 backdrop:backdrop-blur-sm
        bg-transparent border-none outline-none
        p-0 m-0 max-w-none max-h-none
        open:flex open:items-center open:justify-center
        open:fixed open:inset-0 open:z-50
      "
    >
      <div className="relative p-8">
        <div
          className="
            absolute left-[-20px] bottom-[-20px] w-[100px] h-[100px] rounded-full
            bg-gradient-to-r from-emerald-800 to-emerald-900 opacity-30 blur-[15px]
            transition-all duration-500 will-change-transform
          "
        />
        <div
          className="
            absolute right-[-20px] top-[-20px] w-[150px] h-[150px] rounded-full
            bg-gradient-to-r from-emerald-800 to-emerald-900 opacity-30 blur-[15px]
            transition-all duration-500 will-change-transform
          "
        />

        <div
          className={`
            relative z-10 ${maxWidthClass} w-full rounded-2xl border border-white/15
            bg-white/5 backdrop-blur-xl ring-1 ring-white/5
            shadow-[0_20px_60px_rgba(0,0,0,.4)]
            transform transition-all duration-300 ease-out
            animate-in fade-in-0 zoom-in-95 duration-300
          `}
          onClick={e => e.stopPropagation()}
        >
          {/* Gradient overlay similar to CollectionCard */}
          <div className="absolute top-0 left-0 w-full h-full rounded-2xl bg-gradient-to-b from-emerald-900/50 to-transparent pointer-events-none" />

          {/* Dialog content */}
          <div className="relative z-10 p-6">
            {/* Header with close button */}
            <div className="flex items-center justify-between mb-6">
              {title && (
                <h2 className="text-xl font-semibold text-white">{title}</h2>
              )}
              <button
                onClick={onClose}
                className="
                  ml-auto text-zinc-400 hover:text-white
                  transition-colors duration-200
                  p-2 -m-2 rounded-lg hover:bg-white/10
                "
                aria-label="Close dialog"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Dialog body */}
            <div className="text-zinc-100">{children}</div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
