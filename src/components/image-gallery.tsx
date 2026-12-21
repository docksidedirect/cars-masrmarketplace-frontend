import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { ImageOff } from 'lucide-react';

interface ImageGalleryProps {
  images: { url: string; isPrimary?: boolean }[];
  alt: string;
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setActive(0);
    setFailed({});
  }, [images]);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-xl border border-stone-200 bg-sand-100 text-stone-400">
        <ImageOff size={44} aria-hidden />
        <span className="text-sm">{t('noImages')}</span>
      </div>
    );
  }

  const activeIndex = Math.min(active, images.length - 1);

  return (
    <div className="space-y-3">
      <div className="aspect-[16/10] overflow-hidden rounded-xl border border-stone-200 bg-sand-100 shadow-card">
        {failed[activeIndex] ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
            <ImageOff size={56} aria-hidden />
            <span className="text-sm">{t('noImage')}</span>
          </div>
        ) : (
          <img
            src={images[activeIndex].url}
            alt={alt}
            onError={() => setFailed((prev) => ({ ...prev, [activeIndex]: true }))}
            className="h-full w-full object-cover"
          />
        )}
      </div>
      {images.length > 1 && (
        <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={t('viewImage', { index: i + 1 })}
              aria-pressed={activeIndex === i}
              className={`flex h-14 min-h-[44px] w-20 min-w-[44px] shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 bg-sand-100 text-stone-400 transition ${
                activeIndex === i ? 'border-petrol-700' : 'border-transparent hover:border-stone-300'
              }`}
            >
              {failed[i] ? (
                <ImageOff size={20} aria-hidden />
              ) : (
                <img
                  src={img.url}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  onError={() => setFailed((prev) => ({ ...prev, [i]: true }))}
                  className="h-full w-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
