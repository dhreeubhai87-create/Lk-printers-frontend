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
import { RateSection, PresslineSection } from "../shared/rate-and-pressline";
import { Section, OptionPill, Row, FullProductDetails } from "../shared/common-ui";
import { VisitingCardPreviewGallery } from "../shared/visiting-card-preview-gallery";
import { B2BFileSelector, getSpecsBySlug } from "../shared/b2b-file-selector";
import { createDirectOrder, safeLocalStorageGet, showOrderSuccessModal } from "../shared/order-utils";

function GenericVisitingCardCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const minQtyMatch = product.subcategory?.match(/Qty\.\s*([\d,]+)/i);
  const minQty = minQtyMatch ? parseInt(minQtyMatch[1].replace(/,/g, ''), 10) : 100;
  const [quantity, setQuantity] = useState(minQty);

  const [privacyPacking, setPrivacyPacking] = useState("Not Required");
  const [serviceOption, setServiceOption] = useState("Normal Service (3 Days)");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const isAllOptionsSelected = useMemo(() => {
    return Number(quantity) >= minQty;
  }, [quantity, minQty]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: (product.sizes || [])[0]?.id || "",
      paperId: (product.paper_types || [])[0]?.id || "",
      colorId: (product.color_options || [])[0]?.id || "",
      finishingIds: [],
      quantity: Number(quantity) || 1,
      express: false
    });
  }, [product, quantity]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please fill in all options");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      name: orderName,
      privacy: privacyPacking,
      pressline,
    });
  };

  return (
    <div className="lk-product-page min-h-dvh bg-white flex flex-col font-sans">
      <SiteHeader />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-[1100px]">
        <Link
          to="/category/$slug"
          params={{ slug: product.category_slug }}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black mb-8 border-b pb-4 w-full"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Category
        </Link>

        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} />

            <div className="w-full">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* RIGHT: Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-lg font-bold bg-gray-100 p-3 text-center text-blue-800 border border-gray-200 uppercase">
              ADD ORDER
            </h1>

            <div className="space-y-5 text-sm">
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Order Name</label>
                <Input
                  placeholder="यहाँ अपने कस्टमर का नाम टाइप करें..."
                  value={orderName}
                  onChange={e => setOrderName(e.target.value)}
                  className="rounded-none border-gray-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">Quantity</label>
                <div>
                  <input
                    type="number"
                    min={minQty}
                    value={quantity}
                    onChange={e => setQuantity(e.target.value as any)}
                    onBlur={() => {
                      const val = Number(quantity);
                      if (isNaN(val) || val < minQty) {
                        setQuantity(minQty);
                      }
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[120px] bg-white outline-none"
                  />
                  <span className="text-[11px] text-gray-500 block mt-1">(Min Qty. : {minQty})</span>
                </div>
              </div>



              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="generic_privacy" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="generic_privacy" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
              />

              {/* Rate / Pricing Section */}
              <RateSection
                breakdown={breakdown}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              {/* Pressline */}
              <PresslineSection
                pressline={pressline}
                setPressline={setPressline}
                giftItemText="(Card Holder)"
              />

              <div className="mt-6 w-full space-y-4">
                <Button
                  variant="outline"
                  onClick={handleBuyNow}
                  disabled={!isAllOptionsSelected}
                  className={`w-full rounded-md py-6 font-bold text-[16px] tracking-wide border-2 transition-all ${
                    isAllOptionsSelected
                      ? "border-[#007bff] text-[#007bff] hover:bg-blue-50 cursor-pointer shadow-sm"
                      : "border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed"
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
export { GenericVisitingCardCustomizer };
