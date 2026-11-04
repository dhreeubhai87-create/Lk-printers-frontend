import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, useRef } from "react";
import { ArrowLeft, Upload, ShoppingCart, ShoppingBag, Zap, Truck, Check, FileText, Loader2, ShieldCheck, Info, Mail, Printer, Package, RefreshCw, XCircle, Sparkles, HelpCircle, Eye } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { calculatePrice, formatINR } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { FALLBACK_PRODUCTS } from "@/lib/fallback-data";
import { apiUploadArtwork, apiSaveOrder, saveOrder, generateInvoicePDF } from "@/lib/orders";
import { addToCart, CartItem } from "@/lib/cart";
import { Section, OptionPill, Row, FullProductDetails } from "../shared/common-ui";
import { VisitingCardPreviewGallery } from "../shared/visiting-card-preview-gallery";
import { B2BFileSelector, getSpecsBySlug } from "../shared/b2b-file-selector";
import { createDirectOrder, safeLocalStorageGet, showOrderSuccessModal } from "../shared/order-utils";
import { RateSection, PresslineSection } from "../shared/rate-and-pressline";

function PenCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState<number | string>(100);
  const [penType, setPenType] = useState("");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });
  const [pressline, setPressline] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const productOptions = useMemo(() => {
    const options: Array<{ id: string; label: string; sizeId: string; production: string }> = [];
    options.push({ id: "laser", label: "Laser Printed Pen", sizeId: "standard", production: "5 days" });
    options.push({ id: "single", label: "Single Color Printed Pen", sizeId: "standard", production: "8 - 10 days" });
    return options;
  }, []);

