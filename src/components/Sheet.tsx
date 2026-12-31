"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { scroller } from "./SmoothScroll";

/** صفحه‌ی رویی (جست‌وجو و منوی موبایل) با قفل فوکوس و بسته شدن با Esc */
export function Sheet({
  open,
  onClose,
  label,
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.removeAttribute("data-closing");
      d.showModal();
      scroller.hold(label);
      return;
    }
    if (!open && d.open) {
      d.setAttribute("data-closing", "");
      scroller.release(label);
      const t = setTimeout(() => {
        d.close();
        d.removeAttribute("data-closing");
      }, 320);
      return () => {
        clearTimeout(t);
        d.close();
        d.removeAttribute("data-closing");
      };
    }
  }, [open, label]);
  useEffect(() => () => scroller.release(label), [label]);

  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-label={label}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}
