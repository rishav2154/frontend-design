import { ArrowUpRight, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CatalogOfferBanner = () => {
  return (
    <aside className="home-shipping-offer home-surface">
      <div className="home-shipping-copy">
        <span className="home-feature-icon">
          <Truck className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div>
          <h3 className="home-panel-heading">Free shipping on orders over ₹500.</h3>
          <p className="home-section-intro">Pair a custom case with a mug, frame, or another personalised gift.</p>
        </div>
      </div>
      <div className="home-section-actions">
        <Link to="/shop" className="home-section-button">
          Shop all products <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link to="/customize-phone-cover" className="home-section-link">Create a phone case</Link>
      </div>
    </aside>
  );
};
