import { forwardRef, memo, useRef, useState, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, ShoppingBag, Sparkles, WandSparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';
import type { Product } from '@/hooks/useProducts';
import { getProductImageSrcSet, resolveMediaUrl } from '@/lib/media';
import { toast } from 'sonner';
import './product-card.css';

interface ProductCardProps {
  product: Product;
  index?: number;
}

const FALLBACK_IMAGE = '/placeholder.svg';

interface ImageAttempt {
  images: Product['images'];
  variants: Product['imageVariants'];
  index: number;
  originalOnly: boolean;
}

export const ProductCard = memo(forwardRef<HTMLDivElement, ProductCardProps>(
  ({ product, index = 0 }, ref) => {
    const location = useLocation();
    const reduceMotion = useReducedMotion();
    const inWishlist = useWishlistStore((state) => state.isInWishlist(product.id));
    const toggleItem = useWishlistStore((state) => state.toggleItem);
    const addItem = useCartStore((state) => state.addItem);
    const openCart = useCartStore((state) => state.openCart);
    const imageRef = useRef<HTMLImageElement>(null);
    const [failedAttempt, setFailedAttempt] = useState<ImageAttempt>();
    const isLanding = location.pathname === '/';
    const isPhoneCase =
      product.category === 'phone-cover' ||
      product.id === 'customize-phone-cover' ||
      (product.category === 'custom' && product.name.toLocaleLowerCase().includes('phone cover'));
    const requiresPersonalization = product.isCustomizable;
    const isOutOfStock = product.stock <= 0;
    const hasSale =
      typeof product.originalPrice === 'number' &&
      Number.isFinite(product.originalPrice) &&
      product.originalPrice > product.price;
    const hasRating =
      typeof product.rating === 'number' &&
      typeof product.reviewCount === 'number' &&
      product.reviewCount > 0;
    const productHref = isPhoneCase
      ? `/customize-phone-cover?product=${encodeURIComponent(product.id)}`
      : `/product/${product.id}`;
    const actionLabel = isPhoneCase
      ? 'Choose model & customise'
      : requiresPersonalization
        ? 'View & personalise'
        : 'Add to Cart';
    const attempt = failedAttempt?.images === product.images && failedAttempt.variants === product.imageVariants
      ? failedAttempt
      : undefined;
    const imageIndex = attempt?.index ?? 0;
    const source = product.images[imageIndex];
    const image = source && source !== FALLBACK_IMAGE ? resolveMediaUrl(source) ?? FALLBACK_IMAGE : FALLBACK_IMAGE;
    const srcSet = source && !attempt?.originalOnly ? getProductImageSrcSet(product, source) : undefined;

    const handleImageError = () => {
      if (!source) return;
      setFailedAttempt({
        images: product.images,
        variants: product.imageVariants,
        index: srcSet ? imageIndex : imageIndex + 1,
        originalOnly: Boolean(srcSet),
      });
    };

    const getLoadedImage = () => imageRef.current?.naturalWidth ? imageRef.current.currentSrc || image : image;

    const handleAddToCart = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();

      if (isOutOfStock) {
        toast.error('This product is currently out of stock');
        return;
      }

      if (requiresPersonalization) return;

      if (!product?.id || !product?.name) {
        toast.error('Product not loaded properly');
        return;
      }

      const price = Number(product.price);

      if (Number.isNaN(price) || price <= 0) {
        toast.error('Invalid product price');
        return;
      }

      addItem({
        productId: product.id,
        name: product.name,
        price,
        quantity: 1,
        image: getLoadedImage(),
      });

      toast.success('Added to cart');
      openCart();
    };

    const handleToggleWishlist = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();

      toggleItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: getLoadedImage(),
        category: product.category,
      });

      toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist');
    };

    const actionClass = 'product-card-action flex min-h-11 items-center justify-center gap-2 rounded-full px-3 py-2.5 text-center text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-sm';

    return (
      <motion.div
        ref={ref}
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: reduceMotion ? 0 : Math.min(index, 5) * 0.07, duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.article
          whileHover={reduceMotion ? undefined : { y: -6 }}
          className="product-card group overflow-hidden"
        >
          <Link
            to={productHref}
            className="product-card-media focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            aria-label={`View ${product.name}`}
          >
            <img
              key={imageIndex}
              ref={imageRef}
              src={image}
              srcSet={srcSet}
              sizes={`${isLanding ? '' : '(max-width: 359px) 94vw, '}(min-width: 1280px) 260px, (min-width: 1024px) 29vw, 46vw`}
              alt={product.name}
              onError={handleImageError}
              loading="lazy"
              decoding="async"
            />
          </Link>

          <div className="product-card-badges pointer-events-none flex flex-col gap-1.5">
            {product.isCustomizable && (
              <span className="product-card-badge flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:px-3 sm:text-xs">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                Customizable
              </span>
            )}
            {hasSale && (
              <span className="w-fit rounded-full bg-destructive px-2.5 py-1 text-[10px] font-semibold text-destructive-foreground sm:px-3 sm:text-xs">
                Sale
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggleWishlist}
            className="product-card-wishlist flex items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label={`${inWishlist ? 'Remove' : 'Add'} ${product.name} ${inWishlist ? 'from' : 'to'} wishlist`}
            aria-pressed={inWishlist}
          >
            <Heart className={`h-5 w-5 ${inWishlist ? 'fill-current' : ''}`} aria-hidden="true" />
          </motion.button>

          <div className="product-card-details p-3 sm:p-5">
            <Link
              to={productHref}
              className="block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <h3
                className="line-clamp-1 text-sm font-semibold transition-colors group-hover:text-accent"
              >
                {product.name}
              </h3>
              <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                {product.description}
              </p>
            </Link>

            <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                <span className="text-base font-bold sm:text-lg">
                  ₹{Number(product.price).toFixed(2)}
                </span>
                {hasSale && (
                  <span className="text-xs text-muted-foreground line-through sm:text-sm">
                    ₹{Number(product.originalPrice).toFixed(2)}
                  </span>
                )}
              </div>

              {hasRating && (
                <div
                  className="flex shrink-0 items-center gap-1"
                  aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}
                >
                  <span className="text-accent" aria-hidden="true">★</span>
                  <span className="text-xs font-medium sm:text-sm" aria-hidden="true">{product.rating}</span>
                  <span className="text-[10px] text-muted-foreground sm:text-xs" aria-hidden="true">
                    ({product.reviewCount})
                  </span>
                </div>
              )}
            </div>
          </div>
          {requiresPersonalization ? (
            <Link to={productHref} className={actionClass} aria-label={`${actionLabel} for ${product.name}`}>
              <WandSparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              {actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`${actionClass} disabled:cursor-not-allowed disabled:opacity-80`}
              aria-label={isOutOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isOutOfStock ? 'Out of stock' : actionLabel}
            </button>
          )}
        </motion.article>
      </motion.div>
    );
  },
));

ProductCard.displayName = 'ProductCard';
