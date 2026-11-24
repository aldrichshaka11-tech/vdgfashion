'use client';

// Put this file at:
// frontend/src/app/collections/[category]/[slug]/page.js
//
// Opens a shared product link such as /collections/all/<product-slug>.
// While the product list is loading it shows a loading screen (instead of "No products found"),
// and if the product can't be found it sends the visitor to the normal catalog.

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '../../../context/StoreContext';
import CatalogPageLayout from '../../../components/CatalogPageLayout';

export default function ProductLinkPage() {
  const params = useParams();
  const router = useRouter();
  const { products, selectedProduct, setSelectedProduct } = useStore();

  const [notFound, setNotFound] = useState(false);
  const alreadyOpened = useRef(false); // open the product only once per visit
  const wasShown = useRef(false);      // true once the product has actually appeared

  // 1. When products finish loading, find the one in the URL and open it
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
    } else {
      setNotFound(true);
    }
  }, [products, params.slug, setSelectedProduct]);

  // 2. Stop waiting after 60 seconds if the server never answers
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!alreadyOpened.current) setNotFound(true);
    }, 60000);
    return () => clearTimeout(timer);
  }, []);

  // 3. "Back to catalog" (or a product that can't be found) goes to the normal catalog URL
  useEffect(() => {
    if (selectedProduct) {
      wasShown.current = true;
    } else if (wasShown.current || notFound) {
      router.replace('/collections');
    }
  }, [selectedProduct, notFound, router]);

  // Waiting for the product list: show a loading screen, not an empty catalog
  if (!selectedProduct && !notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-rose-600" />
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  return (
    <CatalogPageLayout
      title="Collections"
      subtitle="Seasonal edits and curated collections for every style."
      type="all"
    />
  );
}
