import React, { useRef, useState } from "react";

/**
 * Simple upload form.
 * - Uses input[type=file] and calls onUpload(file) from props
 */
export default function UploadForm({ onUpload }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBusy(true);
      await onUpload(file);
    } finally {
      setBusy(false);
      // reset file input so same file can be chosen again
      e.target.value = "";
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className="px-4 py-2 rounded-xl bg-gray-900 text-white hover:opacity-90 disabled:opacity-50"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
      >
        {busy ? "Uploading…" : "Choose Photo"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleSelect}
      />
      <span className="text-xs text-gray-500">Max ~5–10MB recommended.</span>
    </div>
  );
}
