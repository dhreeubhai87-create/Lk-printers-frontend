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
import { GenericVisitingCardCustomizer } from "../visiting-cards/generic-visiting-card-customizer";
import { RateSection, PresslineSection } from "../shared/rate-and-pressline";

function GlossCoatedTagCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [sizeId, setSizeId] = useState("large");
  const [colorId, setColorId] = useState("single-black-back");
  const [quantity, setQuantity] = useState<number | string>(2000);
  const [dieShape, setDieShape] = useState("");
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

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: sizeId || (product.sizes || [])[0]?.id || "",
      paperId: (product.paper_types || [])[0]?.id || "",
      colorId: colorId || (product.color_options || [])[0]?.id || "",
      finishingIds: dieShape ? ["die-cut"] : [],
      quantity: Number(quantity) || 1000,
      express: false
    });
  }, [product, quantity, sizeId, colorId, dieShape]);

  if (!breakdown) return null;

  const isAllOptionsSelected = Boolean(
    sizeId &&
    colorId &&
    dieShape && dieShape !== "--Select--" &&
    Number(quantity) >= 2000
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      name: orderName,
      size: product.sizes?.find((s) => s.id === sizeId)?.label,
      color: product.color_options?.find((c) => c.id === colorId)?.label,
      dieShape,
      fileOption,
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
          <div className="flex flex-col items-center lg:items-stretch space-y-6">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Gloss Coated" />
            <div className="w-full mt-4">
              <h2 className="text-xl font-bold font-serif text-blue-900 border-b-2 border-blue-900 inline-block mb-4 uppercase tracking-wider">Printers Club Of India Limited</h2>

              <h3 className="font-bold text-gray-800 text-sm mb-2 mt-4">Product Description</h3>
              <ul className="text-sm text-gray-600 space-y-1 pl-1">
                <li>● Product Ref. : TAG/1st Edition (Sample File)</li>
                <li>● Product Code : Tag-1</li>
                <li>● Product Class : Super Gloss Coated</li>
                <li>● Product Core : Gloss Coat with Excellent printing</li>
                <li>● Production Time : Within 7-10 Days from file upload</li>
                <li>● Coated Type : Hi-Gloss</li>
                <li>● Available in 10 different and unique die shapes</li>
                <li>● Available in 3 Size ( Small , Medium , Large )</li>
              </ul>



              <h3 className="font-bold text-gray-800 text-sm mb-2 mt-6">Points to be Noted</h3>
              <ul className="text-sm text-gray-600 space-y-1 pl-1">
                <li>● Size Must be as below ( Small Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 56.00 mm X H: 54.00 mm</li>
                <li className="pl-6">Text / Matter Area : W: 43.00 mm X H: 43.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 48.00 mm X H: 48.00 mm</li>
                <li>● Size Must be as below ( Medium Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 54.00 mm X H: 90.00 mm</li>
                <li className="pl-6">Text / Matter Area : W: 40.00 mm X H: 76.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 48.00 mm X H: 84.00 mm</li>
                <li>● Size Must be as below ( Large Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 56.00 mm X H: 108.00 mm</li>
                <li className="pl-6">Text / Matter Area : W: 42.00 mm X H: 94.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 50.00 mm X H: 102.00 mm</li>
              </ul>
            </div>
          </div>

          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-lg font-bold bg-gray-100 p-3 text-center text-blue-800 border border-gray-200 uppercase">
              ADD ORDER
            </h1>

            <div className="space-y-5 text-sm">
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
                <div className="border border-gray-300 p-2 w-full bg-gray-50 text-sm text-gray-600">
                  Gloss Coated Tags
                </div>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Size
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={sizeId}
                  onChange={e => setSizeId(e.target.value)}
                >
                  <option value="">--Select--</option>
                  {(product.sizes || []).map(s => (
                    <option key={s.id} value={s.id}>{s.label.split(' ')[0]}</option>
                  ))}
                </select>
              </div>
              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Printing
                </label>

                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={colorId}
                  onChange={(e) => setColorId(e.target.value)}
                >
                  <option value="single-black-back">
                    Single Side with Black Back Printing
                  </option>
                </select>
              </div>
              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Qty.
                </label>

                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                >
                  {[2000, 4000, 6000, 8000, 10000].map(qty => (
                    <option key={qty} value={qty}>
                      {qty.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Die Shape
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={dieShape}
                  onChange={e => setDieShape(e.target.value)}
                >
                  <option value="">--Select--</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                    <option key={n} value={`Die No. ${n}`}>Die No. {n}</option>
                  ))}
                </select>
              </div>


              <B2BFileSelector fileOption={fileOption} setFileOption={setFileOption} onFileChange={handleFileChange} />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal - breakdown.discount}
                gstAmount={(breakdown.subtotal - breakdown.discount) * 0.18}
                amountPayable={(breakdown.subtotal - breakdown.discount) * 1.18}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              {/* Enter Pressline */}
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

function MattLaminationTagCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [sizeId, setSizeId] = useState("");
  const bothSideOption = (product.color_options || []).find(
    (c) => c.label.toLowerCase() === "both side"
  );

  const [colorId, setColorId] = useState(() => {
    const bothSide = (product.color_options || []).find(
      (c) => c.label.toLowerCase() === "both side"
    );

    return bothSide?.id || "";
  });
  const [quantity, setQuantity] = useState<number | string>(2000);
  const [dieShape, setDieShape] = useState("");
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

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: sizeId || (product.sizes || [])[0]?.id || "",
      paperId: (product.paper_types || [])[0]?.id || "",
      colorId: colorId || (product.color_options || [])[0]?.id || "",
      finishingIds: dieShape ? ["die-cut"] : [],
      quantity: Number(quantity) || 1000,
      express: false
    });
  }, [product, quantity, sizeId, colorId, dieShape]);

  if (!breakdown) return null;

  // Direct price lookup — avoids floating point drift from base_price × multiplier × qty
  const MATT_PRICES: Record<string, number> = { small: 1779.00, medium: 2289.00, large: 2989.00 };
  const mattCost = MATT_PRICES[sizeId || "small"] ?? MATT_PRICES.small;

  const isAllOptionsSelected = Boolean(
    sizeId &&
    colorId &&
    dieShape && dieShape !== "--Select--" &&
    Number(quantity) >= 2000
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, mattCost * 1.18 + product.shipping_cost, Number(quantity) || 1, {
      name: orderName,
      size: product.sizes?.find((s) => s.id === sizeId)?.label,
      color: product.color_options?.find((c) => c.id === colorId)?.label,
      dieShape,
      fileOption,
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
          <div className="flex flex-col items-center lg:items-stretch space-y-6">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Matt Lamination" />
            <div className="w-full mt-4">
              <h2 className="text-xl font-bold font-serif text-blue-900 border-b-2 border-blue-900 inline-block mb-4 uppercase tracking-wider">Printers Club Of India Limited</h2>

              <h3 className="font-bold text-gray-800 text-sm mb-2 mt-4">Product Description</h3>
              <ul className="text-sm text-gray-600 space-y-1 pl-1">
                <li>● Product Ref. : TAG/1st Edition (Sample File)</li>
                <li>● Product Code : Tag-2</li>
                <li>● Product Class : Premium</li>
                <li>● Product Core : Smooth Matt</li>
                <li>● Paper Quality : Imported 350 GSM Art Paper</li>
                <li>● Production Time : Within 7-10 days from file upload</li>
                <li>● Lamination Type : Matt</li>
                <li>● Available in 10 different and unique die shapes</li>
                <li>● Available in 3 Size ( Small , Medium , Large )</li>
              </ul>



              <h3 className="font-bold text-gray-800 text-sm mb-2 mt-6">Points to be Noted</h3>
              <ul className="text-sm text-gray-600 space-y-1 pl-1">
                <li>● Size Must be as below ( Small Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 57.00 mm X H: 59.00 mm</li>
                <li className="pl-6">Text / Matter Area : W: 44.00 mm X H: 44.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 50.00 mm X H: 50.00 mm</li>
                <li>● Size Must be as below ( Medium Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 57.00 mm X H: 94.00 mm</li>
                <li className="pl-6">Text / Matter Area : W: 45.00 mm X H: 82.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 50.50 mm X H: 87.50 mm</li>
                <li>● Size Must be as below ( Large Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 58.50 mm X H: 113.50 mm</li>
                <li className="pl-6">Text / Matter Area : W: 46.00 mm X H: 101.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 52.00 mm X H: 107.00 mm</li>
              </ul>
            </div>
          </div>

          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-lg font-bold bg-gray-100 p-3 text-center text-blue-800 border border-gray-200 uppercase">
              ADD ORDER
            </h1>

            <div className="space-y-5 text-sm">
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
                <div className="border border-gray-300 p-2 w-full bg-gray-50 text-sm text-gray-600">
                  Matt Lamination Tags
                </div>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Size
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={sizeId}
                  onChange={e => setSizeId(e.target.value)}
                >
                  <option value="">--Select--</option>
                  {(product.sizes || []).map(s => (
                    <option key={s.id} value={s.id}>{s.label.split(' ')[0]}</option>
                  ))}
                </select>
              </div>

              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Printing
                </label>

                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={colorId}
                  onChange={(e) => setColorId(e.target.value)}
                >
                  {bothSideOption && (
                    <option value={bothSideOption.id}>
                      Both Side
                    </option>
                  )}
                </select>
              </div>
              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Qty.
                </label>

                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                >
                  {[2000, 4000, 6000, 8000, 10000].map((qty) => (
                    <option key={qty} value={qty}>
                      {qty.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Die Shape
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={dieShape}
                  onChange={e => setDieShape(e.target.value)}
                >
                  <option value="">--Select--</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                    <option key={n} value={`Die No. ${n}`}>Die No. {n}</option>
                  ))}
                </select>
              </div>



              <B2BFileSelector fileOption={fileOption} setFileOption={setFileOption} onFileChange={handleFileChange} />

              {/* Pricing */}
              <RateSection
                applicableCost={mattCost}
                gstAmount={mattCost * 0.18}
                amountPayable={mattCost * 1.18}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              {/* Enter Pressline */}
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

function MattUVTagCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [sizeId, setSizeId] = useState("small");
  const [variant, setVariant] = useState(
    "Single Side Printing + Single Side UV"
  );

  const [printingId, setPrintingId] = useState("Single Side");
  const [spotUvId, setSpotUvId] = useState("Single Side");
  const [quantity, setQuantity] = useState<number | string>(2000);
  const [dieShape, setDieShape] = useState("");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");


  const handleVariantChange = (value: string) => {
  setVariant(value);

  if (value === "Single Side Printing + Single Side UV") {
    setPrintingId("Single Side");
    setSpotUvId("Single Side");
  } else if (value === "Both Side Printing + Single Side UV") {
    setPrintingId("Both Side");
    setSpotUvId("Single Side");
  } else if (value === "Both Side Printing + Both Side UV") {
    setPrintingId("Both Side");
    setSpotUvId("Both Side");
  }
};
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

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: sizeId || (product.sizes || [])[0]?.id || "",
      paperId: (product.paper_types || [])[0]?.id || "",
      colorId: printingId || (product.color_options || [])[0]?.id || "",
      finishingIds: dieShape ? ["die-cut"] : [],
      quantity: Number(quantity) || 1000,
      express: false
    });
  }, [product, quantity, sizeId, printingId, dieShape]);

  if (!breakdown) return null;

  // Direct price lookup per variant — pre-tax Applicable Cost = Rate / 1.18
  const MATT_UV_PRICES: Record<string, Record<string, number>> = {
    "Single Side Printing + Single Side UV": { small: 2189.00, medium: 2809.00, large: 3649.00 },
    "Both Side Printing + Single Side UV":   { small: 2349.00, medium: 3039.00, large: 3979.00 },
    "Both Side Printing + Both Side UV":     { small: 2639.00, medium: 3449.00, large: 4559.00 },
  };
  const variantPrices = MATT_UV_PRICES[variant] ?? MATT_UV_PRICES["Single Side Printing + Single Side UV"];
  const mattUvCost = variantPrices[sizeId || "small"] ?? variantPrices.small;

  const isAllOptionsSelected = Boolean(
    sizeId &&
    variant &&
    dieShape && dieShape !== "--Select--" &&
    Number(quantity) >= 2000
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, mattUvCost * 1.18 + product.shipping_cost, Number(quantity) || 1, {
      name: orderName,
      variant,
      size: product.sizes?.find((s) => s.id === sizeId)?.label,
      printing: printingId,
      spotUv: spotUvId,
      dieShape,
      fileOption,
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
          <div className="flex flex-col items-center lg:items-stretch space-y-6">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Matt + UV Tags" />
            <div className="w-full mt-4">
              <h2 className="text-xl font-bold font-serif text-blue-900 border-b-2 border-blue-900 inline-block mb-4 uppercase tracking-wider">Printers Club Of India Limited</h2>

              <h3 className="font-bold text-gray-800 text-sm mb-2 mt-4">Product Description</h3>
              <ul className="text-sm text-gray-600 space-y-1 pl-1">
                <li>● Product Ref. : TAG/1st Edition (Sample File)</li>
                <li>● Product Code : Tag-3</li>
                <li>● Product Class : Premium</li>
                <li>● Product Core : Smooth Matt with Fine UV</li>
                <li>● Paper Quality : Imported 400 GSM Art Paper</li>
                <li>● Production Time : Within 7-10 days from file upload</li>
                <li>● Lamination Type : Matt</li>
                <li>● Embossed Spot UV adds to the magnificence of the card and provide a glossy finish on the selected areas</li>
                <li>● Available in 10 different and unique die shapes</li>
                <li>● Available in 3 Size ( Small , Medium , Large )</li>
              </ul>



              <h3 className="font-bold text-gray-800 text-sm mb-2 mt-6">Points to be Noted</h3>
              <ul className="text-sm text-gray-600 space-y-1 pl-1">
                <li>● Size Must be as below ( Small Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 57.00 mm X H: 59.00 mm</li>
                <li className="pl-6">Text / Matter Area : W: 44.00 mm X H: 44.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 50.00 mm X H: 50.00 mm</li>
                <li>● Size Must be as below ( Medium Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 57.00 mm X H: 94.00 mm</li>
                <li className="pl-6">Text / Matter Area : W: 45.00 mm X H: 82.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 50.50 mm X H: 87.50 mm</li>
                <li>● Size Must be as below ( Large Tags ):</li>
                <li className="pl-6">Tag Design Size : W: 58.50 mm X H: 113.50 mm</li>
                <li className="pl-6">Text / Matter Area : W: 46.00 mm X H: 101.00 mm</li>
                <li className="pl-6">Tag After Cutting : W: 52.00 mm X H: 107.00 mm</li>
              </ul>
            </div>
          </div>

          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-lg font-bold bg-gray-100 p-3 text-center text-blue-800 border border-gray-200 uppercase">
              ADD ORDER
            </h1>

            <div className="space-y-5 text-sm">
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
  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
  value={variant}
  onChange={(e) => handleVariantChange(e.target.value)}
>
  <option value="Single Side Printing + Single Side UV">
    Single Side Printing + Single Side UV
  </option>

  <option value="Both Side Printing + Single Side UV">
    Both Side Printing + Single Side UV
  </option>

  <option value="Both Side Printing + Both Side UV">
    Both Side Printing + Both Side UV
  </option>
</select>
              </div>

        

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Size
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={sizeId}
                  onChange={e => setSizeId(e.target.value)}
                >
                  {(product.sizes || []).map(s => (
                    <option key={s.id} value={s.id}>{s.label.split(' ')[0]}</option>
                  ))}
                </select>
              </div>

             {/* Printing */}
<div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
  <label className="font-bold text-right text-gray-700">
    Printing
  </label>

  <select
    className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
    value={printingId}
    onChange={(e) => setPrintingId(e.target.value)}
  >
    {variant === "Single Side Printing + Single Side UV" ? (
      <option value="Single Side">Single Side</option>
    ) : (
      <option value="Both Side">Both Side</option>
    )}
  </select>
</div>

{/* Spot UV */}
<div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
  <label className="font-bold text-right text-gray-700">
    Spot UV
  </label>

  <select
    className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
    value={spotUvId}
    onChange={(e) => setSpotUvId(e.target.value)}
  >
    {variant === "Both Side Printing + Both Side UV" ? (
      <>
        <option value="Both Side">Both Side</option>
        <option value="Not Required">Not Required</option>
      </>
    ) : (
      <>
        <option value="Single Side">Single Side</option>
        <option value="Not Required">Not Required</option>
      </>
    )}
  </select>
</div>

         {/* Quantity */}
<div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
  <label className="font-bold text-right text-gray-700">
    Qty.
  </label>

  <select
    className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
    value={quantity}
    onChange={(e) => setQuantity(Number(e.target.value))}
  >
    {[2000, 4000, 6000, 8000, 10000].map((qty) => (
      <option key={qty} value={qty}>
        {qty.toLocaleString()}
      </option>
    ))}
  </select>
</div>
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Die Shape
                </label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={dieShape}
                  onChange={e => setDieShape(e.target.value)}
                >
                  <option value="">--Select--</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                    <option key={n} value={`Die No. ${n}`}>Die No. {n}</option>
                  ))}
                </select>
              </div>



              <B2BFileSelector fileOption={fileOption} setFileOption={setFileOption} onFileChange={handleFileChange} />

              {/* Pricing */}
              <RateSection
                applicableCost={mattUvCost}
                gstAmount={mattUvCost * 0.18}
                amountPayable={mattUvCost * 1.18}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              {/* Enter Pressline */}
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

function GarmentTagCustomizer({ product }: { product: Product }) {
  return <GenericVisitingCardCustomizer product={product} />;
}

function ThreadCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [paperId, setPaperId] = useState("");
  const [quantity, setQuantity] = useState<number | string>((product.quantity_tiers || [])[0]?.qty || 2000);
  const [colorId, setColorId] = useState("");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const isAllOptionsSelected = Boolean(
    paperId &&
    paperId !== "" &&
    colorId &&
    colorId !== "" &&
    colorId !== "--Select--" &&
    Number(quantity) >= 2000
  );

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: (product.sizes || [])[0]?.id || "",
      paperId: paperId,
      colorId: colorId,
      finishingIds: [],
      quantity: Number(quantity) || 2000,
      express: false
    });
  }, [product, quantity, paperId, colorId]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) return;
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      name: orderName,
      paper: product.paper_types?.find((p) => p.id === paperId)?.label,
      color: product.color_options?.find((c) => c.id === colorId)?.label || colorId,
      pressline,
    });
  };
  const quantityOptions = [2000, 4000, 6000, 8000, 10000];

  const threadColors: Record<string, string[]> = {
    "Type A": [
      "White",
      "Black",
      "Red",
      "Blue",
      "Brown",
      "Cream",
      "Orange",
      "Green"
    ],
    "Type B": [
      "White",
      "Black",
      "Red",
      "Blue",
      "Brown"
    ],
    "Type C": [
      "White",
      "Black"
    ]
  };

  const selectedPaper = product.paper_types?.find(
    (p) => p.id === paperId
  );

  const selectedType = selectedPaper?.label || "";

  const availableColors =
    Object.entries(threadColors).find(([type]) =>
      selectedType.toLowerCase().includes(type.toLowerCase())
    )?.[1] || [];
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
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Thread" />
            <div className="w-full">
              <FullProductDetails product={product} />
            </div>
          </div>

          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-lg font-bold bg-gray-100 p-3 text-center text-blue-800 border border-gray-200 uppercase">
              ADD ORDER
            </h1>

            <div className="space-y-5 text-sm">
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
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={paperId}
                  onChange={(e) => {
                    setPaperId(e.target.value);
                    setColorId("");
                  }}
                >
                  <option value="">--Select--</option>

                  {(product.paper_types || []).map(p => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Qty.
                </label>

                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                >
                  {quantityOptions.map(qty => (
                    <option key={qty} value={qty}>
                      {qty.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Select Colour
                </label>

                <select
                  className="border border-gray-300 p-2 w-full bg-white text-sm outline-none"
                  value={colorId}
                  onChange={(e) => setColorId(e.target.value)}
                  disabled={!paperId}
                >
                  <option value="">--Select--</option>

                  {availableColors.map(color => (
                    <option key={color} value={color.toLowerCase()}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>



              <RateSection
                applicableCost={breakdown.subtotal - breakdown.discount}
                gst={(breakdown.subtotal - breakdown.discount) * 0.18}
                amountPayable={(breakdown.subtotal - breakdown.discount) * 1.18}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              <PresslineSection
                value={pressline}
                onChange={setPressline}
              />

              <div className="mt-6 w-full space-y-4">
                <Button
                  variant="outline"
                  onClick={handleBuyNow}
                  disabled={!isAllOptionsSelected}
                  className={`w-full rounded-md py-6 font-bold text-[16px] tracking-wide border-2 ${
                    isAllOptionsSelected
                      ? "border-[#007bff] text-[#007bff] hover:bg-blue-50 cursor-pointer"
                      : "border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
                  }`}
                >
                  BUY NOW
                </Button>
              </div>

            </div>
          </div>
        </div>
      </main >
      <SiteFooter />
    </div >
  );
}

// ----------------------------------------------------------------------
// CUSTOM PVC CLIP CONFIGURATOR

function PVCClipCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedType, setSelectedType] = useState("Type - 1");
  const [quantity, setQuantity] = useState<number>(1000);
  const [pressline, setPressline] = useState("");

  useEffect(() => {
    setSelectedType("Type - 1");
    setQuantity(1000);
    setOrderName("");
    setPressline("");
  }, [product.id]);

  const isAllOptionsSelected = Boolean(
    selectedType &&
    selectedType !== "" &&
    selectedType !== "--Select Product--" &&
    Number(quantity) >= 1000
  );

  const breakdown = useMemo(() => {
    const qty = Number(quantity) || 1000;
    const qtyMultiplier = qty / 1000;

    let baseRatePer1000 = 2300; // Type - 1: 2714 incl GST -> 2300 pre-tax
    if (selectedType.includes("2")) {
      baseRatePer1000 = 2600; // Type - 2: 3068 incl GST -> 2600 pre-tax
    } else if (selectedType.includes("3")) {
      baseRatePer1000 = 3000; // Type - 3: 3540 incl GST -> 3000 pre-tax
    }

    const applicableCost = Math.round(baseRatePer1000 * qtyMultiplier * 100) / 100;
    const gst = Math.round(applicableCost * 0.18 * 100) / 100;
    const amountPayable = Math.round((applicableCost + gst) * 100) / 100;

    return {
      applicableCost,
      gst,
      amountPayable,
      subtotal: applicableCost,
      total: amountPayable,
      discount: 0,
    };
  }, [selectedType, quantity]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) return;
    createDirectOrder(product, breakdown.total, Number(quantity) || 1, {
      "Order Name": orderName,
      "Product Type": selectedType,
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
        <div className="grid lg:grid-cols-[1fr_1fr] gap-12 items-start">
          {/* LEFT: Image */}
          <div className="flex flex-col items-center border shadow-sm p-4 bg-gray-50 rounded">
            <img src={product.images?.[0] || ""} alt={product.name} className="w-full object-contain" />
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 space-y-6 text-sm">
            <div className="flex items-center justify-between p-3 border uppercase bg-gray-50 text-gray-800">
              <h1 className="text-xl font-bold">ADD ORDER</h1>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                <label className="font-bold text-gray-700">Order Name</label>
                <Input
                  placeholder="यहाँ अपने कस्टमर का नाम टाइप करें जिससे आर्डर का स्टेटस चेक करने में आसानी होगी..."
                  value={orderName}
                  onChange={e => setOrderName(e.target.value)}
                  className="rounded-none border-gray-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                <label className="font-bold text-gray-700">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={selectedType}
                  onChange={e => setSelectedType(e.target.value)}
                >
                  <option value="">--Select Product--</option>
                  <option value="Type - 1">Type - 1</option>
                  <option value="Type - 2">Type - 2</option>
                  <option value="Type - 3">Type - 3</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                <label className="font-bold text-gray-700">Qty.</label>
                <div>
                  <select
                    className="border border-gray-300 p-2 w-full max-w-[250px] bg-white outline-none font-medium"
                    value={quantity}
                    onChange={e => setQuantity(Number(e.target.value))}
                  >
                    <option value={1000}>1,000</option>
                    <option value={2000}>2,000</option>
                    <option value={4000}>4,000</option>
                    <option value={6000}>6,000</option>
                    <option value={8000}>8,000</option>
                    <option value={10000}>10,000</option>
                  </select>
                  <span className="text-[11px] text-gray-500 block mt-1">
                    (Options: 1000, 2000, 4000, 6000, 8000, 10000)
                  </span>
                </div>
              </div>

              <RateSection
                applicableCost={breakdown.applicableCost}
                gst={breakdown.gst}
                amountPayable={breakdown.amountPayable}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              <PresslineSection
                value={pressline}
                onChange={setPressline}
              />

              <div className="mt-6 w-full space-y-4">
                <Button
                  variant="outline"
                  onClick={handleBuyNow}
                  disabled={!isAllOptionsSelected}
                  className={`w-full rounded-md py-6 font-bold text-[16px] tracking-wide border-2 ${
                    isAllOptionsSelected
                      ? "border-[#007bff] text-[#007bff] hover:bg-blue-50 cursor-pointer"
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
  GlossCoatedTagCustomizer,
  MattLaminationTagCustomizer,
  MattUVTagCustomizer,
  GarmentTagCustomizer,
  ThreadCustomizer,
  PVCClipCustomizer,
};

