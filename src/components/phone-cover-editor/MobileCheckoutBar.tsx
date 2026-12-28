import { Zap } from 'lucide-react';

interface MobileCheckoutBarProps {
  price: number;
  isComplete: boolean;
  onOrderNow: () => void;
}

export function MobileCheckoutBar({ price, isComplete, onOrderNow }: MobileCheckoutBarProps) {
  return (
    <div className="pc-mobile-bar" role="region" aria-label="Mobile checkout">
      <div className="pc-mobile-price">
        <small>Total</small>
        <strong>₹{(price || 0).toFixed(2)}</strong>
      </div>
      <button
        type="button"
        className="pc-mobile-btn"
        onClick={onOrderNow}
        disabled={!isComplete}
        aria-label="Order now"
      >
        <Zap className="h-4 w-4" aria-hidden="true" />
        Order Now
      </button>
    </div>
  );
}
