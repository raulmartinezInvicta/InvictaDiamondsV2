"use client";
import { useEffect, useMemo, useRef, useState } from "react";

type DropdownProps = {
  items: string[];
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
};

export default function Dropdown({ items, value = "", onChange, placeholder = "Seleccionar" }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const normalized = useMemo(() => items.map((i) => ({ label: i, val: (i || "").toLowerCase() })), [items]);
  const currentLabel = useMemo(() => normalized.find((i) => i.val === value)?.label || "", [normalized, value]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    if (open && listRef.current) {
      const idx = Math.max(0, normalized.findIndex((i) => i.val === value));
      setActiveIndex(idx);
      const item = listRef.current.children[idx] as HTMLElement | undefined;
      item?.scrollIntoView({ block: "nearest" });
    }
  }, [open, normalized, value]);

  const onKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        setOpen(true);
        e.preventDefault();
      }
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      setActiveIndex((i) => Math.min(normalized.length - 1, i + 1));
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      setActiveIndex((i) => Math.max(0, i - 1));
      e.preventDefault();
    } else if (e.key === "Enter") {
      const it = normalized[activeIndex];
      if (it) {
        onChange?.(it.val);
        setOpen(false);
      }
      e.preventDefault();
    }
  };

  return (
    <div ref={wrapRef} className="select-wrap" onKeyDown={onKey}>
      <button type="button" className="select-trigger" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{currentLabel || placeholder}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.8 }}>
          <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="select-content glass-surface" role="dialog">
          <ul ref={listRef} className="select-viewport" role="listbox">
            <li className="select-label">{placeholder}</li>
            {normalized.map((it, idx) => (
              <li
                key={it.val || idx}
                role="option"
                aria-selected={value === it.val}
                className={`select-item ${idx === activeIndex ? "active" : ""} ${value === it.val ? "selected" : ""}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onChange?.(it.val);
                  setOpen(false);
                }}
              >
                {it.label}
                {value === it.val ? <span className="select-indicator">✓</span> : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}