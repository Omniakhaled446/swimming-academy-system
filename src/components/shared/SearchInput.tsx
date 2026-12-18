"use client";

import { clsx } from "clsx";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  label?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder,
  className,
  label,
}: SearchInputProps) {
  return (
    <div className={clsx("relative min-w-0 flex-1", className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-gray-400"
      >
        🔍
      </span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        className="w-full rounded-xl border border-gray-200 bg-white py-3 ps-10 pe-4 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
    </div>
  );
}