useEffect(() => {
  const current = productOptions.find((o) =>
    product.slug.includes(o.id)
  );

  const variantId = current?.id || productOptions[0]?.id || "";

  setSelectedVariantId(variantId);

  if (variantId === "single") {
    setQuantity(1000);
  } else if (variantId === "laser") {
    setQuantity("");
  }

  setOrderName("");
  setPressline("");
}, [product.id, productOptions]);

  const isAllOptionsSelected = Boolean(
    selectedVariantId &&
    Number(quantity) >= 1 &&
    ((selectedVariantId !== "laser" && selectedVariantId !== "single") || (penType && penType !== "--Select--"))
  );

  const selectedOption = useMemo(() => productOptions.find(o => o.id === selectedVariantId), [selectedVariantId, productOptions]);

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: "standard",
      paperId: product.paper_types[0]?.id || "",
      colorId: product.color_options[0]?.id || "",
      finishingIds: [],
      quantity: Number(quantity) || 1,
      express: false
    });
  }, [product, quantity]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      orderName,
      variant: selectedOption?.label,
      ...((selectedVariantId === "laser" || selectedVariantId === "single") && penType ? { "Pen Type": penType } : {}),
      pressline,
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  return (
    <div className="lk-product-page min-h-dvh bg-white flex flex-col font-sans text-sm">
      <SiteHeader />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-[1100px]">
        <Link
          to="/category/$slug"
          params={{ slug: product.category_slug }}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black mb-8 border-b pb-4 w-full font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Category
        </Link>

        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {/* LEFT: Product Description & Specialization */}
          <div className="flex flex-col space-y-10">
            <div className="w-full aspect-[4/3] bg-gray-50 border shadow-sm flex items-center justify-center overflow-hidden">
              {filePreview ? (
                <img src={filePreview} alt="Design preview" className="w-full h-full object-contain p-4" />
              ) : (
                <img src={product.images?.[0] || ""} alt={product.name} className="w-full h-full object-contain" />
              )}
            </div>

            <FullProductDetails product={product} />
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50">
              ADD ORDER
            </h1>

            <div className="space-y-5">
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Order Name</label>
                <Input
                  placeholder="यहाँ अपने कस्टमर का नाम टाइप करें जिससे आर्डर का स्टेटस चेक करने में आसानी होगी..."
                  value={orderName}
                  onChange={e => setOrderName(e.target.value)}
                  className="rounded-none border-gray-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800"
                  value={selectedVariantId}
                  onChange={(e) => {
                    const value = e.target.value;

                    setSelectedVariantId(value);

                    if (value === "single") {
                      setQuantity(1000);
                    } else if (value === "laser") {
                      setQuantity("");
                    }
                  }}                >
                  <option value="">--Select Product--</option>
                  {productOptions.map(o => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {selectedVariantId === "single" && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4 mt-4">
                  <label className="font-bold text-right text-gray-700">
                    Quantity
                  </label>

                  <Input
                    type="number"
                    min={1000}
                    step={1000}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    onBlur={() => {
                      let val = Number(quantity);

                      if (!val || val < 1000) {
                        val = 1000;
                      }

                      val = Math.ceil(val / 1000) * 1000;

                      setQuantity(String(val));
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none rounded-none"
                  />
                </div>
              )}

              {selectedVariantId === "laser" && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4 mt-4">
                  <label className="font-bold text-right text-gray-700">
                    Pen Type
                  </label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none rounded-none"
                    value={penType}
                    onChange={e => setPenType(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    {[101, 102, 103, 104, 105, 106, 107, 108, 109, 110].map(n => (
                      <option key={n} value={n.toString()}>{n}</option>
                    ))}
                  </select>
                </div>
              )}

              {selectedVariantId === "single" && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4 mt-4">
                  <label className="font-bold text-right text-gray-700">
                    Pen Type
                  </label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none rounded-none"
                    value={penType}
                    onChange={e => setPenType(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    {["001", "002", "005", "006", "007", "008", "009", "011", "013", "014"].map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              )}

              {selectedVariantId === "laser" && (
  <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4 mt-4">
    <label className="font-bold text-right text-gray-700">
      Qty.
    </label>

    <select
      className="border border-gray-300 p-2 w-full bg-white outline-none rounded-none"
      value={quantity}
      onChange={(e) => setQuantity(e.target.value)}
    >
      <option value="">--Select--</option>

      {[1, 2, 5, 10, 20, 30, 40, 50, 75, 100].map((n) => (
        <option key={n} value={n.toString()}>
          {n}
        </option>
      ))}
    </select>
  </div>
)}

              {selectedVariantId !== "laser" && selectedVariantId !== "single" && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4 mt-4">
                  <label className="font-bold text-right text-gray-700 leading-tight">
                    Quantity<br /><span className="text-[11px] text-gray-500 font-normal">(Min Qty. : {product.quantity_tiers[0]?.qty})</span>
                  </label>
                  <Input
                    type="number"
                    min={product.quantity_tiers[0]?.qty || 1}
                    step={1}
                    value={quantity}
                    onChange={e => setQuantity(e.target.value as any)}
                    onBlur={() => {
                      const minVal = product.quantity_tiers[0]?.qty || 1;
                      const val = Number(quantity);
                      if (isNaN(val) || val < minVal) {
                        setQuantity(typeof quantity === 'number' ? (minVal as any) : String(minVal));
                      }
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none rounded-none"
                  />
                </div>
              )}



              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
              />

              {/* Pricing */}
              <RateSection
                breakdown={breakdown}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              {/* Pressline */}
              <PresslineSection
                pressline={pressline}
                setPressline={setPressline}
                giftText="To be Printed on Free Gift (Card Holder)"
              />

              <div className="mt-6 w-full space-y-4">
                <Button
                  variant="outline"
                  onClick={handleBuyNow}
                  disabled={!isAllOptionsSelected}
                  className={`w-full rounded-md py-6 font-bold text-[16px] tracking-wide border-2 transition-all ${
                    isAllOptionsSelected
                      ? "border-[#007bff] text-[#007bff] hover:bg-blue-50 cursor-pointer shadow-sm"
                      : "border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
                  }`}
                >
                  BUY NOW
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

// ----------------------------------------------------------------------
// CUSTOM PAMPHLET & POSTER CONFIGURATOR

export { PenCustomizer };
