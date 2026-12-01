"use client";

import { useRef, useState } from "react";
import { SUPPORTED_MIME_TYPES } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import { btnSecondary, IconFile, IconUpload } from "./ui";

interface Props {
  t: Dictionary;
  file: File | null;
  compressed: boolean;
  busy: boolean;
  onFile: (file: File) => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadZone({ t, file, compressed, busy, onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = () => inputRef.current?.click();
  const handle = (list: FileList | null) => {
    const f = list?.[0];
    if (f) onFile(f);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={SUPPORTED_MIME_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => handle(e.target.files)}
      />
      {file ? (
        <div className="flex flex-wrap items-center gap-3 rounded-control border border-border bg-white/5 p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand/15 text-brand">
            <IconFile />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading font-medium" title={file.name}>
              {file.name}
            </p>
            <p className="text-sm text-muted">{formatSize(file.size)}</p>
          </div>
          <button type="button" onClick={pick} disabled={busy} className={btnSecondary}>
            {t.upload.replaceFile}
          </button>
          {compressed && (
            <p className="basis-full text-sm text-muted" role="status">
              {t.upload.imageCompressed}
            </p>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handle(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center gap-3 rounded-control border border-dashed px-5 py-10 text-center transition-colors duration-200 ${
            dragging ? "border-brand bg-brand/10" : "border-field-border bg-white/[0.03]"
          }`}
        >
          <span className="grid size-12 place-items-center rounded-full bg-brand/15 text-brand">
            <IconUpload width={24} height={24} />
          </span>
          <p className="font-heading text-lg font-medium">{t.upload.dropTitle}</p>
          <p className="text-sm text-muted">{t.upload.dropHint}</p>
          <button type="button" onClick={pick} disabled={busy} className={`${btnSecondary} mt-1`}>
            {t.upload.chooseFile}
          </button>
        </div>
      )}
    </div>
  );
}
