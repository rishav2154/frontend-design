import { ArrowUpRight, PackageOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/product-skeleton';
import { CatalogOfferBanner } from '@/components/home/CatalogOfferBanner';
import type { Product } from '@/hooks/useProducts';
import { categories, getCategoryLabel } from '@/hooks/useProducts';

interface GiftCollectionsProps {
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export const GiftCollections = ({ products, isLoading, isError, onRetry }: GiftCollectionsProps) => {
  const knownOrder = categories
    .filter((category) => category.id !== 'phone-cover')
    .map((category) => category.id);
  const presentCategories = Array.from(new Set(products.map((product) => product.category)));
  const orderedCategories = [
    ...knownOrder.filter((category) => presentCategories.includes(category)),
    ...presentCategories.filter((category) => !knownOrder.includes(category)),
  ];

  return (
    <section className="home-section home-gift-catalog" aria-labelledby="gift-catalog-heading">
      <div className="home-hero-shell">
        <div className="home-section-head">
          <div>
            <h2 id="gift-catalog-heading" className="home-section-heading">
              Gifts to make personal.
            </h2>
            <p className="home-section-intro">Explore mugs, frames, and more for the moments you want to keep.</p>
          </div>
          <Link to="/shop" className="home-section-link">
            Shop all products <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-12" role="status" aria-live="polite" aria-label="Loading gift collections">
            {[0, 1].map((group) => (
              <div key={group}>
                <div className="home-surface mb-5 h-16 animate-pulse" />
                <div className="home-product-grid">
                  {[0, 1, 2, 3].map((item) => <ProductCardSkeleton key={item} />)}
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="home-catalog-state home-surface" role="alert">
            <div className="max-w-md">
              <PackageOpen className="mx-auto h-8 w-8 text-accent" aria-hidden="true" />
              <h3 className="home-panel-heading mt-4">The gift collections could not load.</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Try again to see the products currently listed in the shop.</p>
              <button type="button" onClick={onRetry} className="home-section-button mt-6">Try again</button>
            </div>
          </div>
        ) : orderedCategories.length > 0 ? (
          <div className="home-gift-groups">
            {orderedCategories.map((categoryId) => {
              const items = products.filter((product) => product.category === categoryId);
              const label = getCategoryLabel(categoryId);

              return (
                <section key={categoryId} aria-labelledby={`collection-${categoryId}`}>
                  <div className="home-collection-bar">
                    <div>
                      <h3 id={`collection-${categoryId}`} className="home-panel-heading">{label}</h3>
                      <p>{items.length} {items.length === 1 ? 'item' : 'items'}</p>
                    </div>
                    <Link to={`/shop?category=${encodeURIComponent(categoryId)}`} className="home-section-link" aria-label={`Shop collection ${label}`}>
                      Shop collection <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="home-product-grid">
                    {items.map((product, index) => (
                      <ProductCard key={product.id} product={product} index={index} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="home-catalog-state home-surface">
            <div>
              <h3 className="home-panel-heading">No gift collections are listed right now.</h3>
              <Link to="/customize-phone-cover" className="home-section-link mt-4">Open the case studio</Link>
            </div>
          </div>
        )}

        <div className="mt-14 sm:mt-20">
          <CatalogOfferBanner />
        </div>
      </div>
    </section>
  );
};
