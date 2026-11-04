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

function Gsm500Customizer({ product, type }: { product: Product; type: 'velvet' | 'matt' | 'drip-off' }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariant, setSelectedVariant] = useState(`500 GSM + ${type.charAt(0).toUpperCase() + type.slice(1)}`);
  const [quantity, setQuantity] = useState("500");
  const [printing, setPrinting] = useState("");
  const [uvOption, setUvOption] = useState("");
  const [foil, setFoil] = useState("");
  const [foilColor, setFoilColor] = useState("");
  const [dieShape, setDieShape] = useState("");
  const [privacyPacking, setPrivacyPacking] = useState("Not Required");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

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

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    Number(quantity) >= 500
  );

  const breakdown = useMemo(() => {
    const finishingIds: string[] = [];
    if (uvOption && uvOption !== "--Select--") finishingIds.push("spot-uv");
    if (foil && foil !== "--Select--") finishingIds.push("foil");
    if (dieShape && dieShape !== "--Select--") finishingIds.push("die-cut");

    const price = calculatePrice(product, {
      sizeId: (product.sizes || [])[0]?.id || "standard",
      paperId: (product.paper_types || [])[0]?.id || "",
      colorId: "both",
      finishingIds,
      quantity: Number(quantity) || 500,
      express: false
    });

    const subtotal = price.subtotal - price.discount;
    const tax = subtotal * 0.18;
    return {
      subtotal,
      discount: 0,
      tax,
      shipping: 0,
      amountPayable: subtotal + tax,
    };
  }, [product, quantity, uvOption, foil, dieShape]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 500, {
      name: orderName,
      variant: selectedVariant,
      printing,
      uvOption: type !== 'drip-off' ? uvOption : undefined,
      foil: type !== 'drip-off' ? foil : undefined,
      foilColor: type !== 'drip-off' ? foilColor : undefined,
      dieShape,
      privacy: privacyPacking,
      fileOption,
      pressline
    });
  };

  const gradient = type === 'velvet'
    ? "from-[#0099ff] to-[#003399]"
    : type === 'matt'
      ? "from-[#ff6600] to-[#cc3300]"
      : "from-[#33cc33] to-[#006600]";

  const variantLabel = type.charAt(0).toUpperCase() + type.slice(1);

  return (
    <div className="lk-product-page min-h-dvh bg-white flex flex-col font-sans">
      <SiteHeader />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-[1100px]">
        <Link to="/category/$slug" params={{ slug: product.category_slug }} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black mb-8 border-b pb-4 w-full font-bold">
          <ArrowLeft className="w-4 h-4" /> Back to Category
        </Link>

        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery
              product={{
                ...product,
                images: product.images && product.images.length > 0 && !product.images[0].includes("unsplash")
                  ? product.images
                  : [
                      "/assets/Visiting-cards/400-GSM-Card.png",
                      "/assets/Visiting-cards/400-GSM-Card2.png",
                      "/assets/Visiting-cards/400 GSM.jpg",
                      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
                    ]
              }}
              filePreview={filePreview}
              badgeText={`500 GSM ${type.toUpperCase()}`}
            />

            <div className="w-full">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50 text-blue-800">
              ADD ORDER
            </h1>

            <div className="space-y-5">
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Order Name</label>
                <Input
                  placeholder="यहाँ अपने कस्टमर का नाम टाइप करें जिससे आर्डर का स्टेटस चेक करने में आसानी होगी..."
                  value={orderName}
                  onChange={e => setOrderName(e.target.value)}
                  className="rounded-none border-gray-300 text-xs h-10"
                />
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 h-10 text-sm"
                  value={selectedVariant}
                  onChange={e => {
                    const val = e.target.value;
                    setSelectedVariant(val);

                    // Auto-sync other fields based on selection
                    if (val.includes("UV")) setUvOption("Both Side");
                    else setUvOption("--Select--");

                    if (val.includes("Foil")) setFoil("Front Side");
                    else setFoil("--Select--");

                    if (val.includes("Die Cut") || val.includes("Customized Die Cut")) setDieShape("1");
                    else setDieShape("--Select--");

                    if (val.includes("Customized Die Cut")) setDieShape("Custom");
                  }}
                >
                  <option value="--Select Product--">--Select Product--</option>
                  {type === 'drip-off' ? (
                    <>
                      <option value="500 GSM + Metallic Printing + Drip Off">500 GSM + Metallic Printing + Drip Off</option>
                      <option value="500 GSM + Metallic Printing + Drip Off + Die Cut">500 GSM + Metallic Printing + Drip Off + Die Cut</option>
                    </>
                  ) : (
                    <>
                      <option value={`500 GSM + ${variantLabel}`}>500 GSM + {variantLabel}</option>
                      <option value={`500 GSM + ${variantLabel} + UV`}>500 GSM + {variantLabel} + UV</option>
                      <option value={`500 GSM + ${variantLabel} + UV + Foil`}>500 GSM + {variantLabel} + UV + Foil</option>
                      <option value={`500 GSM + ${variantLabel} + UV + Die Cut`}>500 GSM + {variantLabel} + UV + Die Cut</option>
                      <option value={`500 GSM + ${variantLabel} + UV + Foil + Die Cut`}>500 GSM + {variantLabel} + UV + Foil + Die Cut</option>
                      <option value={`500 GSM + ${variantLabel} + UV + Foil + Customized Die Cut`}>500 GSM + {variantLabel} + UV + Foil + Customized Die Cut</option>
                    </>
                  )}
                </select>
              </div>




              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">Quantity</label>
                <div>
                  <Input
                    type="number"
                    min={500}
                    step={1}
                    disabled
                    defaultValue={quantity}
                    className="border border-gray-300 p-2 w-full bg-gray-100 outline-none cursor-not-allowed" />
                  <span className="text-[11px] text-gray-500 block mt-1">(Min Qty. : 500)</span>
                </div>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={printing} onChange={e => setPrinting(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              {type === 'drip-off' ? (
                <>
                  <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                    <label className="font-bold text-right text-gray-700">White Base</label>
                    <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={uvOption} onChange={e => setUvOption(e.target.value)}>
                      <option value="--Select--">--Select--</option>
                      <option value="Front Side">Front Side</option>
                      <option value="Back Side">Back Side</option>
                      <option value="Both Side">Both Side</option>
                      <option value="Not Required">Not Required</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                    <label className="font-bold text-right text-gray-700">Gloss Area</label>
                    <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={foil} onChange={e => setFoil(e.target.value)}>
                      <option value="--Select--">--Select--</option>
                      <option value="Front Side">Front Side</option>
                      <option value="Back Side">Back Side</option>
                      <option value="Both Side">Both Side</option>
                      <option value="Not Required">Not Required</option>
                    </select>
                  </div>

                  {selectedVariant.includes("Die Cut") && (
                    <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                      <label className="font-bold text-right text-gray-700">Die Shape</label>
                      <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={dieShape} onChange={e => setDieShape(e.target.value)}>
                        <option value="--Select--">--Select--</option>
                        {Array.from({ length: 36 }, (_, i) => (
                          <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {(selectedVariant.includes("UV") || selectedVariant === `500 GSM + ${variantLabel}`) && (
                    <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                      <label className="font-bold text-right text-gray-700">Spot UV</label>
                      <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={uvOption} onChange={e => setUvOption(e.target.value)}>
                        <option value="--Select--">--Select--</option>
                        <option value="Front Side">Front Side</option>
                        <option value="Back Side">Back Side</option>
                        <option value="Both Side">Both Side</option>
                        <option value="Not required">Not required</option>
                      </select>
                    </div>
                  )}

                  {(selectedVariant.includes("Foil") || selectedVariant === `500 GSM + ${variantLabel}`) && (
                    <>
                      <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                        <label className="font-bold text-right text-gray-700">Foil</label>
                        <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={foil} onChange={e => setFoil(e.target.value)}>
                          <option value="--Select--">--Select--</option>
                          <option value="Front Side">Front Side</option>
                          <option value="Back Side">Back Side</option>
                          <option value="Both Side">Both Side</option>
                          <option value="Not required">Not required</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                        <label className="font-bold text-right text-gray-700">Foil Color</label>
                        <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={foilColor} onChange={e => setFoilColor(e.target.value)}>
                          <option value="--Select--">--Select--</option>
                          <option value="Gold">Gold</option>
                          <option value="Silver">Silver</option>
                          <option value="Rose Gold">Rose Gold</option>
                          <option value="Copper">Copper</option>
                          <option value="Blue">Blue Foil</option>
                        </select>
                      </div>
                    </>
                  )}

                  {(selectedVariant.includes("Die Cut") || selectedVariant === `500 GSM + ${variantLabel}`) && (
                    <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                      <label className="font-bold text-right text-gray-700">Die Shape</label>
                      <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={dieShape} onChange={e => setDieShape(e.target.value)}>
                        <option value="--Select--">--Select--</option>
                        {Array.from({ length: 36 }, (_, i) => (
                          <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
                        ))}
                        {type === 'velvet' && <option value="Custom">Customized Die Cut</option>}
                      </select>
                    </div>
                  )}
                </>
              )}

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} /> Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} /> Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="gsm500_file"
              />

              {/* Pricing breakdown exactly as image */}
              <RateSection
                applicableCost={breakdown.subtotal}
                gstAmount={breakdown.tax}
                amountPayable={breakdown.amountPayable}
                isAllOptionsSelected={isAllOptionsSelected}
              />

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

export { Gsm500Customizer };
