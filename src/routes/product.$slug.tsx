import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Loader2, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import type { Product } from "@/lib/types";
import { FALLBACK_PRODUCTS } from "@/lib/fallback-data";
import { UnifiedProductDesignStyles } from "@/components/customizers/shared/styles";
import { CustomizerRegistry } from "@/components/customizers/customizer-registry";

export const Route = createFileRoute("/product/$slug")({
  component: ProductRoute,
});

function ProductRoute() {
  return (
    <>
      <UnifiedProductDesignStyles />
      <ProductPage />
    </>
  );
}

function ProductPage() {
  const { slug } = Route.useParams();

  // Find fallback product synchronously for instant rendering
  const initialProduct = useMemo(() => {
    return FALLBACK_PRODUCTS.find((fp) => fp.slug === slug) || null;
  }, [slug]);

  const [product, setProduct] = useState<Product | null>(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProduct) {
      setProduct(initialProduct);
      setLoadError(null);
      setLoading(false);
      return;
    }

    (async () => {
      setLoading(true);
      setLoadError(null);

      try {
        const { data, error } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
        if (error) throw error;

        const p = data as unknown as Product;
        if (p) {
          setProduct(p);
        } else {
          setProduct(null);
          setLoadError("Product not found.");
        }
      } catch (error) {
        console.error("Product load failed:", error);
        setLoadError(error instanceof Error ? error.message : String(error));
        setProduct(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug, initialProduct]);

  if (loading) {
    return (
      <div className="lk-product-page min-h-dvh bg-background flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="lk-product-page min-h-dvh bg-background flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-center px-6">
          <div className="rounded-3xl border border-red-200 bg-red-50 p-10 max-w-xl w-full">
            <h1 className="text-3xl font-bold text-red-700 mb-4">Unable to load product</h1>
            <p className="text-sm text-red-600 mb-6">There was a problem fetching this product. Please check your connection or try again later.</p>
            <p className="text-xs text-red-500 opacity-90 break-words mb-6">{loadError}</p>
            <Link to="/" className="text-primary hover:underline">Go back to home</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="lk-product-page min-h-dvh bg-background flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center text-center">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2">Product not found</h1>
            <Link to="/" className="text-primary hover:underline">Go home</Link>
          </div>
        </div>
      </div>
    );
  }

  return <CustomizerRegistry product={product} />;
}
