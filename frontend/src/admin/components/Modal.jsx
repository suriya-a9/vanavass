import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const panel = "rounded-3xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-[#1b1a19]";

export default function Modal({ title, onClose, children, maxWidth = "max-w-3xl" }) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const isDark = typeof document !== "undefined" && !!document.querySelector(".dark");

  return createPortal(
    <div className={isDark ? "dark" : ""}>
      <div
        onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
        className="no-scrollbar fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      >
        <div
          role="dialog"
          aria-modal="true"
          className={`${panel} my-auto w-full ${maxWidth} p-5 text-stone-900 dark:text-stone-100 sm:p-7`}
        >
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl p-2 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <X size={19} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}