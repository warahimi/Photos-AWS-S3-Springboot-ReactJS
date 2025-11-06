import React from "react";
import PhotoCard from "./PhotoCard";

/**
 * Renders a responsive grid of images.
 * photos: array of URL strings returned by backend /api/photos
 */
export default function PhotoGrid({ photos, onDelete, onCopyUrl }) {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {photos.map((url) => (
        <PhotoCard
          key={url}
          url={url}
          onDelete={() => onDelete(url)}
          onCopy={() => onCopyUrl(url)}
        />
      ))}
    </div>
  );
}
