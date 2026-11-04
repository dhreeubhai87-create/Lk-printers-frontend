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
import { createDirectOrder, safeLocalStorageGet, showOrderSuccessModal } from "../shared/order-utils";
import { RateSection, PresslineSection } from "../shared/rate-and-pressline";
import { B2BFileSelector } from "../shared/b2b-file-selector";

// Rate lookup table (ex-GST per 10 books), derived from Bill-Book-Rate.txt
// All rates are inclusive of GST in the txt; divided by 1.18 here.
const BILL_BOOK_RATES: Record<string, Record<string, Record<string, number>>> = {
  "2-copy": {
    "100 GSM DEO Paper ( 1 Side Printing )": { "Normal": 4960.00, "Premium": 5258.00 },
    "100 GSM DEO Paper ( 2 Side Printing )": { "Normal": 5798.00, "Premium": 5958.00 },
    "90 GSM Sunshine Paper ( 1 Side Printing )": { "Normal": 4758.00, "Premium": 4938.00 },
  },
  "3-copy": {
    "100 GSM DEO Paper ( 1 Side Printing )": { "Normal": 3339.00, "Premium": 3579.00 },
    "100 GSM DEO Paper ( 2 Side Printing )": { "Normal": 3829.00, "Premium": 3999.00 },
    "90 GSM Sunshine Paper ( 1 Side Printing )": { "Normal": 3319.00, "Premium": 3489.00 },
  },
};

function BillBookCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedPaper, setSelectedPaper] = useState("");
  const [selectedPaperColor, setSelectedPaperColor] = useState("");
  const [selectedThirdPaperColor, setSelectedThirdPaperColor] = useState("");
  const [selectedBinding, setSelectedBinding] = useState("");
  const [quantity, setQuantity] = useState(10);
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
    options.push({ id: "2-copy", label: "A4 Bill Book - 2 Copy", sizeId: "a4", finishingId: "" });
    options.push({ id: "3-copy", label: "A4 Bill Book - 3 Copy", sizeId: "a4", finishingId: "" });
    return options;
  }, []);

  useEffect(() => {
    const currentVariant = productOptions.find((o) =>
      product.slug.includes(o.id)
    );

    const variantId = currentVariant?.id || productOptions[0]?.id || "2-copy";

    setSelectedVariantId(variantId);

    if (variantId === "3-copy") {
      setQuantity(20);
    } else {
      setQuantity(10);
    }

    setSelectedPaper("");
    setSelectedPaperColor("");
    setSelectedThirdPaperColor("");
    setSelectedBinding("");

    setOrderName("");
    setPressline("");
  }, [product.id, productOptions]);

  const isAllOptionsSelected = Boolean(
    selectedVariantId &&
    selectedPaper && selectedPaper !== "--Select--" &&
    selectedPaperColor && selectedPaperColor !== "--Select--" &&
    (selectedVariantId !== "3-copy" || (selectedThirdPaperColor && selectedThirdPaperColor !== "--Select--")) &&
    selectedBinding && selectedBinding !== "--Select--" &&
    Number(quantity) >= (selectedVariantId === "3-copy" ? 20 : 10)
  );

  const breakdown = useMemo(() => {
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    return calculatePrice(product, {
      sizeId: selectedOption?.sizeId || "a4",
      paperId: selectedPaper,
      colorId: selectedPaperColor,
      finishingIds: selectedBinding ? [selectedBinding] : [],
      quantity: Number(quantity) || 1,
      express: false
    });
  }, [product, productOptions, selectedVariantId, selectedPaper, selectedPaperColor, selectedBinding, quantity]);

  // Correct cost from rate lookup table (ex-GST), scaled by quantity
  const applicableCost = useMemo(() => {
    const rate10 = BILL_BOOK_RATES[selectedVariantId]?.[selectedPaper]?.[selectedBinding];
    if (rate10) {
      return (rate10 / 10) * (Number(quantity) || (selectedVariantId === "3-copy" ? 20 : 10));
    }
    const fallback = calculatePrice(product, {
      sizeId: "a4",
      paperId: selectedPaper || "100gsm-deo",
      colorId: selectedPaperColor || "pink",
      finishingIds: selectedBinding ? [selectedBinding] : [],
      quantity: Number(quantity) || (selectedVariantId === "3-copy" ? 20 : 10),
      express: false
    });
    return fallback.subtotal - fallback.discount;
  }, [product, selectedVariantId, selectedPaper, selectedBinding, selectedPaperColor, quantity]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    const total = applicableCost != null
      ? applicableCost * 1.18 + product.shipping_cost
      : breakdown.total;
    createDirectOrder(product, total, Number(quantity) || 1, {
      orderName,
      variant: selectedOption?.label,
      paper: selectedPaper,
      paperColor: selectedPaperColor,
      ...(selectedVariantId === "3-copy" ? { thirdPaperColor: selectedThirdPaperColor } : {}),
      binding: selectedBinding,
      pressline,
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  const is2Copy = selectedVariantId === "2-copy";

  const billBookImages = useMemo(() => {
    return product.images && product.images.length > 0
      ? product.images
      : [
          "/assets/Bill Book/Bill (1).jpg",
          "/assets/Bill Book/Bill (2).jpg",
          "/assets/Bill Book/Bill (3).jpg",
          "/assets/Bill Book/Bill (4).jpg",
          "/assets/Bill Book/Bill (5).jpg"
        ];
  }, [product.images]);

  const [activeBillBookImgIdx, setActiveBillBookImgIdx] = useState(0);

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
                  src={billBookImages[activeBillBookImgIdx] || billBookImages[0]}
                  alt={product.name}
                  className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>

            {/* Thumbnail Row */}
            {!filePreview && billBookImages.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-[450px] mx-auto w-full">
                {billBookImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveBillBookImgIdx(idx)}
                    className={`relative w-16 h-12 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${
                      activeBillBookImgIdx === idx
                        ? "border-blue-600 ring-2 ring-blue-200 scale-105 shadow-sm"
                        : "border-gray-200 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            <div className="w-full text-sm space-y-8 text-gray-800">
              <div className="text-lg font-bold text-blue-900 border-b-2 border-blue-900 pb-1 mb-4">
                Printers Club Of India Limited
              </div>

              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Product Description</h4>
                <ul className="space-y-1">
                  <li>● Product Ref. : LH/02nd Edition ( Sample File )</li>
                  <li>● Product Code : BB-1 / BB-2</li>
                  <li>● Product Core : Best Binding Quality</li>
                  <li>● Paper Quality : <br />
                    <span className="pl-4 inline-block">● 1st Copy - 100 GSM Deo / 90 GSM Sunshine With Multicolor Printing</span><br />
                    <span className="pl-4 inline-block">● 2nd Copy - 56 GSM Maplitho with Single color Printing</span>
                  </li>
                  <li>● Production Time : 5-7 Working Days</li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Important Note</h4>
                <ul className="space-y-1">
                  <li>● Both Side Printing Available Only 100 GSM Deo Paper</li>
                  <li>● Please mention starting serial number in CDR or PDF file</li>
                </ul>
              </div>

              <div>
                <ul className="space-y-1">
                  <li>● Printing with latest Komori offset machines (2023 Model)</li>
                  <li>● Innovative, Advanced & Equipped Post Printing Unit</li>
                  <li>● Constant quality with reasonable price</li>
                </ul>
              </div>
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
                  value={selectedVariantId}
                  onChange={(e) => {
                    const value = e.target.value;

                    setSelectedVariantId(value);

                    if (value === "3-copy") {
                      setQuantity(20);
                    } else {
                      setQuantity(10);
                    }
                  }}
                >
                  <option value="">--Select Product--</option>

                  {productOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">
                  Quantity
                </label>

                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={selectedVariantId === "3-copy" ? 20 : 10}
                    step={selectedVariantId === "3-copy" ? 20 : 10}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    onBlur={() => {
                      const is3Copy = selectedVariantId === "3-copy";

                      const minQty = is3Copy ? 20 : 10;
                      const stepQty = is3Copy ? 20 : 10;

                      let val = Number(quantity);

                      if (!val || val < minQty) {
                        val = minQty;
                      }

                      val = Math.ceil(val / stepQty) * stepQty;

                      setQuantity(val);
                    }}
                    className="border border-gray-300 p-2 w-[100px] bg-white outline-none h-10"
                  />

                  <span className="text-[12px] text-blue-500">
                    (Min Qty. : {selectedVariantId === "3-copy" ? 20 : 10})
                  </span>
                </div>
              </div>

              {/* 1st Paper Quality */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  1st Paper<br />Quality
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={selectedPaper}
                  onChange={e => setSelectedPaper(e.target.value)}
                >
                  <option value="">--Select--</option>
                  <option value="100 GSM DEO Paper ( 1 Side Printing )">100 GSM DEO Paper ( 1 Side Printing )</option>
                  <option value="100 GSM DEO Paper ( 2 Side Printing )">100 GSM DEO Paper ( 2 Side Printing )</option>
                  <option value="90 GSM Sunshine Paper ( 1 Side Printing )">90 GSM Sunshine Paper ( 1 Side Printing )</option>
                </select>
              </div>

              {/* 2nd Copy Paper Color */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  2nd Copy<br />Paper Color
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={selectedPaperColor}
                  onChange={e => setSelectedPaperColor(e.target.value)}
                >
                  <option value="">--Select--</option>
                  <option value="White">White</option>
                  <option value="Pink">Pink</option>
                  <option value="Yellow">Yellow</option>
                </select>
              </div>

              {/* 3rd Copy Paper Color (Only for 3-copy) */}
              {selectedVariantId === "3-copy" && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700 leading-tight">
                    3rd Copy<br />Paper Color
                  </label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                    value={selectedThirdPaperColor}
                    onChange={e => setSelectedThirdPaperColor(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    <option value="White">White</option>
                    <option value="Pink">Pink</option>
                    <option value="Yellow">Yellow</option>
                  </select>
                </div>
              )}

              {/* Binding Quality */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  Binding<br />Quality
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={selectedBinding}
                  onChange={e => setSelectedBinding(e.target.value)}
                >
                  <option value="">--Select--</option>
                  <option value="Normal">Normal</option>
                  <option value="Premium">Premium</option>
                </select>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="file_opt_4"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={applicableCost}
                gstAmount={applicableCost * 0.18}
                amountPayable={applicableCost * 1.18}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              {/* Pressline */}
              <PresslineSection
                pressline={pressline}
                setPressline={setPressline}
                giftText="To be Printed on Free Gift (Card Holder)"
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
// CUSTOM STICKER CONFIGURATOR (Dropdown Pattern)

export { BillBookCustomizer };
