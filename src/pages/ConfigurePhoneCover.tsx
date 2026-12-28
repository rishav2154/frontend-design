import { useEffect } from 'react';
import { Smartphone } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { PhoneCoverCustomizer } from '@/components/phone-cover-editor/PhoneCoverCustomizer';
import { ConfigurationProgress } from '@/components/phone-cover-editor/ConfigurationProgress';
import { Button } from '@/components/ui/button';
import { usePhoneCoverCatalog } from '@/hooks/usePhoneCoverCatalog';

const ConfigurePhoneCover = () => {
  const [searchParams] = useSearchParams();
  const { data: catalog, isLoading, isError, refetch } = usePhoneCoverCatalog();

  const productId = searchParams.get('product') || '';
  const selectedBrandId = searchParams.get('brand') || '';
  const selectedModelId = searchParams.get('model') || '';
  const selectedTypeId = searchParams.get('type') || '';
  const product = catalog?.products.find((entry) => entry.id === productId) || null;
  const effectiveModelId = selectedModelId || (
    product?.supported_model_ids.length === 1
      ? product.supported_model_ids[0]
      : ''
  );
  const selectedModel = catalog?.models.find((model) => model.id === effectiveModelId);
  const initialBrandId = selectedBrandId || selectedModel?.brand_id || '';

  const backParams = new URLSearchParams();
  if (selectedTypeId) backParams.set('type', selectedTypeId);
  if (selectedBrandId) backParams.set('brand', selectedBrandId);
  if (effectiveModelId) backParams.set('model', effectiveModelId);
  const backHref = `/customize-phone-cover${backParams.size ? `?${backParams.toString()}` : ''}`;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-dvh bg-background">
      <Navbar />
      <CartDrawer />

      <main id="main-content" className="px-3 pb-16 pt-20 sm:px-4 sm:pt-24 lg:px-8">
        <div className="mx-auto" style={{ maxWidth: 1320 }}>
          {isLoading ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="h-[460px] animate-pulse rounded-3xl bg-muted" />
              <div className="space-y-4">
                <div className="h-44 animate-pulse rounded-2xl bg-muted" />
                <div className="h-44 animate-pulse rounded-2xl bg-muted" />
              </div>
            </div>
          ) : isError ? (
            <div className="mt-8 rounded-3xl border border-destructive/30 bg-destructive/10 p-10 text-center">
              <p className="mb-4 text-muted-foreground">We could not load the selected phone cover.</p>
              <Button variant="outline" onClick={() => refetch()}>Try again</Button>
            </div>
          ) : !product ? (
            <div className="mt-8 rounded-3xl border bg-card p-10 text-center">
              <Smartphone className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
              <h1 className="text-xl font-semibold">Select a phone cover first</h1>
              <p className="mt-2 text-sm text-muted-foreground">Choose a cover before configuring your phone model.</p>
              <Button asChild className="mt-5">
                <Link to="/customize-phone-cover">Browse phone covers</Link>
              </Button>
            </div>
          ) : catalog?.settings.is_enabled === false ? (
            <div className="mt-8 rounded-3xl border bg-card p-10 text-center">
              <h1 className="text-xl font-semibold">Phone-cover customisation is temporarily unavailable</h1>
            </div>
          ) : (
            <>
              <ConfigurationProgress backHref={backHref} />
              <PhoneCoverCustomizer
                product={product}
                initialBrandId={initialBrandId}
                initialModelId={effectiveModelId}
                settings={catalog?.settings}
              />
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ConfigurePhoneCover;
