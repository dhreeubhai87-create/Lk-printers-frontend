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

function DigitalPaperPrintingCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [productType, setProductType] = useState("Digital Printing Paper");
  const [selectedGsm, setSelectedGsm] = useState("170gsm");
  const [quantity, setQuantity] = useState("25");
  const [selectedPrinting, setSelectedPrinting] = useState("One Side");
  const [selectedLamination, setSelectedLamination] = useState("none");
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

  const MIN_QTY = 25;

  const breakdown = useMemo(() => {
    // Base price from product
    const base = product.base_price;
    const qty = Number(quantity) || MIN_QTY;

    const paperPrice = product?.paper_types?.find(p => p.id === selectedGsm)?.price || 0;
    const printPrice = selectedPrinting === "Both Side" ? 15 : 0;
    const laminationPrice = selectedLamination !== "none" ? 10 : 0;

    const unitPrice = base + paperPrice + printPrice + laminationPrice;
    const subtotal = unitPrice * qty;
    const gst = subtotal * 0.18;

    return {
      subtotal,
      discount: 0,
      total: subtotal + gst
    };
  }, [product, selectedGsm, selectedPrinting, selectedLamination, quantity]);

  const isAllOptionsSelected = Boolean(
    selectedGsm && selectedPrinting && Number(quantity) >= MIN_QTY
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.total, Number(quantity) || MIN_QTY, {
      name: orderName,
      type: productType,
      gsm: selectedGsm,
      printing: selectedPrinting,
      lamination: selectedLamination,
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
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800"
                  value={productType}
                  onChange={e => setProductType(e.target.value)}
                >
                  <option value="Digital Printing Paper">Digital Printing Paper</option>
                </select>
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
                <label className="font-bold text-right text-gray-700">Paper GSM</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={selectedGsm}
                  onChange={e => setSelectedGsm(e.target.value)}
                >
                  {(product.paper_types || []).map(p => (
                    <option key={p.id} value={p.id}>{p.label.replace("Art Paper", "Digital Paper")}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none"
                  value={selectedPrinting}
                  onChange={e => setSelectedPrinting(e.target.value)}
                >
                  <option value="One Side">One Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Lamination</label>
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
                radioName="digital_printing_file"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal}
                gstAmount={breakdown.subtotal * 0.18}
                amountPayable={breakdown.total}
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
// CUSTOM 800 GSM + CRAFT SHEET CONFIGURATOR (VC-4-B)

export { DigitalPaperPrintingCustomizer };
