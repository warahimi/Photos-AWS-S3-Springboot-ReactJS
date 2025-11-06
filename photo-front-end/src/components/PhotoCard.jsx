import React, { useMemo } from "react";

/**
 * Displays the photo with actions: copy URL, open in new tab, delete
 */
export default function PhotoCard({ url, onDelete, onCopy }) {
  // Pretty label for the filename (end of URL path)
  const name = useMemo(() => {
    try {
      const u = new URL(url);
      return decodeURIComponent(
        u.pathname.substring(u.pathname.lastIndexOf("/") + 1)
      );
    } catch {
      return url;
    }
  }, [url]);

  return (
    <div className="rounded-2xl border overflow-hidden bg-white flex flex-col">
      <div className="aspect-video bg-gray-100 overflow-hidden">
        {/* Using the direct URL—the backend can make objects public, or you can switch to secure URLs */}
        <img
          src={url}
          alt={name}
          className="w-full h-full object-cover"
          onError={(e) => (e.currentTarget.style.opacity = 0.2)}
        />
      </div>

      <div className="p-3 flex-1 flex flex-col">
        <div className="text-sm font-medium truncate mb-2" title={name}>
          {name}
        </div>

        <div className="mt-auto flex items-center gap-2">
          <a
            className="px-3 py-1.5 rounded-lg border hover:bg-gray-50 text-sm"
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            Open
          </a>
          <button
            className="px-3 py-1.5 rounded-lg border hover:bg-gray-50 text-sm"
            onClick={onCopy}
          >
            Copy URL
          </button>
          <button
            className="ml-auto px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:opacity-90 text-sm"
            onClick={onDelete}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
