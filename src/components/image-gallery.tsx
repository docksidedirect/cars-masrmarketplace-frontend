import React, { useState } from 'react';

interface ImageGalleryProps {
  images: { url: string; isPrimary?: boolean }[];
  alt: string;
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [active, setActive] = useState(0);
  const allImages = images.length > 0 ? images : [];

  if (allImages.length === 0) {
    return <div className="aspect-[16/10] rounded-2xl bg-gray-100 flex items-center justify-center text-gray-300 text-lg">No Images</div>;
  }

  return (
    <div className="space-y-3">
      <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100">
        <img src={allImages[active].url} alt={alt} className="w-full h-full object-cover" />
      </div>
      {allImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {allImages.map((img, i) => (
            <button key={i} onClick={() => setActive(i)}
              className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${active === i ? 'border-[var(--tenant-color)]' : 'border-transparent'}`}>
              <img src={img.url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
