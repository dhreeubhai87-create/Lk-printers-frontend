import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { ArrowLeft, Search, Sparkles, Filter, Package, ChevronRight, Layers } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Category, Product } from "@/lib/types";
import { FALLBACK_PRODUCTS, HARDCODED_CATEGORIES } from "@/lib/fallback-data";


export const Route = createFileRoute("/category/$slug")({
  component: CategoryPage,
});

// Helper to extract the (QTY...) part from subcategory
function parseSubcategory(subcat: string) {
  const match = subcat.match(/^(.*?)\s*(\(.*?\))?$/i);
  if (match) {
    return {
      title: match[1].trim(),
      qty: match[2]?.trim() || "",
    };
  }
  return { title: subcat.trim(), qty: "" };
}

// Product details block shown BELOW the colored card
function ProductDetailsBlock({ p, themeColor }: { p: Product; themeColor: string }) {
  const d = p.product_details;
  if (!d) return null;

  const blueColor = "#0066cc";
  const detailColor = p.theme_color || "#0066cc";

  const renderDetail = (label: string | null, value: string | undefined, color: string) => {
    if (!value || value === "Not Available") return null;
    return (
      <div style={{ color }} className="leading-tight">
        {label && <span className="opacity-100 font-semibold">{label} </span>}
        {value}
      </div>
    );
  };

  return (
    <div className="w-full text-[13px] sm:text-[14px] text-center space-y-[4px] mt-4 px-2" style={{ fontFamily: "Arial, sans-serif" }}>
      {renderDetail("Product Code:", d.code, blueColor)}
      <div className="h-[1px] w-8 bg-gray-100 mx-auto my-2" />
      {renderDetail(null, d.lamination, detailColor)}
      <div className="pt-1">
        {renderDetail("Production Time:", d.production_time, blueColor)}
      </div>
    </div>
  );
}

