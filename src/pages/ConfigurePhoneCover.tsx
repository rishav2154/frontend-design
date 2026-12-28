import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Smartphone } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { PhoneCoverCustomizer } from '@/components/phone-cover-editor/PhoneCoverCustomizer';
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
        <div className="mx-auto max-w-6xl">
          <Link
            to={backHref}
            className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Change selected cover
          </Link>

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
              <motion.header
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid gap-4 pb-5 pt-2 sm:grid-cols-[1fr_auto] sm:items-center sm:pb-7 sm:pt-4"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Step 2 · Configure</p>
                  <h1 className="mt-1 text-3xl font-bold tracking-tight md:text-4xl">Confirm your device</h1>
                </div>

                <ol className="relative isolate grid grid-cols-3 text-center text-xs sm:w-[320px] lg:w-96">
                  <li className="text-muted-foreground after:absolute after:left-[16.67%] after:right-1/2 after:top-3.5 after:-z-10 after:h-0.5 after:bg-gold">
                    <span className="mx-auto mb-1.5 grid h-7 w-7 place-items-center rounded-full bg-foreground text-background"><Check className="h-4 w-4" aria-hidden="true" /></span>
                    Cover chosen
                  </li>
                  <li aria-current="step" className="font-semibold after:absolute after:left-1/2 after:right-[16.67%] after:top-3.5 after:-z-10 after:h-0.5 after:bg-border/60">
                    <span className="mx-auto mb-1.5 grid h-7 w-7 place-items-center rounded-full bg-gold font-bold text-[hsl(var(--palette-ink))]">2</span>
                    Select device
                  </li>
                  <li className="text-muted-foreground">
                    <span className="mx-auto mb-1.5 grid h-7 w-7 place-items-center rounded-full border bg-background">3</span>
                    Add to cart
                  </li>
                </ol>
              </motion.header>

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
