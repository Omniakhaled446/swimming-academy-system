"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { clsx } from "clsx";
import { useTranslation } from "@/lib/i18n";
import { twMerge } from "tailwind-merge";

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const FOCUSABLE_SELECTOR = [
  "button:not([disabled])",
  "[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export default function Modal({
  open,
  title,
  onClose,
  children,
  size = "md",
  className,
}: ModalProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  // Keep the latest onClose callback without restarting the effect.
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;

    // Prevent background scrolling.
    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;

    // Move focus inside the modal.
    const firstFocusable =
      dialog?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);

    (firstFocusable ?? dialog)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      // Close with Escape.
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }

      // Keep keyboard focus inside the modal.
      if (event.key === "Tab" && dialog) {
        const focusableElements =
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);

        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (!first || !last) {
          event.preventDefault();
          dialog.focus();
          return;
        }

        if (
          event.shiftKey &&
          (document.activeElement === first ||
            !dialog.contains(document.activeElement))
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last ||
            !dialog.contains(document.activeElement))
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);

      // Restore the previous page scroll behavior.
      document.body.style.overflow = previousOverflow;

      // Return focus to the element that opened the modal.
      if (previousActiveElement?.isConnected) {
        previousActiveElement.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  const sizes = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={twMerge(
          clsx(
            "max-h-[90vh] w-full overflow-y-auto rounded-2xl",
            "border border-gray-100 bg-white p-6 shadow-xl",
            "outline-none",
            sizes[size],
            className
          )
        )}
      >
        <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
          <h2
            id={titleId}
            className="text-lg font-bold text-primary"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="rounded-lg px-2 py-1 text-lg font-semibold text-gray-400 transition-colors hover:bg-surface hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ×
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}