function CategoryPage() {
  const { slug } = Route.useParams();

  // Find fallback category and products synchronously for instant rendering
  const initialCategory = useMemo(() => {
    return (HARDCODED_CATEGORIES.find((c) => c.slug === slug) as unknown as Category) || null;
  }, [slug]);

  const initialProducts = useMemo(() => {
    return FALLBACK_PRODUCTS.filter((p) => p.category_slug === slug);
  }, [slug]);

  const [category, setCategory] = useState<Category | null>(initialCategory);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(!initialCategory);
  const [notFoundFlag, setNotFoundFlag] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  // Subcategory filter & search state
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    setSelectedSubcategory("all");
    setSearchQuery("");
    if (initialCategory) {
      setCategory(initialCategory);
      setProducts(initialProducts);
      setLoading(false);
    } else {
      setCategory(null);
      setProducts([]);
      setLoading(true);
    }

    (async () => {
      setPageError(null);
      setNotFoundFlag(false);

      let categoryData: Category | null = null;
      let dbProducts: Product[] = [];
      let supabaseError: string | null = null;

      try {
        const [catRes, prodRes] = await Promise.all([
          supabase.from("categories").select("*").eq("slug", slug).maybeSingle(),
          supabase.from("products").select("*").eq("category_slug", slug),
        ]);

        if (catRes.error || prodRes.error) {
          const errorMessage = catRes.error?.message || prodRes.error?.message || "Unknown Supabase error";
          supabaseError = `Supabase query failed: ${errorMessage}`;
          console.warn("Supabase load issue:", catRes.error || prodRes.error);
        } else {
          categoryData = catRes.data as Category;
          dbProducts = (prodRes.data ?? []) as unknown as Product[];
        }
      } catch (error) {
        supabaseError = error instanceof Error ? error.message : String(error);
        console.warn("Supabase request failed:", error);
      }

      if (!categoryData) {
        const fallbackCat = HARDCODED_CATEGORIES.find((c) => c.slug === slug);
        if (fallbackCat) {
          categoryData = fallbackCat as unknown as Category;
        }
      }

      const localProducts = FALLBACK_PRODUCTS.filter((p) => p.category_slug === slug);
      const selectedProducts = localProducts.length > 0 ? localProducts : dbProducts;

      if (!categoryData) {
        setNotFoundFlag(true);
        setCategory(null);
        setProducts([]);
        if (supabaseError) {
          setPageError(`Unable to load category data. ${supabaseError}`);
        }
      } else {
        setCategory(categoryData);
        setProducts(selectedProducts);
      }

      setLoading(false);
    })();
  }, [slug, initialCategory, initialProducts]);

  // Extract all unique subcategories for navigation pills
  const subcategoriesList = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.subcategory) set.add(p.subcategory);
    });
    return Array.from(set);
  }, [products]);

  // Filtered products based on search & selected subcategory
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSubcat =
        selectedSubcategory === "all" || p.subcategory === selectedSubcategory;
      const matchesSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.product_details?.code && p.product_details.code.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesSubcat && matchesSearch;
    });
  }, [products, selectedSubcategory, searchQuery]);

  const groupedProducts = useMemo(() => {
    const groups: { [key: string]: Product[] } = {};
    filteredProducts.forEach((p) => {
      const key = p.subcategory || "default";
      if (!groups[key]) groups[key] = [];
      groups[key].push(p);
    });
    return groups;
  }, [filteredProducts]);

  // Shared product card renderer
  function ProductCard({ p, themeColor }: { p: Product; themeColor: string }) {
    const bgColor = p.theme_color || themeColor || "#003366";
    const gradient = `linear-gradient(135deg, ${bgColor}, ${bgColor}ee)`;

    return (
      <Link
        key={p.id}
        to="/product/$slug"
        params={{ slug: p.slug }}
        className="flex flex-col items-center group relative w-[280px] max-w-full transition-all duration-300 hover:scale-[1.03]"
      >
        {p.coming_soon && (
          <div className="absolute -top-1 -right-2 z-10 w-24 h-24 overflow-hidden pointer-events-none">
            <div className="absolute top-[20px] -right-[24px] bg-red-600 text-white text-[10px] font-bold py-0.5 px-8 rotate-45 shadow-sm text-center w-[120px]">
              Coming Soon
            </div>
          </div>
        )}
        {p.is_new && (
          <div className="absolute -top-1 -right-2 z-10 w-24 h-24 overflow-hidden pointer-events-none">
            <div className="absolute top-[20px] -right-[24px] bg-red-600 text-white text-[10px] font-bold py-0.5 px-8 rotate-45 shadow-sm text-center w-[120px]">
              NEW
            </div>
          </div>
        )}

        {/* Colored name card */}
        <div
          className="w-full p-[3px] bg-white mb-0 shadow-md group-hover:shadow-xl transition-shadow duration-300 rounded-sm border"
          style={{ borderColor: bgColor }}
        >
          <div
            className="w-full h-full flex flex-col items-center justify-center text-white p-2 min-h-[140px] rounded-xs"
            style={{ background: gradient }}
          >
            <div className="w-full h-full flex flex-col items-center justify-center border-2 border-white/90 p-4 min-h-[120px] rounded-xs">
              <h3
                className="text-[17px] sm:text-[19px] font-bold text-center leading-tight tracking-wider uppercase drop-shadow-md whitespace-pre-line"
                style={{ fontFamily: "Arial, sans-serif" }}
              >
                {p.name}
              </h3>
            </div>
          </div>
        </div>

        {/* Details below the card */}
        <ProductDetailsBlock p={p} themeColor={bgColor} />
      </Link>
    );
  }

  return (
    <div className="min-h-dvh bg-white flex flex-col font-sans">
      <SiteHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 py-6 md:py-8 max-w-7xl">
        {/* Breadcrumb navigation */}
        <div className="flex items-center justify-between border-b pb-4 mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">
            {products.length} Products Available
          </span>
        </div>

        {pageError ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center mb-8">
            <h1 className="text-3xl font-bold text-red-700 mb-3">Something went wrong</h1>
            <p className="text-sm text-red-600 mb-4">Unable to load this category right now.</p>
            <p className="text-xs text-red-500 opacity-90 break-words">{pageError}</p>
          </div>
        ) : null}

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-12 bg-gray-100 rounded-xl w-1/3" />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 bg-gray-100 rounded-2xl" />
              ))}
            </div>
          </div>
        ) : notFoundFlag || !category ? (
          <div className="text-center py-20">
            <h1 className="text-3xl font-bold mb-2">Category not found</h1>
            <Link to="/" className="text-blue-600 hover:underline">
              Go home
            </Link>
          </div>
        ) : (
          <div className="space-y-8">


            {/* Products Grouped by Subcategory */}
            {Object.keys(groupedProducts).length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-3xl border border-dashed">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-gray-800">No products found</h3>
                <p className="text-sm text-gray-500 mt-1">Try clearing your search query or selecting another subcategory.</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedSubcategory("all");
                    setSearchQuery("");
                  }}
                  className="mt-4 rounded-xl"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="space-y-14">
                {Object.entries(groupedProducts).map(([subcat, prods]) => {
                  const themeColor = prods[0]?.theme_color || "#003366";
                  const { title, qty } = parseSubcategory(subcat);

                  return (
                    <section key={subcat} className="space-y-6">
                      <div className="flex items-center justify-between border-b pb-3">
                        <h2
                          className="text-2xl sm:text-3xl font-bold flex items-baseline gap-2.5"
                          style={{ color: themeColor, fontFamily: "Arial, sans-serif" }}
                        >
                          <span>{subcat === "default" ? category.name : title}</span>
                          {qty && <span className="text-base sm:text-lg font-medium opacity-80">{qty}</span>}
                        </h2>
                        <Badge variant="outline" className="text-xs font-semibold">
                          {prods.length} {prods.length === 1 ? "Option" : "Options"}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-8 items-start">
                        {prods.map((p) => (
                          <ProductCard key={p.id} p={p} themeColor={themeColor} />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
