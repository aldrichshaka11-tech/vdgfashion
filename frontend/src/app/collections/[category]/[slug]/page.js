'use client';

import { useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '../../../context/StoreContext';
import CatalogPageLayout from '../../../components/CatalogPageLayout';

export default function ProductLinkPage() {
  const params = useParams();
  const router = useRouter();
  const { products, selectedProduct, setSelectedProduct } = useStore();

  const alreadyOpened = useRef(false);
  const wasShown = useRef(false);

  // When products finish loading, find the one in the URL and open it
  useEffect(() => {
    if (alreadyOpened.current) return;
    if (!products || products.length === 0) return;

    const key = decodeURIComponent(String(params.slug || ''));
    const found =
      products.find((p) => p.slug === key) ||
      products.find((p) => String(p.id) === key);

    if (found) {
      alreadyOpened.current = true;
      setSelectedProduct(found);
    }
  }, [products, params.slug, setSelectedProduct]);

  // "Back to catalog" moves the customer to the normal catalog URL
  useEffect(() => {
    if (selectedProduct) {
      wasShown.current = true;
    } else if (wasShown.current) {
      router.replace('/collections');
    }
  }, [selectedProduct, router]);

  return (
    <CatalogPageLayout
      title="Collections"
      subtitle="Seasonal edits and curated collections for every style."
      type="all"
    />
  );
}
