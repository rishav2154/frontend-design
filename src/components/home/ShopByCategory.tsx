import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categories } from '@/data/products';
import { getProductFallbackImage } from '@/lib/media';

export const ShopByCategory = () => {
  return (
    <section className="home-section home-shop-categories" aria-labelledby="shop-by-category-heading">
      <div className="home-hero-shell">
        <div className="home-section-head">
          <h2 id="shop-by-category-heading" className="home-section-heading">Shop by category</h2>
          <Link to="/shop" className="home-section-link">
            Shop all products <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="home-category-grid">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                to={`/shop?category=${encodeURIComponent(category.id)}`}
                className="home-category-tile home-surface"
                aria-label={`Shop ${category.name}`}
              >
                <span className="home-category-photo">
                  <img
                    src={getProductFallbackImage(category.id)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={800}
                  />
                </span>
                <span className="home-category-label">
                  {category.name}
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
