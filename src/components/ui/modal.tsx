"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  className?: string;
};

export function Modal({ open, onClose, children, title, className }: Props) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-black/75"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative w-full sm:max-w-lg max-h-[92vh] bg-bg-card text-ink rounded-t-3xl sm:rounded-3xl",
          "shadow-2xl shadow-black/50 overflow-hidden flex flex-col border border-line",
          className,
        )}
      >
        {title && (
          <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-line">
            <h2 className="font-display text-2xl text-ink">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 -mr-2 rounded-lg hover:bg-line/60 text-ink"
            >
              <X size={20} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
