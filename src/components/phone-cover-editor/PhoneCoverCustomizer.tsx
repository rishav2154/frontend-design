import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Upload, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/store/cartStore';
import { useToast } from '@/hooks/use-toast';
import { apiFetch, apiUpload, endpoints } from '@/lib/api';
import productPhoneFallback from '@/assets/product-phone.webp';
import type {
  PhoneCoverBrand,
  PhoneCoverCatalogProduct,
  PhoneCoverModel,
  PhoneCoverPageSettings,
  PhoneCoverType,
} from '@/lib/phoneCoverCatalog';
import { ProductGallery } from './ProductGallery';
import { ProductDetailsAccordion } from './ProductDetailsAccordion';
import { ProductInformation } from './ProductInformation';
import { DeviceSelector } from './DeviceSelector';
import { CaseTypeSelector } from './CaseTypeSelector';
import { OrderNotes } from './OrderNotes';
import { OrderSummary } from './OrderSummary';
import { MobileCheckoutBar } from './MobileCheckoutBar';
import './phone-cover-configure.css';

interface PhoneCoverCustomizerProps {
  product?: PhoneCoverCatalogProduct | null;
  initialBrandId?: string;
  initialModelId?: string;
  settings?: PhoneCoverPageSettings;
}

export function PhoneCoverCustomizer({
  product,
  initialBrandId = '',
  initialModelId = '',
  settings,
}: PhoneCoverCustomizerProps) {
  const [uploading, setUploading] = useState(false);
  const [brands, setBrands] = useState<PhoneCoverBrand[]>([]);
  const [models, setModels] = useState<PhoneCoverModel[]>([]);
  const [coverTypes, setCoverTypes] = useState<PhoneCoverType[]>([]);
  const [selectedBrand, setSelectedBrand] = useState(initialBrandId);
  const [selectedModel, setSelectedModel] = useState(initialModelId);
  const [selectedCoverType, setSelectedCoverType] = useState(product?.cover_type_id || '');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loadingModels, setLoadingModels] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const { toast } = useToast();

  useEffect(() => {
    apiFetch<PhoneCoverBrand[]>(endpoints.phoneCover.brands)
      .then(setBrands)
      .catch(() => toast({ title: 'Failed to load phone brands', variant: 'destructive' }));
  }, [toast]);

  useEffect(() => {
    if (initialBrandId) setSelectedBrand(initialBrandId);
    if (initialModelId) setSelectedModel(initialModelId);
  }, [initialBrandId, initialModelId]);

  useEffect(() => {
    setSelectedCoverType(product?.cover_type_id || '');
    setUploadedImage(null);
    setSpecialInstructions('');
  }, [product?.id, product?.cover_type_id]);

  useEffect(() => {
    if (!selectedBrand) {
      setModels([]);
      setSelectedModel('');
      setCoverTypes([]);
      setSelectedCoverType('');
      return;
    }

    setLoadingModels(true);
    apiFetch<PhoneCoverModel[]>(endpoints.phoneCover.models, { args: [selectedBrand] })
      .then((modelRows) => {
        const supportedIds = new Set(product?.supported_model_ids || []);
        const compatibleRows = supportedIds.size
          ? modelRows.filter((model) => supportedIds.has(model.id))
          : modelRows;
        setModels(compatibleRows);
        setSelectedModel((current) => {
          const preferred = initialModelId || current;
          return compatibleRows.some((model) => model.id === preferred) ? preferred : '';
        });
        setSelectedCoverType('');
      })
      .catch(() => {
        setModels([]);
        toast({ title: 'Failed to load phone models', variant: 'destructive' });
      })
      .finally(() => setLoadingModels(false));
  }, [initialModelId, product, selectedBrand, toast]);

  useEffect(() => {
    if (!selectedModel) {
      setCoverTypes([]);
      setSelectedCoverType('');
      return;
    }

    apiFetch<PhoneCoverType[]>(endpoints.phoneCover.coverTypes, { args: [selectedModel] })
      .then((rows) => {
        let compatibleRows = product?.cover_type_id
          ? rows.filter((cover) => cover.id === product.cover_type_id)
          : rows;
        if (product?.cover_type_id && compatibleRows.length === 0) {
          compatibleRows = [{
            id: product.cover_type_id,
            name: product.cover_type_name || 'Phone Cover',
            price: product.price,
          }];
        }
        setCoverTypes(compatibleRows);
        setSelectedCoverType(
          compatibleRows.some((cover) => cover.id === product?.cover_type_id)
            ? product?.cover_type_id || ''
            : compatibleRows.length === 1
              ? compatibleRows[0].id
              : '',
        );
      })
      .catch(() => {
        setCoverTypes([]);
        toast({ title: 'Failed to load compatible case types', variant: 'destructive' });
      });
  }, [product, selectedModel, toast]);

  const selectedBrandData = brands.find((brand) => brand.id === selectedBrand);
  const selectedModelData = models.find((model) => model.id === selectedModel);
  const selectedCoverData = coverTypes.find((cover) => cover.id === selectedCoverType);
  const selectedProductModel = product?.models.find((model) => model.model_id === selectedModel);
  const selectedPrice = Number(
    selectedProductModel?.price_override ?? product?.price ?? selectedCoverData?.price ?? 0,
  );
  const availableStock = Number(
    selectedProductModel?.stock_override ?? product?.stock ?? 1,
  );

  const allowsImage =
    product?.customization_options?.canAddImage ??
    product?.customization_options?.allowImage ??
    true;
  const requiresImage = allowsImage && (product?.requires_image ?? true);
  const instructionStep = allowsImage ? 4 : 3;

  // Derived content
  const [intro, ...detailFragments] = (product?.description ?? '')
    .trim()
    .replace(/([a-z][.!?,]["”]?)(?=[A-Z][a-z])/g, '$1 ')
    .split(/\r?\n\s*|(?<=[.!?]["”]?) +(?=[A-Z])/);
  const highlights = detailFragments.map((d) => d.trim()).filter(Boolean);

  const category = (product?.cover_type_name || product?.tags?.[0] || 'Phone cover').toUpperCase();
  const subtitle = product?.tags?.[0]
    ? product.tags[0].charAt(0).toUpperCase() + product.tags[0].slice(1)
    : product?.cover_type_name
      ? `${product.cover_type_name} phone cover`
      : 'Custom phone cover';

  const galleryImages = (() => {
    const base = new Set<string>();
    if (uploadedImage) base.add(uploadedImage);
    if (product?.preview_image_url) base.add(product.preview_image_url);
    (product?.images || []).forEach((img) => img && base.add(img));
    return Array.from(base);
  })();

  const accordionDetails = (() => {
    const list: { label: string; value: string }[] = [];
    if (product?.cover_type_name) {
      list.push({ label: 'Cover type', value: product.cover_type_name });
    }
    if (product?.supported_model_ids?.length) {
      list.push({ label: 'Compatible phones', value: `${product.supported_model_ids.length} model${product.supported_model_ids.length === 1 ? '' : 's'}` });
    }
    if (selectedProductModel?.sku) {
      list.push({ label: 'SKU', value: selectedProductModel.sku });
    }
    return list;
  })();

  const handleImageUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const maxUploadMb = settings?.max_upload_mb || 10;
    if (file.size > maxUploadMb * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: `Please upload an image under ${maxUploadMb}MB`,
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const data = await apiUpload<{ imageUrl: string }>(endpoints.upload, formData);
      setUploadedImage(data.imageUrl);
      toast({ title: 'Image uploaded', description: 'Your preview is ready.' });
    } catch (error: unknown) {
      toast({
        title: 'Upload failed',
        description: error instanceof Error && error.message ? error.message : 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }, [settings?.max_upload_mb, toast]);

  const removeImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const addSelectedToCart = () => {
    if (!selectedBrand || !selectedModel || !selectedCoverType) {
      toast({
        title: 'Complete your phone details',
        description: 'Select the brand, model, and compatible case type.',
        variant: 'destructive',
      });
      return false;
    }
    if (requiresImage && !uploadedImage) {
      toast({
        title: 'Upload your design',
        description: 'This product requires an image before it can be added to the cart.',
        variant: 'destructive',
      });
      return false;
    }
    if (availableStock <= 0) {
      toast({
        title: 'Out of stock',
        description: 'This cover is not available for the selected model.',
        variant: 'destructive',
      });
      return false;
    }

    const summary = `${selectedBrandData?.name} ${selectedModelData?.name} · ${selectedCoverData?.name}`;
    addItem({
      productId: product?.id || 'customize-phone-cover',
      name: product?.name || 'Custom Phone Cover',
      price: selectedPrice,
      quantity: 1,
      image: uploadedImage || product?.preview_image_url || product?.images?.[0] || productPhoneFallback,
      customization: {
        text: summary,
        imageUrl: uploadedImage || undefined,
        ...(product ? {} : { color: selectedCoverType }),
        brand: selectedBrandData?.name,
        brandId: selectedBrand,
        model: selectedModelData?.name,
        modelId: selectedModel,
        coverType: selectedCoverData?.name,
        coverTypeId: selectedCoverType,
        specialInstructions: specialInstructions.trim() || undefined,
      },
    });
    return true;
  };

  const handleAddToCart = () => {
    if (!addSelectedToCart()) return;
    setShowSuccess(true);
    window.setTimeout(() => {
      setShowSuccess(false);
      openCart();
    }, 900);
  };

  const handleOrderNow = () => {
    if (!addSelectedToCart()) return;
    navigate('/checkout');
  };

  const isComplete = Boolean(
    selectedBrand &&
    selectedModel &&
    selectedCoverType &&
    (!requiresImage || uploadedImage) &&
    availableStock > 0,
  );

  const completionHint = !selectedBrand
    ? 'Select your phone brand to begin.'
    : !selectedModel
      ? 'Select your phone model.'
      : !selectedCoverType
        ? 'Choose a compatible case type.'
        : requiresImage && !uploadedImage
          ? 'Upload your design to continue.'
          : availableStock <= 0
            ? 'This combination is currently unavailable.'
            : 'Everything looks good.';

  const summaryLine = [
    selectedBrandData?.name,
    selectedModelData?.name,
    selectedCoverData?.name || product?.cover_type_name,
  ].filter(Boolean).join(' · ');

  const brandOptions = brands.map((b) => ({ value: b.id, label: b.name }));
  const modelOptions = models.map((m) => ({ value: m.id, label: m.name }));

  return (
    <div className="pc-config">
      <div className="pc-shell">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="pc-grid"
        >
          <div className="pc-box pc-cover-panel min-w-0">
            <ProductGallery images={galleryImages} alt={product?.name || 'Phone cover'} />
            <ProductDetailsAccordion
              description={intro}
              highlights={highlights}
              details={accordionDetails}
            />
          </div>

          {/* Right column — info + configuration boxes */}
          <div className="min-w-0">
            <ProductInformation
              category={category}
              title={product?.name || 'Custom Phone Cover'}
              subtitle={subtitle}
            />

            <DeviceSelector
              brands={brandOptions}
              models={modelOptions}
              selectedBrand={selectedBrand}
              selectedModel={selectedModel}
              onBrandChange={(value) => {
                setSelectedBrand(value);
                setSelectedModel('');
                setSelectedCoverType('');
              }}
              onModelChange={setSelectedModel}
              loadingModels={loadingModels}
            />

            <CaseTypeSelector
              coverTypes={coverTypes}
              selectedCoverType={selectedCoverType}
              onSelect={setSelectedCoverType}
              productPrice={product?.price ?? 0}
              disabled={!selectedModel}
              selectedModelName={selectedModelData?.name}
            />

            {allowsImage && (
              <section className={`pc-box ${!selectedModel ? 'opacity-50 pointer-events-none' : ''}`} aria-labelledby="upload-heading">
                <div className="pc-box-header">
                  <span className="pc-box-number" aria-hidden="true">3</span>
                  <div>
                    <h2 id="upload-heading" className="pc-box-title">
                      Upload your design {requiresImage ? '' : <span className="font-normal text-[var(--pc-copy)]">(optional)</span>}
                    </h2>
                    <p className="pc-box-sub">Use a clear, high-resolution JPG or PNG.</p>
                  </div>
                </div>

                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                <div className="pc-upload-wrap">
                  {uploadedImage ? (
                    <div className="pc-upload-preview">
                      <img src={uploadedImage} alt="Uploaded design" />
                      <div className="pc-upload-actions">
                        <button type="button" className="pc-btn pc-btn-outline" style={{ height: '2.25rem', padding: '0 0.85rem', fontSize: '0.78rem' }} onClick={() => fileInputRef.current?.click()}>
                          <Upload className="h-3.5 w-3.5" /> Change
                        </button>
                        <button type="button" className="pc-btn pc-btn-solid" style={{ height: '2.25rem', width: '2.25rem', padding: 0 }} onClick={removeImage} aria-label="Remove uploaded image">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" className="pc-upload-btn" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                      {uploading ? (
                        <Sparkles className="mx-auto mb-2 h-8 w-8 animate-pulse text-[var(--pc-honey)]" />
                      ) : (
                        <Upload className="mx-auto mb-2 h-8 w-8 text-[var(--pc-copy)]" />
                      )}
                      <p className="font-semibold text-[var(--pc-ink)]">{uploading ? 'Uploading…' : 'Choose an image'}</p>
                      <p className="text-xs text-[var(--pc-copy)]">Up to {settings?.max_upload_mb || 10}MB</p>
                    </button>
                  )}
                  <p className="pc-upload-hint">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--pc-honey)]" />
                    {settings?.instructions_text || `Recommended size: ${settings?.min_image_width || 1200} × ${settings?.min_image_height || 1600}px.`}
                  </p>
                </div>
              </section>
            )}

            <OrderNotes
              value={specialInstructions}
              onChange={setSpecialInstructions}
              stepNumber={instructionStep}
            />

            <OrderSummary
              price={selectedPrice}
              summary={summaryLine}
              statusMessage={completionHint}
              isComplete={isComplete}
              showSuccess={showSuccess}
              onAddToCart={handleAddToCart}
              onOrderNow={handleOrderNow}
            />
          </div>
        </motion.div>
      </div>

      <MobileCheckoutBar
        price={selectedPrice}
        isComplete={isComplete}
        onOrderNow={handleOrderNow}
      />
    </div>
  );
}
