import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Tag, X, Loader2, Check } from 'lucide-react';
import { getCouponDiscount, meetsCouponMinimum, useCartStore, type AppliedCoupon } from '@/store/cartStore';
import { useToast } from '@/hooks/use-toast';
import { apiFetch, endpoints } from '@/lib/api';
import { Button } from '@/components/ui/button';

interface ValidatedCoupon {
  code: string;
  discount_type: AppliedCoupon['discountType'];
  discount_value: number | string;
  max_discount: number | string | null;
  min_order_amount: number | string | null;
  description: string | null;
}

function toCartCoupon(coupon: ValidatedCoupon): AppliedCoupon {
  return {
    code: coupon.code,
    discountType: coupon.discount_type,
    discountValue: Number(coupon.discount_value),
    maxDiscount: Number(coupon.max_discount) || undefined,
    minOrderAmount: Number(coupon.min_order_amount) || undefined,
    description: coupon.description || undefined,
  };
}

function suggestionOffer(coupon: AppliedCoupon, subtotal: number) {
  if (coupon.discountType === 'free_shipping') return 'Free shipping';
  if (coupon.discountType === 'fixed') return `₹${getCouponDiscount(coupon, subtotal).toFixed(2)} off`;
  const offer = `${coupon.discountValue}% off`;
  return coupon.maxDiscount ? `${offer}, up to ₹${coupon.maxDiscount}` : offer;
}

