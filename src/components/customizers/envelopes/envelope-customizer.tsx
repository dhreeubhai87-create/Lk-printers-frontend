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

function EnvelopeCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedPaper, setSelectedPaper] = useState("");
  const [selectedWindow, setSelectedWindow] = useState("");
  const [selectedFlap, setSelectedFlap] = useState("");
  const [quantity, setQuantity] = useState<number | "">(1000);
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
    const options: Array<{ id: string; label: string; sizeId: string; finishingId: string }> = [];
    const baseName = product.name;

    // Base options (no finishing)
    product.sizes.forEach(s => {
      options.push({
        id: `none|${s.id}`,
        label: `${baseName} ( ${s.label} )`,
        sizeId: s.id,
        finishingId: ""
      });
    });

    return options;
  }, [product]);

  useEffect(() => {
    setSelectedVariantId(productOptions[0]?.id || "");
    setSelectedPaper(product.paper_types[0]?.id || "");
    setQuantity(1000);
    setSelectedWindow("");
    setSelectedFlap("");
    setOrderName("");
    setPressline("");
  }, [product.id, productOptions]);

  const is9x4 = product.slug === "envelopes-9x4";
  const is1075x475 = product.slug === "envelopes-1075x475";
  const is970x420 = product.slug === "envelopes-970x420";
  const is5x7 = product.slug === "envelopes-5x7";
  const is6x8 = product.slug === "envelopes-6x8";
  const is860x1060 = product.slug === "envelopes-860x1060";
  const is940x1240 = product.slug === "envelopes-940x1240";
  const isEnvelopDetailField = is9x4 || is1075x475 || is970x420 || is5x7 || is6x8 || is860x1060 || is940x1240;

  const getMetadata = () => {
    if (is9x4) {
      return {
        ref: "EN/02nd Edition",
        code: "EN-1",
        class: "Regular",
        size: "Envelope (9\"X4\")",
        time: "Within 4 Day from file upload",
        papers: ["70 GSM Maplitho", "90 GSM Sunshine", "100 GSM Deo"],
        hasWindow: true
      };
    }
    if (is1075x475) {
      return {
        ref: "EN/02nd Edition",
        code: "EN-3",
        class: "Regular",
        size: "Envelope (10.75\"X4.75\")",
        time: "Within 4 Day from file upload",
        papers: ["90 GSM Sunshine"],
        hasWindow: true
      };
    }
    if (is970x420) {
      return {
        ref: "EN/02nd Edition",
        code: "EN-2",
        class: "Regular",
        size: "Envelope (9.7\"X4.2\")",
        time: "Within 4 Day from file upload",
        papers: ["70 GSM Maplitho", "90 GSM Sunshine", "100 GSM Deo"],
        hasWindow: true
      };
    }
    if (is5x7) {
      return {
        ref: "EN/02nd Edition",
        code: "EN-4",
        class: "Regular",
        size: "Envelope (5\"X7\")",
        time: "Within 4 Day from file upload",
        papers: ["70 GSM Maplitho", "90 GSM Sunshine", "100 GSM Deo"],
        hasWindow: false
      };
    }
    if (is6x8) {
      return {
        ref: "EN/02nd Edition",
        code: "EN-5",
        class: "Regular",
        size: "Envelope (6\"X8\")",
        time: "Within 4 Day from file upload",
        papers: ["70 GSM Maplitho", "90 GSM Sunshine", "100 GSM Deo"],
        hasWindow: false
      };
    }
    if (is860x1060) {
      return {
        ref: "EN/02nd Edition",
        code: "EN-6",
        class: "Regular",
        size: "Envelope (8.6\"X10.6\")",
        time: "Within 4 Day from file upload",
        papers: ["90 GSM Sunshine"],
        hasWindow: true
      };
    }
    if (is940x1240) {
      return {
        ref: "EN/02nd Edition",
        code: "EN-7",
        class: "Regular",
        size: "Envelope (9.4\"X12.4\")",
        time: "Within 4 Day from file upload",
        papers: ["90 GSM Art", "115 GSM Art", "170 GSM Art"],
        hasWindow: true
      };
    }
    return {
      ref: "ENV/2024",
      code: `ENV-${product.id}`,
      class: "Premium",
      size: product.sizes[0]?.label || "Standard",
      time: "4 day",
      papers: [product.paper_types[0]?.label],
      hasWindow: false
    };
  };

  const meta = getMetadata();

  const isAllOptionsSelected = Boolean(
    selectedPaper &&
    (!isEnvelopDetailField || (
      (!meta.hasWindow || (selectedWindow && selectedWindow !== "--Select--")) &&
      (selectedFlap && selectedFlap !== "--Select--")
    )) &&
    Number(quantity) >= 1000
  );

  const breakdown = useMemo(() => {
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    return calculatePrice(product, {
      sizeId: selectedOption?.sizeId || "",
      paperId: selectedPaper,
      colorId: "cmyk",
      finishingIds: [],
      quantity: Number(quantity) || 1,
      express: false
    });
  }, [product, productOptions, selectedVariantId, selectedPaper, quantity]);

  // Window cutting surcharge per unit (ex-GST), derived from Envelope-Rate.txt
  const windowSurchargePerUnit = useMemo(() => {
    if (selectedWindow !== "Required") return 0;
    const slug = product.slug;
    if (["envelopes-9x4", "envelopes-1075x475", "envelopes-970x420"].includes(slug)) return 0.20;
    if (slug === "envelopes-860x1060") return 0.15;
    if (slug === "envelopes-940x1240") return 0.26;
    return 0;
  }, [selectedWindow, product.slug]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    const applicableCost = (breakdown.subtotal - breakdown.discount + windowSurchargePerUnit * (Number(quantity) || 1));
    const amountPayable = Math.round(applicableCost * 1.18 * 100) / 100;
    createDirectOrder(product, amountPayable, Number(quantity) || 1, {
      orderName,
      variant: selectedOption?.label,
      paper: selectedPaper,
      window: typeof selectedWindow !== 'undefined' ? selectedWindow : undefined,
      flap: typeof selectedFlap !== 'undefined' ? selectedFlap : undefined,
      pressline,
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  const envelopeImages = useMemo(() => {
    const cImages = [
      "/assets/Envelopes/C-1.jpg",
      "/assets/Envelopes/C-2.jpg",
      "/assets/Envelopes/C-3.jpg",
      "/assets/Envelopes/C-4.jpg",
      "/assets/Envelopes/C-5.jpg"
    ];
    let primary = "";
    if (meta.code === "EN-1") {
      primary = "/assets/Envelopes/Envelopes 9x4.png";
    } else if (meta.code === "EN-2") {
      primary = "/assets/Envelopes/Envelopes 9.70x4.20.png";
    } else if (meta.code === "EN-3") {
      primary = "/assets/Envelopes/C-3.jpg";
    } else if (meta.code === "EN-4") {
      primary = "/assets/Envelopes/Envelopes 5x7.png";
    } else if (meta.code === "EN-5") {
      primary = "/assets/Envelopes/Envelopes 6x8.png";
    } else if (meta.code === "EN-6") {
      primary = "/assets/Envelopes/Envelopes 8.60x10.60.png";
    } else if (meta.code === "EN-7") {
      primary = "/assets/Envelopes/Envelopes 9.40x12.40.png";
    } else if (product.images && product.images.length > 0) {
      return product.images;
    } else {
      primary = "/assets/Envelopes/C-1.jpg";
    }

    return [primary, ...cImages.filter(img => img !== primary)];
  }, [meta.code, product.images]);

  const [activeEnvelopeImgIdx, setActiveEnvelopeImgIdx] = useState(0);

  useEffect(() => {
    setActiveEnvelopeImgIdx(0);
  }, [meta.code]);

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
          <div className="flex flex-col space-y-4">
            <div className="w-full aspect-[4/3] bg-gray-50 border shadow-sm flex items-center justify-center overflow-hidden rounded-md relative group">
              {filePreview ? (
                <img src={filePreview} alt="Design preview" className="w-full h-full object-contain p-4" />
              ) : (
                <img
                  src={envelopeImages[activeEnvelopeImgIdx] || envelopeImages[0]}
                  alt={product.name}
                  className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>

            {/* Thumbnail Row */}
            {!filePreview && envelopeImages.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-[450px] mx-auto w-full">
                {envelopeImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveEnvelopeImgIdx(idx)}
                    className={`relative w-16 h-12 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${
                      activeEnvelopeImgIdx === idx
                        ? "border-blue-600 ring-2 ring-blue-200 scale-105 shadow-sm"
                        : "border-gray-200 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            <div className="w-full">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50">
              {isEnvelopDetailField ? "ADD ORDER" : "SELECT PRODUCT"}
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
                  onChange={e => setSelectedVariantId(e.target.value)}
                >
                  <option value="">--Select Product--</option>
                  {productOptions.map(o => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Paper Type
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={selectedPaper}
                  onChange={e => setSelectedPaper(e.target.value)}
                >
                  <option value="">--Select--</option>
                  {(product.paper_types || []).map(p => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>

              {isEnvelopDetailField && (
                <>
                  {meta.hasWindow && (
                    <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                      <label className="font-bold text-right text-gray-700">
                        Window Cutting
                      </label>
                      <select
                        className="border border-gray-300 p-2 w-full bg-white outline-none"
                        value={selectedWindow}
                        onChange={e => setSelectedWindow(e.target.value)}
                      >
                        <option value="">--Select--</option>
                        <option value="Not Required">Not Required</option>
                        <option value="Required">Required</option>
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                    <label className="font-bold text-right text-gray-700">
                      Flap Opening
                    </label>
                    <select
                      className="border border-gray-300 p-2 w-full bg-white outline-none"
                      value={selectedFlap}
                      onChange={e => setSelectedFlap(e.target.value)}
                    >
                      <option value="">--Select--</option>
                      <option value="Short Opening (with center pasting)">Short Opening (with center pasting)</option>
                      <option value="Long Opening (with side pasting)">Long Opening (with side pasting)</option>
                    </select>
                  </div>
                </>
              )}

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Qty.
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={quantity}
                  onChange={e => setQuantity(Number(e.target.value))}
                >
                  <option value="1000">1000</option>
                  <option value="2000">2000</option>
                  <option value="3000">3000</option>
                  <option value="4000">4000</option>
                </select>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal - breakdown.discount + windowSurchargePerUnit * (Number(quantity) || 1)}
                gstAmount={(breakdown.subtotal - breakdown.discount + windowSurchargePerUnit * (Number(quantity) || 1)) * 0.18}
                amountPayable={(breakdown.subtotal - breakdown.discount + windowSurchargePerUnit * (Number(quantity) || 1)) * 1.18}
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
// CUSTOM ATM POUCH CONFIGURATOR (Dropdown Pattern)

export { EnvelopeCustomizer };
