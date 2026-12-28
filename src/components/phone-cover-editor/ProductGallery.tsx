import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, X } from 'lucide-react';
import productPhoneFallback from '@/assets/product-phone.webp';

interface ProductGalleryProps {
  images: string[];
  alt: string;
}

export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const safeImages = useMemo(
    () => images.filter(Boolean).map((src) => String(src)),
    [images],
  );
  const gallery = safeImages.length > 0 ? safeImages : [productPhoneFallback];
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    setActive(0);
  }, [gallery.length]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const openLightbox = useCallback(() => setLightbox(true), []);

  const handleImageError = useCallback((event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.src = productPhoneFallback;
  }, []);

  const current = gallery[active] || gallery[0];

  return (
    <div className="pc-gallery">
      <div className="pc-gallery-main" onClick={openLightbox} role="button" tabIndex={0} aria-label={`Open ${alt} in full screen`} onKeyDown={(e) => { if (e.key === 'Enter') openLightbox(); }}>
        <img key={current} src={current} alt={alt} onError={handleImageError} loading="eager" />
        {gallery.length > 1 && (
          <span className="pc-gallery-zoom" role="img" aria-label="zoom">
            <Search className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="pc-thumbs" role="tablist" aria-label="Product images">
          {gallery.map((src, index) => (
            <button
              key={src + index}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`View image ${index + 1}`}
              className={`pc-thumb ${index === active ? 'is-active' : ''}`}
              onClick={() => setActive(index)}
            >
              <img src={src} alt="" loading="lazy" onError={handleImageError} />
            </button>
          ))}
        </div>
      )}

      {lightbox && createPortal(
        <div className="pc-lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(false)}>
          <button className="pc-lightbox-close" type="button" aria-label="Close image viewer" onClick={() => setLightbox(false)}>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <img src={current} alt={alt} onError={handleImageError} onClick={(e) => e.stopPropagation()} />
        </div>,
        document.body,
      )}
    </div>
  );
}