export const CouponInput = ({ showSuggestions = false }: { showSuggestions?: boolean }) => {
  const [code, setCode] = useState('');
  const [applyingCode, setApplyingCode] = useState<string | null>(null);

  const {
    getAppliedCoupons,
    getEligibleCoupons,
    applyCoupon,
    removeCoupon,
    getTotalPrice,
    getDiscount,
  } = useCartStore();

  const { toast } = useToast();
  const activeCoupons = getAppliedCoupons();
  const eligibleCount = getEligibleCoupons().length;
  const subtotal = Number(getTotalPrice().toFixed(2));
  const canSuggest = showSuggestions && subtotal > 0 && activeCoupons.length < 5;
  const { data: suggestions = [], isError: suggestionsFailed, refetch: refetchSuggestions } = useQuery({
    queryKey: ['checkout-coupon-suggestions', subtotal],
    queryFn: async ({ signal }) => {
      const coupons = await apiFetch<ValidatedCoupon[]>(endpoints.coupons.suggestions, {
        args: [subtotal],
        skipAuth: true,
        signal,
      });
      return coupons.map(toCartCoupon);
    },
    enabled: canSuggest,
    retry: false,
  });
  const availableSuggestions = canSuggest && !suggestionsFailed
    ? suggestions.filter((suggestion) => !activeCoupons.some((coupon) => coupon.code.toUpperCase() === suggestion.code.toUpperCase()))
    : [];

  const handleApplyCoupon = async (requestedCode: string) => {
    if (applyingCode) return;
    const normalizedCode = requestedCode.trim().toUpperCase();
    if (!normalizedCode) {
      toast({
        title: 'Enter Coupon Code',
        description: 'Please enter a valid coupon code.',
        variant: 'destructive',
      });
      return;
    }

    if (activeCoupons.some((coupon) => coupon.code.toUpperCase() === normalizedCode)) {
      toast({ title: 'Coupon already applied', description: `${normalizedCode} is already active.` });
      return;
    }
    if (activeCoupons.length >= 5) {
      toast({ title: 'Coupon limit reached', description: 'You can apply up to five coupons.' });
      return;
    }

    setApplyingCode(normalizedCode);

    try {
      const coupon = await apiFetch<ValidatedCoupon>(endpoints.coupons.apply, {
        method: 'POST',
        body: JSON.stringify({ code: normalizedCode, subtotal }),
      });

      applyCoupon(toCartCoupon(coupon));
      setCode((current) => current.trim().toUpperCase() === normalizedCode ? '' : current);

      toast({
        title: 'Coupon Applied! 🎉',
        description:
          coupon.description || `${coupon.code} has been applied to your order.`,
      });
    } catch (error) {
      if (availableSuggestions.some((coupon) => coupon.code.toUpperCase() === normalizedCode)) {
        void refetchSuggestions();
      }
      toast({
        title: 'Invalid Coupon',
        description: error instanceof Error ? error.message : undefined,
        variant: 'destructive',
      });
    } finally {
      setApplyingCode(null);
    }
  };

  const handleRemoveCoupon = (couponCode: string) => {
    removeCoupon(couponCode);
    toast({
      title: 'Coupon Removed',
      description: 'The coupon has been removed from your order.',
    });
  };

  const couponSaving = (coupon: AppliedCoupon) => {
    if (!meetsCouponMinimum(coupon, subtotal)) return `Requires a minimum subtotal of ₹${coupon.minOrderAmount}`;
    if (coupon.discountType === 'free_shipping') return 'Free Shipping';
    return `Saving ₹${getCouponDiscount(coupon, subtotal).toFixed(2)}`;
  };

  return (
    <div className="space-y-3">
      <AnimatePresence initial={false}>
        {activeCoupons.map((coupon) => (
          <motion.div
            key={coupon.code}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-green-500/30 bg-green-500/10 p-3"
          >
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-500/20">
                <Check className="w-4 h-4 text-green-500" />
              </div>
              <div className="min-w-0">
                <p className="break-all text-sm font-medium text-green-500">
                  {coupon.code}
                </p>
                <p className="text-xs text-muted-foreground">
                  {couponSaving(coupon)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleRemoveCoupon(coupon.code)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              aria-label={`Remove coupon ${coupon.code}`}
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {activeCoupons.length < 5 && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex min-w-0 flex-col gap-2 min-[380px]:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                className="min-h-11 w-full rounded-xl border border-border bg-muted/50 py-3 pl-10 pr-4 text-sm uppercase transition-colors focus:border-accent focus:outline-none"
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault();
                  void handleApplyCoupon(code);
                }}
              />
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => void handleApplyCoupon(code)}
              disabled={applyingCode !== null}
              className="min-h-11 w-full rounded-xl bg-accent px-4 py-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90 disabled:opacity-50 min-[380px]:w-auto"
            >
              {applyingCode === code.trim().toUpperCase() ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span className="sr-only">Applying coupon</span>
                </>
              ) : (
                'Apply'
              )}
            </motion.button>
          </motion.div>
      )}

      {availableSuggestions.length > 0 && (
        <section aria-labelledby="checkout-coupon-suggestions">
          <h4 id="checkout-coupon-suggestions" className="text-sm font-semibold">Suggested coupons</h4>
          <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto">
            {availableSuggestions.map((coupon) => (
              <li key={coupon.code} className="flex min-w-0 items-start justify-between gap-2 rounded-lg border bg-background/70 px-3 py-2">
                <div className="min-w-0 break-words">
                  <p className="break-all font-mono text-sm font-semibold">{coupon.code}</p>
                  <p className="text-sm font-medium">{suggestionOffer(coupon, subtotal)}</p>
                  {coupon.description && <p className="mt-0.5 text-xs text-muted-foreground">{coupon.description}</p>}
                </div>
                <Button type="button" variant="outline" size="sm" className="min-h-11 shrink-0"
                  aria-label={`Apply coupon ${coupon.code}`}
                  disabled={applyingCode !== null}
                  onClick={() => void handleApplyCoupon(coupon.code)}>
                  {applyingCode === coupon.code.toUpperCase() ? 'Applying…' : 'Apply'}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {eligibleCount > 1 && (
        <p className="text-xs text-muted-foreground">
          {eligibleCount} coupons applied · Total saving ₹{getDiscount().toFixed(2)}
        </p>
      )}
    </div>
  );
};
