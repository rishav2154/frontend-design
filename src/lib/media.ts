import productCombo from '@/assets/product-combo.webp';
import productFrame from '@/assets/product-frame.webp';
import productMug from '@/assets/product-mug.webp';
import productPhone from '@/assets/product-phone.webp';
import productPoster from '@/assets/product-poster.webp';
import productTshirt from '@/assets/product-tshirt.webp';
import { API_BASE } from '@/lib/endpoints';
import { normalizeProductCategory } from '@/lib/productTaxonomy';
import type { Product } from '@/hooks/useProducts';

const GENERIC_FALLBACK_IMAGE = productCombo;

const categoryFallbacks: Record<string, string> = {
  tshirts: productTshirt,
  'magic-cup': productMug,
  'photo-frame': productFrame,
  'phone-cover': productPhone,
  posters: productPoster,
  combos: productCombo,
  keychain: productCombo,
  'night-lamp': productCombo,
  custom: productCombo,
};

const isLoopbackHost = (hostname: string) =>
  hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';

const getConfiguredApiUrl = () => {
  try {
    return new URL(API_BASE);
  } catch {
    return null;
  }
};

const getCatalogUploadUrl = (image: URL, api: URL): string | null => {
  if (!['http:', 'https:'].includes(image.protocol) || !image.pathname.startsWith('/uploads/')) return null;
  if (image.hostname !== api.hostname && !isLoopbackHost(image.hostname)) return null;

  return new URL(image.pathname + image.search + image.hash, api.origin).href;
};

export const normalizeCatalogImageUrl = (image: string): string => {
  const api = getConfiguredApiUrl();
  if (!api) return image;

  try {
    return getCatalogUploadUrl(new URL(image, api), api) ?? image;
  } catch {
    return image;
  }
};

export const getProductFallbackImage = (category?: unknown) =>
  categoryFallbacks[normalizeProductCategory(category)] ?? GENERIC_FALLBACK_IMAGE;

export const getProductImageSrcSet = (product: Product, image: string) => {
  const variants = product.imageVariants && Object.prototype.hasOwnProperty.call(product.imageVariants, image)
    ? product.imageVariants[image]
    : undefined;
  return variants?.map(({ url, width }) => `${API_BASE}${url} ${width}w`).join(', ');
};

export const resolveMediaUrl = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;

  const candidate = value.trim();
  if (!candidate || candidate === 'null' || candidate === 'undefined') return null;

  if (candidate.startsWith('data:') || candidate.startsWith('blob:')) return candidate;

  const apiUrl = getConfiguredApiUrl();

  try {
    const parsed = new URL(candidate, apiUrl ?? window.location.origin);

    if (apiUrl) {
      const uploadUrl = getCatalogUploadUrl(parsed, apiUrl);
      if (uploadUrl) return uploadUrl;

      if (isLoopbackHost(parsed.hostname) && !isLoopbackHost(apiUrl.hostname)) {
        parsed.protocol = apiUrl.protocol;
        parsed.hostname = apiUrl.hostname;
        parsed.port = apiUrl.port;
      }
    }

    return parsed.href;
  } catch {
    if (!apiUrl) return null;

    try {
      return new URL(candidate.replace(/^\.?\//, '/'), `${apiUrl.origin}/`).href;
    } catch {
      return null;
    }
  }
};

export const getProductImageCandidates = (
  images: unknown,
  category?: unknown,
): string[] => {
  const candidates = Array.isArray(images) ? images : [images];
  const seen = new Set<string>();
  const resolved = candidates.reduce<string[]>((items, candidate) => {
    const value = resolveMediaUrl(candidate);
    if (!value || seen.has(value)) return items;
    seen.add(value);
    items.push(value);
    return items;
  }, []);

  const fallback = getProductFallbackImage(category);
  if (!seen.has(fallback)) resolved.push(fallback);

  return resolved;
};
