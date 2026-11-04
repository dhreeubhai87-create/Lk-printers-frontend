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

function Velvet800GsmCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("800 GSM + Velvet + UV + Foil");
  const [quantity, setQuantity] = useState("500");
  const [printing, setPrinting] = useState("");
  const [spotUv, setSpotUv] = useState("");
  const [foil, setFoil] = useState("");
  const [foilColor, setFoilColor] = useState("");
  const [dieShape, setDieShape] = useState("");
  const [privacyPacking, setPrivacyPacking] = useState("Not Required");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [serviceOption, setServiceOption] = useState("Normal Service (4 Days)");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });
  const type = 'velvet';

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    spotUv && spotUv !== "--Select--" &&
    foil && foil !== "--Select--" &&
    (foil === "Not Required" || (foilColor && foilColor !== "--Select--")) &&
    (!selectedProduct.includes('Die Cut') || (dieShape && dieShape !== "--Select--")) &&
    Number(quantity) >= 500
  );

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
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      name: orderName,
      printing,
      spotUv,
      foil,
      foilColor,
      dieShape,
      privacy: privacyPacking,
      service: serviceOption,
      pressline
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
          {/* LEFT: Image Placeholder & Descriptions */}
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
              badgeText={selectedProduct}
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
                <label className="font-bold text-right text-gray-700 leading-tight">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 h-10 text-sm"
                  value={selectedProduct}
                  onChange={e => setSelectedProduct(e.target.value)}
                >
                  <option value="800 GSM + Velvet + UV + Foil">800 GSM + Velvet + UV + Foil</option>
                  <option value="800 GSM + Velvet + UV + Foil + Die Cut">800 GSM + Velvet + UV + Foil + Die Cut</option>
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
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    onBlur={() => {
                      const val = Number(quantity);
                      if (isNaN(val) || val < 500) {
                        setQuantity("500");
                      }
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[150px] bg-white outline-none rounded-none font-bold"
                  />
                  <span className="text-[11px] text-gray-500 block mt-1">(Min Qty. : 500)</span>
                </div>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none" value={printing} onChange={e => setPrinting(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Spot UV</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none" value={spotUv} onChange={e => setSpotUv(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Front Side">Front Side</option>
                  <option value="Back Side">Back Side</option>
                  <option value="Both Side">Both Side</option>
                  <option value="Not Required">Not Required</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Foil</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none" value={foil} onChange={e => setFoil(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Front Side">Front Side</option>
                  <option value="Back Side">Back Side</option>
                  <option value="Both Side">Both Side</option>
                  <option value="Not Required">Not Required</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Foil Color</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none" value={foilColor} onChange={e => setFoilColor(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Gold">Gold Foil</option>
                  <option value="Silver">Silver Foil</option>
                  <option value="Copper">Copper Foil</option>
                  <option value="Rose Gold">Rose Gold Foil</option>
                  <option value="Holographic">Holographic Foil</option>
                </select>
              </div>

              {selectedProduct.includes('Die Cut') && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Die Shape</label>
                  <select className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800" value={dieShape} onChange={e => setDieShape(e.target.value)}>
                    <option value="--Select--">--Select--</option>
                    {Array.from({ length: 36 }, (_, i) => (
                      <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_800_velvet" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_800_velvet" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>



              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="800_gsm_velvet_file"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal - breakdown.discount}
                gstAmount={(breakdown.subtotal - breakdown.discount) * 0.18}
                amountPayable={(breakdown.subtotal - breakdown.discount) * 1.18}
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






// ----------------------------------------------------------------------
// CUSTOM 800 GSM + MATT CONFIGURATOR

function Matt800GsmCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [quantity, setQuantity] = useState("500");
  const [selectedProduct, setSelectedProduct] = useState("800 GSM + Matt + UV + Foil");
  const [printing, setPrinting] = useState("--Select--");
  const [spotUv, setSpotUv] = useState("--Select--");
  const [foil, setFoil] = useState("--Select--");
  const [foilColor, setFoilColor] = useState("--Select--");
  const [dieShape, setDieShape] = useState("--Select--");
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
    spotUv && spotUv !== "--Select--" &&
    foil && foil !== "--Select--" &&
    (foil === "Not Required" || (foilColor && foilColor !== "--Select--")) &&
    (!selectedProduct.includes('Die Cut') || (dieShape && dieShape !== "--Select--")) &&
    Number(quantity) >= 500
  );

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
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      name: orderName,
      printing,
      spotUv,
      foil,
      foilColor,
      dieShape,
      privacy: privacyPacking,
      fileOption,
      pressline
    });
  };

  return (
    <div className="lk-product-page min-h-dvh bg-white flex flex-col font-sans">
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
          {/* LEFT: Image Placeholder & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery
              product={{
                ...product,
                images: product.images && product.images.length > 0 && !product.images[0].includes("unsplash")
                  ? product.images
                  : [
                      "/assets/Visiting-cards/350-GSM-Card.png",
                      "/assets/Visiting-cards/350-GSM-Card2.png",
                      "/assets/Visiting-cards/350.jpg",
                      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
                    ]
              }}
              filePreview={filePreview}
              badgeText={selectedProduct}
            />

            <div className="w-full">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-100 text-blue-800">
              ADD ORDER
            </h1>

            <div className="space-y-5 text-sm">
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Order Name</label>
                <Input
                  placeholder="यहाँ अपने कस्टमर का नाम टाइप करें जिससे आर्डर का स्टेटस चेक करने में आसानी होगी..."
                  value={orderName}
                  onChange={e => setOrderName(e.target.value)}
                  className="rounded-none border-gray-300 text-xs h-9"
                />
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 h-9 text-sm"
                  value={selectedProduct}
                  onChange={e => setSelectedProduct(e.target.value)}
                >
                  <option value="800 GSM + Matt + UV + Foil">800 GSM + Matt + UV + Foil</option>
                  <option value="800 GSM + Matt + UV + Foil + Die Cut">800 GSM + Matt + UV + Foil + Die Cut</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">Quantity</label>
                <div>
                  <Input
                    type="number"
                    min={500}
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    onBlur={() => {
                      const val = Number(quantity);
                      if (isNaN(val) || val < 500) {
                        setQuantity("500");
                      }
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[150px] bg-white outline-none rounded-none font-bold h-9"
                  />
                  <span className="text-[11px] text-gray-500 block mt-1">(Min Qty. : 500, Max Qty. : 15000)</span>
                </div>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none text-sm h-9" value={printing} onChange={e => setPrinting(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Spot UV</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none text-sm h-9" value={spotUv} onChange={e => setSpotUv(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Front Side">Front Side</option>
                  <option value="Back Side">Back Side</option>
                  <option value="Both Side">Both Side</option>
                  <option value="Not Required">Not Required</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Foil</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none text-sm h-9" value={foil} onChange={e => setFoil(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Front Side">Front Side</option>
                  <option value="Back Side">Back Side</option>
                  <option value="Both Side">Both Side</option>
                  <option value="Not Required">Not Required</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Foil Color</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none text-sm h-9" value={foilColor} onChange={e => setFoilColor(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Gold">Gold Foil</option>
                  <option value="Silver">Silver Foil</option>
                  <option value="Copper">Copper Foil</option>
                  <option value="Rose Gold">Rose Gold Foil</option>
                  <option value="Holographic">Holographic Foil</option>
                </select>
              </div>

              {selectedProduct.includes('Die Cut') && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Die Shape</label>
                  <select className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 text-sm h-9" value={dieShape} onChange={e => setDieShape(e.target.value)}>
                    <option value="--Select--">--Select--</option>
                    {Array.from({ length: 36 }, (_, i) => (
                      <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_800_matt_custom" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_800_matt_custom" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="800_gsm_matt_file"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal - breakdown.discount}
                gstAmount={(breakdown.subtotal - breakdown.discount) * 0.18}
                amountPayable={(breakdown.subtotal - breakdown.discount) * 1.18}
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

// ----------------------------------------------------------------------
// CUSTOM FILES CONFIGURATOR (Dropdown Pattern)

function CraftSheet800GsmCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("--Select Product--");
  const [quantity, setQuantity] = useState("500");
  const [printing, setPrinting] = useState("--Select--");
  const [whiteBase, setWhiteBase] = useState("--Select--");
  const [foil, setFoil] = useState("--Select--");
  const [foilColor, setFoilColor] = useState("--Select--");
  const [dieShape, setDieShape] = useState("--Select--");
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
    selectedVariant && selectedVariant !== "--Select Product--" &&
    printing && printing !== "--Select--" &&
    whiteBase && whiteBase !== "--Select--" &&
    foil && foil !== "--Select--" &&
    (foil === "Not Required" || (foilColor && foilColor !== "--Select--")) &&
    (!selectedVariant.includes('Die Cut') || (dieShape && dieShape !== "--Select--")) &&
    Number(quantity) >= 500
  );

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: (product.sizes || [])[0]?.id || "",
      paperId: (product.paper_types || [])[0]?.id || "",
      colorId: (product.color_options || [])[0]?.id || "",
      finishingIds: ["die-cut", "foil"],
      quantity: Number(quantity) || 1,
      express: false
    });
  }, [product, quantity]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      name: orderName,
      variant: selectedVariant,
      printing,
      whiteBase,
      foil,
      foilColor,
      dieShape,
      privacy: privacyPacking,
      fileOption,
      pressline
    });
  };

  return (
    <div className="lk-product-page min-h-dvh bg-white flex flex-col font-sans">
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
          {/* LEFT: Image Placeholder & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery
              product={{
                ...product,
                images: product.images && product.images.length > 0 && !product.images[0].includes("unsplash")
                  ? product.images
                  : [
                      "/assets/Visiting-cards/400-GSM-Card.png",
                      "/assets/Visiting-cards/400-GSM-Card2.png",
                      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
                    ]
              }}
              filePreview={filePreview}
              badgeText={selectedVariant}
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
                <label className="font-bold text-right text-gray-700 leading-tight">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 h-9 text-sm"
                  value={selectedVariant}
                  onChange={e => setSelectedVariant(e.target.value)}
                >
                  <option value="--Select Product--">--Select Product--</option>
                  <option value="800 GSM Craft Sheet + Foil">800 GSM Craft Sheet + Foil</option>
                  <option value="800 GSM Craft Sheet + Foil + Die Cut">800 GSM Craft Sheet + Foil + Die Cut</option>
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
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-9 text-sm" value={printing} onChange={e => setPrinting(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">White Base</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-9 text-sm" value={whiteBase} onChange={e => setWhiteBase(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Front Side">Front Side</option>
                  <option value="Back Side">Back Side</option>
                  <option value="Both Side">Both Side</option>
                  <option value="Not Required">Not Required</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Foil</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-9 text-sm" value={foil} onChange={e => setFoil(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Front Side">Front Side</option>
                  <option value="Back Side">Back Side</option>
                  <option value="Both Side">Both Side</option>
                  <option value="Not Required">Not Required</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Foil Color</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-9 text-sm" value={foilColor} onChange={e => setFoilColor(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Gold">Gold Foil</option>
                  <option value="Silver">Silver Foil</option>
                  <option value="Copper">Copper Foil</option>
                  <option value="Rose Gold">Rose Gold Foil</option>
                  <option value="Holographic">Holographic Foil</option>
                </select>
              </div>

              {selectedVariant.includes('Die Cut') && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Die Shape</label>
                  <select className="border border-gray-300 p-2 w-full bg-white outline-none h-9 text-sm font-bold text-blue-800" value={dieShape} onChange={e => setDieShape(e.target.value)}>
                    <option value="--Select--">--Select--</option>
                    {Array.from({ length: 36 }, (_, i) => (
                      <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_800_craft" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_800_craft" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="800_gsm_craft_file"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal - breakdown.discount}
                gstAmount={(breakdown.subtotal - breakdown.discount) * 0.18}
                amountPayable={(breakdown.subtotal - breakdown.discount) * 1.18}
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

function Texture800GsmCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("800 GSM + Matt + Texture");
  const [quantity, setQuantity] = useState("500");
  const [printing, setPrinting] = useState("--Select--");
  const [textureType, setTextureType] = useState("--Select--");
  const [dieShape, setDieShape] = useState("--Select--");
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
    textureType && textureType !== "--Select--" &&
    (!selectedVariant.includes('Die Cut') || (dieShape && dieShape !== "--Select--")) &&
    Number(quantity) >= 500
  );

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: (product.sizes || [])[0]?.id || "",
      paperId: (product.paper_types || [])[0]?.id || "",
      colorId: (product.color_options || [])[0]?.id || "",
      finishingIds: ["die-cut"],
      quantity: Number(quantity) || 1,
      express: false
    });
  }, [product, quantity]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      name: orderName,
      variant: selectedVariant,
      printing,
      textureType,
      dieShape,
      privacy: privacyPacking,
      fileOption,
      pressline
    });
  };

  return (
    <div className="lk-product-page min-h-dvh bg-white flex flex-col font-sans">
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
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery
              product={{
                ...product,
                images: product.images && product.images.length > 0 && !product.images[0].includes("unsplash")
                  ? product.images
                  : [
                      "/assets/Visiting-cards/matt+texture1.png",
                      "/assets/Visiting-cards/matt+texture2.png",
                      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
                    ]
              }}
              filePreview={filePreview}
              badgeText={selectedVariant}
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
                  onChange={e => setSelectedVariant(e.target.value)}
                >
                  <option value="800 GSM + Matt + Texture">800 GSM + Matt + Texture</option>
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

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Texture Type</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={textureType} onChange={e => setTextureType(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  {Array.from({ length: 8 }, (_, i) => (
                    <option key={101 + i} value={`Texture No. ${101 + i}`}>Texture No. {101 + i}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Die Shape</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={dieShape} onChange={e => setDieShape(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  {Array.from({ length: 36 }, (_, i) => (
                    <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_texture" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_texture" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="texture_file"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal - breakdown.discount}
                gstAmount={(breakdown.subtotal - breakdown.discount) * 0.18}
                amountPayable={(breakdown.subtotal - breakdown.discount) * 1.18}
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

export {
  Velvet800GsmCustomizer,
  Matt800GsmCustomizer,
  CraftSheet800GsmCustomizer,
  Texture800GsmCustomizer,
};
