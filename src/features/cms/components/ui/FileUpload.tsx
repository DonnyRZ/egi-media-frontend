"use client";

import { useId, useState } from "react";

import { Icons } from "@/features/cms/components/ui/Icons";

interface FileUploadProps {
  accept: string;
  label: string;
  hint?: string;
  compact?: boolean;
  disabled?: boolean;
  onFile: (file: File) => void;
}

export function FileUpload({
  accept,
  label,
  hint,
  compact = false,
  disabled,
  onFile,
}: FileUploadProps) {
  const id = useId();
  const [filename, setFilename] = useState("");
  function select(file?: File) {
    if (!file || disabled) return;
    setFilename(file.name);
    onFile(file);
  }
  return (
    <div
      className={
        compact
          ? "cms-file-upload cms-file-upload--compact"
          : "cms-file-upload rounded-lg border border-dashed border-blue-200 p-4"
      }
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        select(event.dataTransfer.files[0]);
      }}
    >
      <label
        htmlFor={id}
        className={`cms-button cms-button--secondary inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold focus-within:outline-2 focus-within:outline-blue-500 ${disabled ? "opacity-60" : "cursor-pointer"}`}
      >
        <Icons.upload className="h-5 w-5" />
        {label}
        <input
          id={id}
          type="file"
          className="sr-only"
          aria-label={label}
          accept={accept}
          disabled={disabled}
          onChange={(event) => select(event.target.files?.[0])}
        />
      </label>
      {!compact && (
        <p className="mt-2 break-all text-xs text-slate-500" aria-live="polite">
          {filename || hint || "Pilih file atau seret ke area ini."}
        </p>
      )}
    </div>
  );
}
