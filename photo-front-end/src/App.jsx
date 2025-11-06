import React, { useEffect, useState, useCallback } from "react";
import { listPhotos, uploadPhoto, deletePhoto, getPhotoUrl } from "./api";
import UploadForm from "./components/UploadForm";
import PhotoGrid from "./components/PhotoGrid";

export default function App() {
  const [photos, setPhotos] = useState([]); // array of URL strings
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const loadPhotos = useCallback(async () => {
    try {
      setLoading(true);
      const urls = await listPhotos();
      setPhotos(urls);
    } catch (e) {
      console.error(e);
      setToast({ type: "error", msg: "Failed to load photos." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const onUpload = async (file) => {
    try {
      setToast(null);
      await uploadPhoto(file);
      setToast({ type: "success", msg: "Uploaded successfully." });
      await loadPhotos();
    } catch (e) {
      console.error(e);
      setToast({ type: "error", msg: "Upload failed." });
    }
  };

  const onDelete = async (urlOrName) => {
    try {
      setToast(null);
      // accept either the raw file name or a full S3 URL
      const fileName = extractFileName(urlOrName);
      // optimistic UI
      setPhotos((prev) => prev.filter((p) => !p.endsWith(`/${fileName}`)));
      await deletePhoto(fileName);
      setToast({ type: "success", msg: "Deleted." });
    } catch (e) {
      console.error(e);
      setToast({ type: "error", msg: "Delete failed." });
      // restore list if needed
      await loadPhotos();
    }
  };

  const onCopyUrl = async (urlOrName) => {
    try {
      const maybeName = extractFileName(urlOrName);
      // If user passed a raw name, ask backend for URL; else copy existing URL.
      const url = isLikelyUrl(urlOrName)
        ? urlOrName
        : await getPhotoUrl(maybeName);
      await navigator.clipboard.writeText(url);
      setToast({ type: "success", msg: "URL copied to clipboard." });
    } catch (e) {
      console.error(e);
      setToast({ type: "error", msg: "Failed to copy URL." });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Photo S3 UI</h1>
          <span className="text-sm text-gray-600">
            API: {import.meta.env.VITE_API_BASE || "not set"}
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <div className="bg-white rounded-2xl shadow p-5">
          <h2 className="text-lg font-semibold mb-3">Upload a photo</h2>
          <UploadForm onUpload={onUpload} />
          <p className="text-xs text-gray-500 mt-2">
            Accepted: any image file. Backend expects <code>file</code> in{" "}
            <code>multipart/form-data</code>.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Your Photos</h2>
            <button
              onClick={loadPhotos}
              className="px-3 py-1.5 rounded-lg border hover:bg-gray-50 text-sm"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-10 text-center text-gray-500">Loading…</div>
          ) : photos.length === 0 ? (
            <div className="py-10 text-center text-gray-500">
              No photos found.
            </div>
          ) : (
            <PhotoGrid
              photos={photos}
              onDelete={onDelete}
              onCopyUrl={onCopyUrl}
            />
          )}
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6">
          <div
            className={`rounded-xl shadow px-4 py-3 text-sm
            ${
              toast.type === "error"
                ? "bg-rose-600 text-white"
                : "bg-gray-900 text-white"
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}
    </div>
  );
}

// Extracts the file name from an S3 URL or returns as-is if already a simple name
function extractFileName(urlOrName) {
  try {
    if (isLikelyUrl(urlOrName)) {
      const u = new URL(urlOrName);
      return decodeURIComponent(u.pathname.replace(/^\/+/, "")); // everything after bucket/region
    }
    return urlOrName;
  } catch {
    return urlOrName;
  }
}

function isLikelyUrl(v) {
  return (
    typeof v === "string" &&
    (v.startsWith("http://") || v.startsWith("https://"))
  );
}
