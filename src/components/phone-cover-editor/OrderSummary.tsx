import { Check, ShoppingBag, Zap } from 'lucide-react';

interface OrderSummaryProps {
  price: number;
  summary: string;
  statusMessage: string;
  isComplete: boolean;
  showSuccess: boolean;
  onAddToCart: () => void;
  onOrderNow: () => void;
}

const formatIndianPrice = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0);

export function OrderSummary({
  price,
  summary,
  statusMessage,
  isComplete,
  showSuccess,
  onAddToCart,
  onOrderNow,
}: OrderSummaryProps) {
  return (
    <section className="pc-summary" aria-label="Order summary">
      <div className="pc-summary-top">
        <div className="min-w-0">
          <p className="pc-summary-label">Total</p>
          {summary && <p className="pc-summary-pick">{summary}</p>}
        </div>
        <p className="pc-summary-price">{formatIndianPrice(price)}</p>
      </div>

      <div className="pc-actions">
        <button
          type="button"
          className="pc-btn pc-btn-outline"
          onClick={onAddToCart}
          disabled={!isComplete}
          aria-label="Add to cart"
        >
          {showSuccess ? (
            <><Check className="h-4 w-4" aria-hidden="true" />Added to cart</>
          ) : (
            <><ShoppingBag className="h-4 w-4" aria-hidden="true" />Add to cart</>
          )}
        </button>
        <button
          type="button"
          className="pc-btn pc-btn-solid"
          onClick={onOrderNow}
          disabled={!isComplete}
          aria-label="Order now"
        >
          <Zap className="h-4 w-4" aria-hidden="true" />
          Order Now
        </button>
      </div>

      <p className="pc-status" aria-live="polite">{statusMessage}</p>
    </section>
  );
}
