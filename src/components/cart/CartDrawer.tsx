import { lazy, Suspense, useEffect, useState } from 'react';
import { useCartStore } from '@/store/cartStore';

const CartDrawerContent = lazy(() => import('./CartDrawerContent'));

export const CartDrawer = () => {
  const isOpen = useCartStore((state) => state.isOpen);
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (isOpen) setHasOpened(true);
  }, [isOpen]);

  if (!isOpen && !hasOpened) return null;

  return (
    <Suspense fallback={null}>
      <CartDrawerContent />
    </Suspense>
  );
};
