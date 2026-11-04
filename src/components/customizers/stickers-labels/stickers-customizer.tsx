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

function StickerCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("no-half-cut");
  const [selectedSheetSize, setSelectedSheetSize] = useState("7x9.5");
  const [selectedLamination, setSelectedLamination] = useState("Not Required");
  const [selectedHalfCut, setSelectedHalfCut] = useState("1 Sticker (Size - 170 MM)");
  const [selectedStraightCut, setSelectedStraightCut] = useState("2 Sticker (Size - 178x118 MM)");
  const [quantity, setQuantity] = useState(1000);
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
    options.push({ id: "no-half-cut", label: "Sticker ( Without Half Cut )", sizeId: "7x9.5", finishingId: "" });
    options.push({ id: "round-cut", label: "Sticker ( With Round Cut )", sizeId: "7x9.5", finishingId: "" });
    options.push({ id: "straight-cut", label: "Sticker ( With Straight Cut )", sizeId: "7x9.5", finishingId: "" });
    return options;
  }, []);

  const halfCutOptions = [
    "1 round sticker of 170x170 MM",
    "2 round sticker of 115x115 MM",
    "6 round sticker of 75x75 MM",
    "12 round sticker of 55x55 MM",
    "20 round sticker of 40x40 MM",
    "35 round sticker of 30x30 MM"
  ];

  const straightCutOptions = Array.from({ length: 15 }, (_, i) => `Size Option ${i + 1} (Coming Soon)`);

  useEffect(() => {
    setSelectedVariantId(productOptions[0]?.id || "no-half-cut");
    setSelectedSheetSize(product.sizes?.[0]?.id || "7x9.5");
    setSelectedLamination("Not Required");
    setSelectedHalfCut("1 Sticker (Size - 170 MM)");
    setSelectedStraightCut("2 Sticker (Size - 178x118 MM)");
    setQuantity(1000);
    setOrderName("");
    setPressline("");
  }, [product.id, productOptions]);

  const isAllOptionsSelected = Boolean(Number(quantity) >= 1000);

  // Rates from Sticker-rate.txt:
  // Not Required: 1000 Qty = ₹4151.24 (Pre-tax: ₹3518.00 + 18% GST: ₹633.24) -> ₹3.518/sheet
  // Gloss Lamination: 1000 Qty = ₹4623.24 (Pre-tax: ₹3918.00 + 18% GST: ₹705.24) -> ₹3.918/sheet
  const isGloss = selectedLamination === "Gloss Lamination";
  const qtyNumber = Math.max(1000, Number(quantity) || 1000);
  const baseRatePerSheet = isGloss ? 3.918 : 3.518;
  const applicableCost = baseRatePerSheet * qtyNumber;
  const gstAmount = applicableCost * 0.18;
  const amountPayable = applicableCost + gstAmount;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    const totalAmount = Number(amountPayable.toFixed(2));
    createDirectOrder(product, totalAmount, qtyNumber, {
      orderName,
      variant: selectedOption?.label || product.name,
      sheetSize: selectedSheetSize || '7"x9.5"',
      lamination: selectedLamination,
      halfCut: selectedVariantId === 'round-cut' ? selectedHalfCut : (selectedVariantId === 'straight-cut' ? selectedStraightCut : undefined),
      pressline,
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  const optionImagesMap: Record<string, string[]> = useMemo(() => ({
    "no-half-cut": ["/assets/Sticker Without half/st.png"],
    "round-cut": [
      "/assets/Sticker WithRound cut/stk (1).png",
      "/assets/Sticker WithRound cut/stk (2).png",
      "/assets/Sticker WithRound cut/stk (3).png",
      "/assets/Sticker WithRound cut/stk (4).png",
      "/assets/Sticker WithRound cut/stk (5).png"
    ],
    "straight-cut": [
      "/assets/Sticker Straight cut/sk (1).png",
      "/assets/Sticker Straight cut/sk (2).png"
    ]
  }), []);

  const currentOptionImages = optionImagesMap[selectedVariantId] || product.images || ["/assets/Sticker Without half/st.png"];
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedVariantId]);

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
          <div className="flex flex-col space-y-6">
            <div className="w-full aspect-[4/3] bg-gray-50 border shadow-sm flex items-center justify-center overflow-hidden rounded-md relative group">
              {filePreview ? (
                <img src={filePreview} alt="Design preview" className="w-full h-full object-contain p-4" />
              ) : (
                <img
                  src={currentOptionImages[activeImageIndex] || currentOptionImages[0]}
                  alt={product.name}
                  className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>

            {/* Thumbnail Row */}
            {!filePreview && currentOptionImages.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto py-1">
                {currentOptionImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-16 h-14 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${
                      activeImageIndex === idx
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
                  <li>● Product Ref. : ST/ 2nd Edition (Sample File)</li>
                  <li>● Product Code : {selectedVariantId === 'no-half-cut' ? 'ST-1' : selectedVariantId === 'round-cut' ? 'ST- 2' : 'ST-3'}</li>
                  <li>● Product Size : {selectedVariantId === 'round-cut' ? '7" X 9.5"' : 'Available with'}</li>
                  {selectedVariantId !== 'round-cut' && <li className="pl-4">⇒ 7"X9.5"</li>}

                  {selectedVariantId === 'round-cut' && (
                    <>
                      <li>● Half-Cut Options : Available with 6 cut size options:</li>
                      <li className="pl-4">⇒ 1 round sticker of 170x170 MM</li>
                      <li className="pl-4">⇒ 2 round sticker of 115x115 MM</li>
                      <li className="pl-4">⇒ 6 round sticker of 75x75 MM</li>
                      <li className="pl-4">⇒ 12 round sticker of 55x55 MM</li>
                      <li className="pl-4">⇒ 20 round sticker of 40x40 MM</li>
                      <li className="pl-4">⇒ 35 round sticker of 30x30 MM</li>
                    </>
                  )}
                  {selectedVariantId === 'straight-cut' && (
                    <li>● Half-Cut Options : Available with 15 cut size options</li>
                  )}
                  <li>● Lamination : {selectedLamination}</li>
                  <li>● Delivery : Free Delivery</li>
                  <li>● Production Time : Within 7 days from file upload</li>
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
                  onChange={e => setSelectedVariantId(e.target.value)}
                >
                  <option value="">--Select Product--</option>
                  {productOptions.map(o => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

         {/* Quantity */}
<div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
  <label className="font-bold text-right text-gray-700 pt-2">
    Quantity
  </label>

  <div className="flex items-center gap-2">
    <Input
      type="number"
      min={1000}
      step={1000}
      value={quantity}
      onChange={(e) => setQuantity(Number(e.target.value))}
      onBlur={() => {
        let val = Number(quantity);

        if (!val || val < 1000) {
          val = 1000;
        }

        // Force quantity to 1000, 2000, 3000, 4000...
        val = Math.ceil(val / 1000) * 1000;

        setQuantity(val);
      }}
      className="border border-gray-300 p-2 w-[100px] bg-white outline-none h-10"
    />

    <span className="text-[12px] text-blue-500">
      (Min Qty. : 1000)
    </span>
  </div>
</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  Sheet Size,
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm font-medium"
                  value={selectedSheetSize}
                  onChange={e => setSelectedSheetSize(e.target.value)}
                >
                  {(product.sizes || [{ id: "7x9.5", label: '7"X9.5"' }]).map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight pl-6">
                  Lamination
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm font-medium"
                  value={selectedLamination}
                  onChange={e => setSelectedLamination(e.target.value)}
                >
                  <option value="Not Required">Not Required</option>
                  <option value="Gloss Lamination">Gloss Lamination</option>
                </select>
              </div>

              {selectedVariantId === 'round-cut' && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700 leading-tight">
                    Stickers<br />Count Per Sheet
                  </label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                    value={selectedHalfCut}
                    onChange={e => setSelectedHalfCut(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    <option value="1 Sticker (Size - 170 MM)">1 Sticker (Size - 170 MM)</option>
                    <option value="2 Sticker (Size - 115 MM)">2 Sticker (Size - 115 MM)</option>
                    <option value="6 Sticker (Size - 75 MM)">6 Sticker (Size - 75 MM)</option>
                    <option value="12 Sticker (Size - 55 MM)">12 Sticker (Size - 55 MM)</option>
                    <option value="20 Sticker (Size - 40 MM)">20 Sticker (Size - 40 MM)</option>
                    <option value="35 Sticker (Size - 30 MM)">35 Sticker (Size - 30 MM)</option>
                  </select>
                </div>
              )}

              {selectedVariantId === 'straight-cut' && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700 leading-tight">
                    Stickers<br />Count Per Sheet
                  </label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                    value={selectedStraightCut}
                    onChange={e => setSelectedStraightCut(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    <option value="2 Sticker (Size - 178x118 MM)">2 Sticker (Size - 178x118 MM)</option>
                    <option value="3 Sticker (Size - 178x79 MM)">3 Sticker (Size - 178x79 MM)</option>
                    <option value="4 Sticker (Size - 178x59 MM)">4 Sticker (Size - 178x59 MM)</option>
                    <option value="4 Sticker (Size - 90x118 MM)">4 Sticker (Size - 90x118 MM)</option>
                    <option value="6 Sticker (Size - 178x40 MM)">6 Sticker (Size - 178x40 MM)</option>
                    <option value="6 Sticker (Size - 90x80 MM)">6 Sticker (Size - 90x80 MM)</option>
                    <option value="6 Sticker (Size - 60x120 MM)">6 Sticker (Size - 60x120 MM)</option>
                    <option value="8 Sticker (Size - 90x59 MM)">8 Sticker (Size - 90x59 MM)</option>
                    <option value="9 Sticker (Size - 60x80 MM)">9 Sticker (Size - 60x80 MM)</option>
                    <option value="10 Sticker (Size - 178x24 MM)">10 Sticker (Size - 178x24 MM)</option>
                    <option value="12 Sticker (Size - 90x40 MM)">12 Sticker (Size - 90x40 MM)</option>
                    <option value="12 Sticker (Size - 60x60 MM)">12 Sticker (Size - 60x60 MM)</option>
                    <option value="18 Sticker (Size - 60x40 MM)">18 Sticker (Size - 60x40 MM)</option>
                    <option value="20 Sticker (Size - 90x24 MM)">20 Sticker (Size - 90x24 MM)</option>
                    <option value="30 Sticker (Size - 60x24 MM)">30 Sticker (Size - 60x24 MM)</option>
                  </select>
                </div>
              )}

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
              />

              {/* Pricing */}
              <RateSection
                applicableCost={applicableCost}
                gstAmount={gstAmount}
                amountPayable={amountPayable}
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
// CUSTOM PEN CONFIGURATOR (Dropdown Pattern)

function GummingCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState("25");
  const [selectedPaper, setSelectedPaper] = useState(product.paper_types[0]?.id || "");
  const [selectedLamination, setSelectedLamination] = useState(product.finishing_options[0]?.id || "");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const MIN_QTY = product.quantity_tiers[0]?.qty || 25;

  const isAllOptionsSelected = Boolean(selectedPaper && Number(quantity) >= MIN_QTY);

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: "13x19",
      paperId: selectedPaper,
      colorId: "color",
      finishingIds: selectedLamination !== "none" ? [selectedLamination] : [],
      quantity: Number(quantity) || MIN_QTY,
      express: false
    });
  }, [product, quantity, selectedPaper, selectedLamination]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || MIN_QTY, {
      name: orderName,
      gumming: product?.paper_types?.find(p => p.id === selectedPaper)?.label,
      lamination: product.finishing_options.find(f => f.id === selectedLamination)?.label,
      size: "13x19",
      pressline
    });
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
          {/* LEFT: Product Info */}
          <div className="flex flex-col space-y-10">
            <div className="w-full aspect-square bg-gray-50 border shadow-sm flex items-center justify-center overflow-hidden">
              {filePreview ? (
                <img src={filePreview} alt="Design preview" className="w-full h-full object-contain p-4" />
              ) : (
                <img src={product.images?.[0] || ""} alt={product.name} className="w-full h-full object-contain p-8" />
              )}
            </div>

            <div className="space-y-8 text-[13px] leading-relaxed text-gray-800">
              <div>
                <ul className="space-y-1">
                  <li>● Printed by latest Xerox 3100 Digital Press</li>
                </ul>
              </div>
            </div>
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
                <div className="p-2 border border-gray-300 bg-white font-bold text-blue-800">
                  {product.name}
                </div>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  Quantity<br /><span className="text-[11px] text-gray-500 font-normal">(Min Qty. : {MIN_QTY})</span>
                </label>
                <Input
                  type="number"
                  min={MIN_QTY}
                  step={1}
                  disabled
                  defaultValue={quantity}
                  className="border border-gray-300 p-2 w-full bg-gray-100 outline-none cursor-not-allowed" />
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Size</label>
                <div className="p-2 border border-gray-300 bg-gray-50 font-bold text-gray-700 w-full max-w-[200px]">
                  13x19 Size (Fixed)
                </div>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Gumming Type</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={selectedPaper}
                  onChange={e => setSelectedPaper(e.target.value)}
                >
                  {(product.paper_types || []).map(p => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Lamination Type</label>
                <select
                  className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none"
                  value={selectedLamination}
                  onChange={e => setSelectedLamination(e.target.value)}
                >
                  {(product.finishing_options || []).map(f => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
              </div>





              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="gumming_file"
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

export { StickerCustomizer, GummingCustomizer };

