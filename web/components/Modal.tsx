"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

/** A native modal dialog, which provides focus trapping and Escape to close. */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect closes the dialog while it is still on the page, so focus returns to the opener.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] bg-transparent p-0 text-ink backdrop:bg-[#667089]/35 backdrop:backdrop-blur-[2px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl bg-white p-6 shadow-raised"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={titleId} className="type-subtitle">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1 text-muted hover:bg-surface hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </motion.div>
    </dialog>
  );
}
