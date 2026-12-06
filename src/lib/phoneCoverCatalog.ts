export interface PhoneCoverBrand {
  id: string;
  name: string;
  slug?: string | null;
  description?: string | null;
  logo_url?: string | null;
  is_active?: boolean | number;
  sort_order?: number;
}

export interface PhoneCoverModel {
  id: string;
  brand_id: string;
  name: string;
  slug?: string | null;
  image_url?: string | null;
  release_year?: number | null;
  is_active?: boolean | number;
  sort_order?: number;
}

export interface PhoneCoverType {
  id: string;
  name: string;
  description?: string | null;
  price?: number;
  slug?: string | null;
  image_url?: string | null;
  is_active?: boolean | number;
  sort_order?: number;
}

export interface PhoneCoverProductModel {
  model_id: string;
  sku?: string | null;
  price_override?: number | null;
  stock_override?: number | null;
}

export interface PhoneCoverCatalogProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  original_price?: number | null;
  stock: number;
  is_active?: boolean;
  images: string[];
  tags: string[];
  customization_options?: {
    canAddText?: boolean;
    canAddImage?: boolean;
    allowText?: boolean;
    allowImage?: boolean;
  };
  cover_type_id?: string | null;
  cover_type_name?: string | null;
  preview_image_url?: string | null;
  requires_image?: boolean;
  is_featured?: boolean;
  sort_order?: number;
  models: PhoneCoverProductModel[];
  supported_model_ids: string[];
}

export interface PhoneCoverPageSettings {
  hero_badge: string;
  hero_title: string;
  hero_description: string;
  instructions_title: string;
  instructions_text: string;
  max_upload_mb: number;
  min_image_width: number;
  min_image_height: number;
  is_enabled: boolean;
}

export interface PhoneCoverCatalog {
  settings: PhoneCoverPageSettings;
  brands: PhoneCoverBrand[];
  models: PhoneCoverModel[];
  coverTypes: PhoneCoverType[];
  products: PhoneCoverCatalogProduct[];
}

const normalizeCatalogSearchText = (value: unknown): string =>
  String(value ?? '')
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export const getMatchingPhoneModels = (
  catalog: Pick<PhoneCoverCatalog, 'brands' | 'models'> | null | undefined,
  query: string,
): PhoneCoverModel[] => {
  const normalizedQuery = normalizeCatalogSearchText(query);
  if (!catalog || !normalizedQuery) return [];

  const queryTokens = normalizedQuery.split(' ').filter(Boolean);
  const compactQuery = normalizedQuery.replace(/\s+/g, '');
  const brandsById = new Map(catalog.brands.map((brand) => [brand.id, brand]));

  return catalog.models.filter((model) => {
    const brand = brandsById.get(model.brand_id);
    const searchableText = normalizeCatalogSearchText([
      brand?.name,
      brand?.slug,
      model.name,
      model.slug,
      model.release_year,
    ].filter(Boolean).join(' '));
    const compactSearchableText = searchableText.replace(/\s+/g, '');

    return (
      searchableText.includes(normalizedQuery) ||
      queryTokens.every((token) => searchableText.includes(token)) ||
      compactSearchableText.includes(compactQuery)
    );
  });
};

export const updatePhoneModelSelection = (
  options: PhoneCoverProductModel[],
  modelIds: string[],
  selected: boolean,
): PhoneCoverProductModel[] => {
  const targetIds = new Set(modelIds);
  if (!selected) return options.filter((option) => !targetIds.has(option.model_id));

  options.forEach((option) => targetIds.delete(option.model_id));
  if (targetIds.size === 0) return options;
  return [...options, ...Array.from(targetIds, (modelId) => ({ model_id: modelId }))];
};

export const phoneCoverSupportsAnyModel = (
  product: Pick<PhoneCoverCatalogProduct, 'supported_model_ids'>,
  modelIds: ReadonlySet<string>,
): boolean =>
  modelIds.size > 0 &&
  (
    product.supported_model_ids.length === 0 ||
    product.supported_model_ids.some((modelId) => modelIds.has(modelId))
  );

