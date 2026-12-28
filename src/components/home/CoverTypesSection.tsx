import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePhoneCoverCatalog } from '@/hooks/usePhoneCoverCatalog';
import { getProductFallbackImage, normalizeCatalogImageUrl } from '@/lib/media';

const fallbackImage = getProductFallbackImage('phone-cover');

export const CoverTypesSection = () => {
  const { data: catalog, isLoading, isError } = usePhoneCoverCatalog();
  const coverTypes = catalog?.coverTypes ?? [];

  if (!isLoading && (isError || coverTypes.length === 0)) return null;

  return (
    <section className="home-section home-cover-types" aria-labelledby="cover-types-heading">
      <div className="home-hero-shell">
        <div className="home-section-head">
          <div>
            <h2 id="cover-types-heading" className="home-section-heading">
              Pick your <mark>cover type.</mark>
            </h2>
            <p className="home-section-intro">
              Hard plastic, soft silicone, leather finish and more. Choose the feel, then make it yours.
            </p>
          </div>
          <Link to="/shop?category=phone-cover" className="home-section-link">
            Shop phone cases
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="home-cover-type-grid">
          {isLoading
            ? [0, 1, 2, 3, 4, 5].map((placeholder) => (
                <li key={placeholder} className="home-cover-type-card home-surface" aria-hidden="true">
                  <span className="home-cover-type-photo animate-pulse" />
                  <span className="home-cover-type-body">
                    <span className="block h-4 w-2/3 animate-pulse rounded bg-muted" />
                    <span className="mt-2 block h-3 w-full animate-pulse rounded bg-muted" />
                  </span>
                </li>
              ))
            : coverTypes.map((type) => {
                const image = type.image_url ? normalizeCatalogImageUrl(type.image_url) : fallbackImage;
                const price = Number(type.price);
                return (
                  <li key={type.id}>
                    <Link
                      to={`/shop?category=phone-cover&type=${encodeURIComponent(type.id)}`}
                      className="home-cover-type-card home-surface"
                      aria-label={`Shop ${type.name} phone covers`}
                    >
                      <span className="home-cover-type-photo">
                        <img
                          src={image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          width={800}
                          height={600}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = fallbackImage;
                          }}
                        />
                      </span>
                      <span className="home-cover-type-body">
                        <span className="home-cover-type-title">{type.name}</span>
                        {type.description ? (
                          <span className="home-cover-type-description">{type.description}</span>
                        ) : null}
                        <span className="home-cover-type-meta">
                          {Number.isFinite(price) && price > 0 ? (
                            <span className="home-cover-type-price">From ₹{Math.round(price)}</span>
                          ) : (
                            <span />
                          )}
                          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
        </ul>
      </div>
    </section>
  );
};
