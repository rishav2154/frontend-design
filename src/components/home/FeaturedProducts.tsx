import { AlertCircle, ArrowUpRight, Loader2, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '@/components/products/ProductCard';
import type { Product } from '@/hooks/useProducts';

interface FeaturedProductsProps {
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export const FeaturedProducts = ({ products, isLoading, isError, onRetry }: FeaturedProductsProps) => {
  return (
    <section className="home-section home-case-edit" aria-labelledby="case-edit-heading">
      <div className="home-hero-shell">
        <div className="home-section-head">
          <div>
            <h2 id="case-edit-heading" className="home-section-heading">
              Phone cases, <mark>made yours.</mark>
            </h2>
            <p className="home-section-intro">
              Find a case you like, then choose your phone model and finish in the studio.
            </p>
          </div>
          <Link to="/shop?category=phone-cover" className="home-section-link">
            Shop phone cases
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="home-catalog-state home-surface" role="status" aria-live="polite">
            <div className="text-center">
              <Loader2 className="mx-auto h-7 w-7 animate-spin text-accent" aria-hidden="true" />
              <p className="mt-3 text-sm text-muted-foreground">Loading every phone case…</p>
            </div>
          </div>
        ) : isError ? (
          <div className="home-catalog-state home-surface" role="alert">
            <div>
              <AlertCircle className="mx-auto h-7 w-7 text-accent" aria-hidden="true" />
              <h3 className="home-panel-heading mt-4">The phone cases could not load.</h3>
              <p className="mt-2 text-sm text-muted-foreground">The case studio is still ready whenever you are.</p>
              <button type="button" onClick={onRetry} className="home-section-button mt-5">
                Try again
              </button>
            </div>
          </div>
        ) : products.length > 0 ? (
          <div className={products.length === 1 ? 'home-product-grid home-product-grid-single' : 'home-product-grid'}>
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
            {products.length === 1 && (
              <div className="home-case-note home-surface">
                <span className="home-feature-icon">
                  <Smartphone className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="home-panel-heading">
                  A fit for your phone.
                </h3>
                <p className="home-section-intro">
                  Preview your photo alongside the model, finish, and price before adding the case to your cart.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="home-catalog-state home-surface">
            <div className="max-w-md">
              <h3 className="home-panel-heading">Your custom case starts in the studio.</h3>
              <p className="home-section-intro">Pick your model, then preview a case with your photo.</p>
              <Link to="/customize-phone-cover" className="home-section-button mt-6">
                Design my case
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
