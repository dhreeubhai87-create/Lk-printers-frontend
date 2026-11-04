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

function MetalCardCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("METAL CARD");
  const [quantity, setQuantity] = useState("50");
  const [colorCount, setColorCount] = useState("--Select--");
  const [metalFinish, setMetalFinish] = useState("--Select--");
  const [serviceOption, setServiceOption] = useState("Normal Service (3 Days)");
  const [privacyPacking, setPrivacyPacking] = useState("Required");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const MIN_QTY = 50;

  const isAllOptionsSelected = useMemo(() => {
    return (
      colorCount !== "--Select--" &&
      colorCount !== "" &&
      metalFinish !== "--Select--" &&
      metalFinish !== "" &&
      Number(quantity) >= MIN_QTY
    );
  }, [colorCount, metalFinish, quantity]);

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
      sizeId: (product.sizes || [])[0]?.id || "standard",
      paperId: (product.paper_types || [])[0]?.id || "metal",
      colorId: (product.color_options || [])[0]?.id || "single",
      finishingIds: [],
      quantity: Number(quantity) || MIN_QTY,
      express: serviceOption.includes("Express")
    });
  }, [product, quantity, serviceOption]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      if (colorCount === "--Select--" || !colorCount) toast.error("Please select Color Count");
      else if (metalFinish === "--Select--" || !metalFinish) toast.error("Please select Metal Finish");
      else toast.error("Please fill in all options");
      return;
    }

    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || MIN_QTY, {
      name: orderName,
      variant: selectedVariant,
      colorCount,
      metalFinish,
      serviceOption,
      privacy: privacyPacking,
      fileOption,
      pressline
    });
  };

  return (
    <div className="lk-product-page min-h-dvh bg-white flex flex-col font-sans">
      <SiteHeader />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-[1100px]">
        <Link to="/category/$slug" params={{ slug: product.category_slug }} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black mb-8 border-b pb-4 w-full font-bold">
          <ArrowLeft className="w-4 h-4" /> Back to Category
        </Link>

        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {/* LEFT: Image Placeholder & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <div className="w-full max-w-[400px] aspect-[1.4] bg-gray-50 border-2 border-white flex flex-col items-center justify-center text-white p-2 shadow-sm mb-8 mx-auto overflow-hidden">
              {filePreview ? (
                <img src={filePreview} alt="Design preview" className="w-full h-full object-contain" />
              ) : (
                <div className="bg-gradient-to-t from-gray-800 to-black w-full h-full flex flex-col items-center justify-center space-y-1 p-4 text-center">
                  <div className="border border-white w-full h-full flex flex-col items-center justify-center space-y-1">
                    <h2 className="text-4xl sm:text-5xl font-bold font-sans tracking-widest uppercase text-white">METAL CARD</h2>
                    <div className="h-px w-24 bg-gradient-to-r from-transparent via-gold-500 to-transparent my-2" />
                    <p className="text-sm font-medium opacity-90 tracking-[0.3em] uppercase text-white/80">PREMIUM QUALITY</p>
                  </div>
                </div>
              )}
            </div>

            <div className="w-full space-y-6">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50 text-blue-800">
              ADD ORDER
            </h1>

            <div className="space-y-5">
              {/* Order Name */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Order Name</label>
                <Input
                  placeholder="यहाँ अपने कस्टमर का नाम टाइप करें जिससे आर्डर का स्टेटस चेक करने में आसानी होगी..."
                  value={orderName}
                  onChange={e => setOrderName(e.target.value)}
                  className="rounded-none border-gray-300 text-xs h-10"
                />
              </div>

              {/* Select Product */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 h-10 text-sm"
                  value={selectedVariant}
                  onChange={e => setSelectedVariant(e.target.value)}
                >
                  <option value="METAL CARD">METAL CARD</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">Quantity</label>
                <div>
                  <Input
                    type="number"
                    min={MIN_QTY}
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    onBlur={() => {
                      const val = Number(quantity);
                      if (isNaN(val) || val < MIN_QTY) {
                        setQuantity(String(MIN_QTY));
                      }
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[200px] bg-white outline-none rounded-none h-10"
                  />
                  <span className="text-[11px] text-gray-500 block mt-1">(Min Qty. : {MIN_QTY})</span>
                </div>
              </div>

              {/* Color Count */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">Color Count in Text & Logo</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={colorCount}
                  onChange={e => setColorCount(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Print With 1 Color">Print With 1 Color</option>
                  <option value="Print With 2 Color">Print With 2 Color</option>
                  <option value="Print With 3 Color">Print With 3 Color</option>
                  <option value="Print With 4 Color">Print With 4 Color</option>
                  <option value="Print With 5 Color">Print With 5 Color</option>
                  <option value="Print With 6 Color">Print With 6 Color</option>
                </select>
              </div>

              {/* Metal Finish */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Metal Finish</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={metalFinish}
                  onChange={e => setMetalFinish(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Gold Color">Gold Color</option>
                  <option value="Silver Color">Silver Color</option>
                  <option value="Nickel Color">Nickel Color</option>
                  <option value="Copper Color">Copper Color</option>
                  <option value="Blue Color">Blue Color</option>
                  <option value="Green Color">Green Color</option>
                  <option value="Pink Color">Pink Color</option>
                  <option value="Fluorescent Green Color">Fluorescent Green Color</option>
                </select>
              </div>

              {/* Privacy Packing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer text-sm font-medium text-gray-700">
                    <input type="radio" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} /> Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-sm font-medium text-gray-700">
                    <input type="radio" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} /> Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="file_opt_1"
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

              {/* Buttons */}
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
export { MetalCardCustomizer };
