import { useQuery } from '@tanstack/react-query';
import { apiFetch, endpoints } from '@/lib/api';
import { normalizeCatalogImageUrl } from '@/lib/media';
import type { PhoneCoverCatalog } from '@/lib/phoneCoverCatalog';

export const PHONE_COVER_CATALOG_QUERY_KEY = ['phone-cover-catalog'] as const;

export const usePhoneCoverCatalog = (enabled = true) =>
  useQuery<PhoneCoverCatalog, Error>({
    queryKey: PHONE_COVER_CATALOG_QUERY_KEY,
    queryFn: async () => {
      const catalog = await apiFetch<PhoneCoverCatalog>(endpoints.phoneCover.catalog, { skipAuth: true });
      return {
        ...catalog,
        products: catalog.products.map((product) => ({
          ...product,
          images: Array.isArray(product.images) ? product.images.map(normalizeCatalogImageUrl) : [],
          preview_image_url: product.preview_image_url && normalizeCatalogImageUrl(product.preview_image_url),
        })),
      };
    },
    enabled,
    staleTime: 5 * 60 * 1000,
  });

