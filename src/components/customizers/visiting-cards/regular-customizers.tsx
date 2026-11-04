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

function MattTextureCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [quantity, setQuantity] = useState<string | number>(1000);
  const [selectedProduct, setSelectedProduct] = useState("Matt + Texture");
  const [printing, setPrinting] = useState("");
  const [textureType, setTextureType] = useState("");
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
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    textureType && textureType !== "--Select--" &&
    Number(quantity) >= 1000
  );

  const breakdown = useMemo(() => {
    const qty = Math.max(1000, Number(quantity) || 1000);
    const multiplier = qty / 1000;
    const base = 1258.0 * multiplier;
    const gst = base * 0.18;
    return {
      subtotal: base,
      discount: 0,
      tax: gst,
      shipping: 0,
      amountPayable: base + gst,
    };
  }, [quantity]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1000, {
      name: orderName,
      product: selectedProduct,
      printing,
      textureType,
      privacy: privacyPacking,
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
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Matt + Texture" />

            <div className="w-full">
              <FullProductDetails product={product} />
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
                  value={selectedProduct}
                  onChange={e => setSelectedProduct(e.target.value)}
                >
                  <option value="Matt + Texture">Matt + Texture</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">
                  Qty.
                </label>

                <div>
                  <Input
                    type="number"
                    min={1000}
                    step={1000}
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                    }}
                    onBlur={() => {
                      const value = Number(quantity);

                      if (!value || value < 1000) {
                        setQuantity(1000);
                        return;
                      }

                      // Convert to nearest next multiple of 1000
                      setQuantity(Math.ceil(value / 1000) * 1000);
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[200px] rounded-none bg-white outline-none"
                  />

                  <span className="text-[11px] text-gray-500 block mt-1">
                    Min Qty: 1000 • Quantity in multiples of 1000
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-800 text-xs sm:text-sm">Select Colour</label>
                <select
                  className="border border-[#cbd5e1] p-2.5 w-full bg-white text-gray-800 text-sm outline-none focus:border-blue-600 rounded-none transition-colors"
                  value={printing}
                  onChange={e => setPrinting(e.target.value)}
                >
                  <option value="">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-800 text-xs sm:text-sm">Select Texture Type</label>
                <select
                  className="border border-[#cbd5e1] p-2.5 w-full bg-white text-gray-800 text-sm outline-none focus:border-blue-600 rounded-none transition-colors"
                  value={textureType}
                  onChange={e => setTextureType(e.target.value)}
                >
                  <option value="">--Select--</option>
                  {Array.from({ length: 8 }, (_, i) => (
                    <option key={101 + i} value={`Texture No. ${101 + i}`}>Texture No. {101 + i}</option>
                  ))}
                </select>
              </div>

              {/* Pricing breakdown */}
              <RateSection
                applicableCost={breakdown.subtotal}
                gstAmount={breakdown.tax}
                amountPayable={breakdown.amountPayable}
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


function RegularGlossCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [quantity, setQuantity] = useState("1000");
  const [selectedProduct, setSelectedProduct] = useState("Gloss Lamination");
  const [printing, setPrinting] = useState("");
  const [privacyPacking, setPrivacyPacking] = useState("Not Required");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const MIN_QTY = 1000;
  const MAX_QTY = 72000;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    Number(quantity) >= MIN_QTY
  );

  const breakdown = useMemo(() => {
    const qty = Math.max(MIN_QTY, Number(quantity) || MIN_QTY);
    const multiplier = qty / 1000;
    let base = 448.0;
    if (printing === "2 Side") base = 608.0;
    else if (printing === "1 Side with Black Back Printing") base = 460.0;
    const subtotal = base * multiplier;
    const tax = subtotal * 0.18;
    return {
      subtotal,
      discount: 0,
      tax,
      shipping: 0,
      amountPayable: subtotal + tax,
    };
  }, [quantity, printing]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || MIN_QTY, {
      name: orderName,
      product: selectedProduct,
      printing,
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
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black mb-8 border-b pb-4 w-full font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Category
        </Link>

        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Gloss Lamination" />

            <div className="w-full">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* RIGHT: Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold bg-gray-50 p-3 text-center text-blue-800 border uppercase">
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
                  value={selectedProduct}
                  onChange={e => setSelectedProduct(e.target.value)}
                >
                  <option value="Gloss Lamination">Gloss Lamination</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">
                  Quantity
                </label>

                <div>
                  <Input
                    type="number"
                    min={MIN_QTY}
                    max={MAX_QTY}
                    step={1000}
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                    }}
                    onBlur={() => {
                      let val = Number(quantity);

                      if (!val || val < MIN_QTY) {
                        val = MIN_QTY;
                      }

                      if (val > MAX_QTY) {
                        val = MAX_QTY;
                      }

                      // Force quantity to 1000, 2000, 3000...
                      val = Math.ceil(val / 1000) * 1000;

                      // Ensure rounding doesn't exceed max
                      if (val > MAX_QTY) {
                        val = MAX_QTY;
                      }

                      setQuantity(String(val));
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[150px] bg-white outline-none rounded-none font-bold h-10"
                  />

                  <span className="text-[11px] text-gray-500 block mt-1">
                    (Min Qty. : 1,000, Max Qty. : 72,000)
                  </span>
                </div>
              </div>
              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm font-bold text-gray-800"
                  value={printing}
                  onChange={e => setPrinting(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="1 Side">1 Side</option>
                  <option value="1 Side with Black Back Printing">1 Side with Black Back Printing</option>
                  <option value="2 Side">2 Side</option>
                </select>
              </div>

              {/* Privacy Packing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_gloss" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_gloss" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              {/* File Option */}
              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="gloss_lamination_file"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal}
                gstAmount={breakdown.tax}
                amountPayable={breakdown.amountPayable}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              {/* Enter Pressline */}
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
// CUSTOM 800 GSM + VELVET CONFIGURATOR
// Exactly matching the requested form

function GlossCoatedCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [quantity, setQuantity] = useState("1000");
  const [selectedProduct, setSelectedProduct] = useState("Gloss UV Coated");
  const [printing, setPrinting] = useState("");
  const [privacyPacking, setPrivacyPacking] = useState("Not Required");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const MIN_QTY = 1000;
  const MAX_QTY = 72000;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    Number(quantity) >= MIN_QTY
  );

  const breakdown = useMemo(() => {
    const qty = Math.max(MIN_QTY, Number(quantity) || MIN_QTY);
    const multiplier = qty / 1000;
    let base = 428.0;
    if (printing === "2 Side") base = 588.0;
    else if (printing === "1 Side with Black Back Printing") base = 440.0;
    const subtotal = base * multiplier;
    const tax = subtotal * 0.18;
    return {
      subtotal,
      discount: 0,
      tax,
      shipping: 0,
      amountPayable: subtotal + tax,
    };
  }, [quantity, printing]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || MIN_QTY, {
      name: orderName,
      product: selectedProduct,
      printing,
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
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Gloss UV Coated" />

            <div className="space-y-8 text-[13px] leading-relaxed text-gray-800 w-full">
              {/* Product Description */}
              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Product Description</h4>
                <ul className="space-y-1">
                  <li>● Product Ref. : VC/11th Edition</li>
                  <li>● Product Code : VC-19</li>
                  <li>● Product Class : Regular</li>
                  <li>● Product Core : Gloss Coat with Excellent printing</li>
                  <li>● Production Time : 12 hours</li>
                  <li>● Lamination Type : N/A</li>
                  <li>● Product has shiny look</li>
                </ul>
              </div>

              <div>
                <ul className="space-y-1">
                  <li>● We are India's No. 1 Visiting card manufacturer</li>
                  <li>● Printing with latest Komori offset machines (2023 Model)</li>
                  <li>● Innovative, Advanced &amp; Equipped Post Printing Unit</li>
                  <li>● Constant quality with reasonable price</li>
                </ul>
              </div>

              {/* Points to be Noted */}
              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Points to be Noted</h4>
                <ul className="space-y-1 font-medium">
                  <li>● Size Must be as below:</li>
                  <li className="pl-6">Card Design Size : W: 90.00 mm X H: 54.00 mm</li>
                  <li className="pl-6">Text / Matter Area : W: 80.00 mm X H: 44.00 mm</li>
                  <li className="pl-6">Size After Cutting : W: 87.00 mm x H: 51.00 mm</li>
                  <li>● The color saturation and print quality on these cards is extremely high, great for more colorful or darker designs.</li>
                  <li>● Use high-resolution imagery for the clearest &amp; sharpest results.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-lg font-bold bg-gray-100 p-3 text-center text-blue-800 border border-gray-200 uppercase">
              ADD ORDER
            </h1>

            <div className="space-y-5 text-sm">
              {/* Order Name */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Order Name</label>
                <Input
                  placeholder="यहाँ अपने कस्टमर का नाम टाइप करें जिससे आर्डर का स्टेटस चेक करने में आसानी होगी..."
                  value={orderName}
                  onChange={e => setOrderName(e.target.value)}
                  className="rounded-none border-gray-300 text-xs"
                />
              </div>

              {/* Select Product */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800"
                  value={selectedProduct}
                  onChange={e => setSelectedProduct(e.target.value)}
                >
                  <option value="--Select Product--">--Select Product--</option>
                  <option value="Gloss UV Coated">Gloss UV Coated</option>
                </select>
              </div>

              {/* Select Detail header */}
              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2 leading-tight">
                  Quantity
                </label>

                <div>
                  <input
                    type="number"
                    min={1000}
                    max={72000}
                    step={1000}
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                    }}
                    onBlur={() => {
                      let val = Number(quantity);

                      // Minimum
                      if (!val || val < 1000) {
                        val = 1000;
                      }

                      // Maximum
                      if (val > 72000) {
                        val = 72000;
                      }

                      // Force multiples of 1000
                      val = Math.round(val / 1000) * 1000;

                      if (val < 1000) val = 1000;
                      if (val > 72000) val = 72000;

                      setQuantity(String(val));
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[160px] bg-white outline-none"
                  />

                  <span className="text-[11px] text-gray-500 block mt-1">
                    (Min Qty. : 1,000, Max Qty. : 72,000)
                  </span>
                </div>
              </div>
              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full max-w-[200px] bg-white outline-none"
                  value={printing}
                  onChange={e => setPrinting(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="1 Side">1 Side</option> <option value="1 Side with Black Back Printing">1 Side with Black Back Printing</option> <option value="2 Side">2 Side</option>
                </select>
              </div>

              {/* Privacy Packing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="gc_privacy" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="gc_privacy" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="matt_uv_regular_file"
              />

              {/* Pricing */}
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

function MattLaminationCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("Matt Lamination");
  const [quantity, setQuantity] = useState("1000");
  const [printing, setPrinting] = useState("");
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
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    Number(quantity) >= 1000
  );

  const breakdown = useMemo(() => {
    const qty = Math.max(1000, Number(quantity) || 1000);
    const multiplier = qty / 1000;
    const base = 918.0 * multiplier;
    const tax = base * 0.18;
    return {
      subtotal: base,
      discount: 0,
      tax,
      shipping: 0,
      amountPayable: base + tax,
    };
  }, [quantity]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1000, {
      name: orderName,
      variant: selectedVariant,
      printing,
      privacy: privacyPacking,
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
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black mb-8 border-b pb-4 w-full font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Category
        </Link>

        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Matt Lamination" />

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
                <label className="font-bold text-right text-gray-700">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 h-10 text-sm"
                  value={selectedVariant}
                  onChange={e => setSelectedVariant(e.target.value)}
                >
                  <option value="Matt Lamination">Matt Lamination</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">Quantity</label>
                <div>
                  <Input
                    type="number"
                    min={1000}
                    step={1000}
                    value={quantity}
                    onChange={(e) => {
                      const value = Number(e.target.value);

                      if (value >= 1000 && value % 1000 === 0) {
                        setQuantity(String(value));
                      }
                    }}
                    className="border border-gray-300 p-2 w-full bg-white outline-none"
                  />                  <span className="text-[11px] text-gray-500 block mt-1">(Min Qty. : 1000)</span>
                </div>
              </div>

              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={printing} onChange={e => setPrinting(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              {/* Privacy Packing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_matt_lam" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_matt_lam" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              {/* File Option */}
              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="matt_lam_file"
              />

              {/* Pricing */}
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

function GlossTextureCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("Gloss + Texture");
  const [quantity, setQuantity] = useState("1000");
  const [printing, setPrinting] = useState("");
  const [textureType, setTextureType] = useState("");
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
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    textureType && textureType !== "--Select--" &&
    Number(quantity) >= 1000
  );

  const breakdown = useMemo(() => {
    const qty = Math.max(1000, Number(quantity) || 1000);
    const multiplier = qty / 1000;
    const base = 1258.0 * multiplier;
    const tax = base * 0.18;
    return {
      subtotal: base,
      discount: 0,
      tax,
      shipping: 0,
      amountPayable: base + tax,
    };
  }, [quantity]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1000, {
      name: orderName,
      variant: selectedVariant,
      printing,
      textureType,
      privacy: privacyPacking,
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
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black mb-8 border-b pb-4 w-full font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Category
        </Link>

        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Gloss + Texture" />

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
                <label className="font-bold text-right text-gray-700">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 h-10 text-sm"
                  value={selectedVariant}
                  onChange={e => setSelectedVariant(e.target.value)}
                >
                  <option value="Gloss + Texture">Gloss + Texture</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">Quantity</label>
                <div>
                  <Input
                    type="number"
                    min={1000}
                    step={1}
                    disabled
                    defaultValue={quantity}
                    className="border border-gray-300 p-2 w-full bg-gray-100 outline-none cursor-not-allowed" />
                  <span className="text-[11px] text-gray-500 block mt-1">(Min Qty. : 1000)</span>
                </div>
              </div>

              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={printing} onChange={e => setPrinting(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              {/* Texture Type */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Select Texture Type</label>
                <select className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm" value={textureType} onChange={e => setTextureType(e.target.value)}>
                  <option value="--Select--">--Select--</option>
                  {Array.from({ length: 8 }, (_, i) => (
                    <option key={101 + i} value={`Texture No. ${101 + i}`}>Texture No. {101 + i}</option>
                  ))}
                </select>
              </div>

              {/* Privacy Packing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_gloss_texture" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_gloss_texture" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              {/* File Option */}
              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="gloss_texture_file"
              />

              {/* Pricing */}
              {/* Pricing */}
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

function WithoutLaminationCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [quantity, setQuantity] = useState("1000");
  const [selectedProduct, setSelectedProduct] = useState("Without Coated");
  const [printing, setPrinting] = useState("");
  const [privacyPacking, setPrivacyPacking] = useState("Not Required");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const MIN_QTY = 1000;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    Number(quantity) >= MIN_QTY
  );

  const breakdown = useMemo(() => {
    const qty = Math.max(MIN_QTY, Number(quantity) || MIN_QTY);
    const multiplier = qty / 1000;
    let base = 408.0;
    if (printing === "Both Side") base = 528.0;
    else if (printing === "Single Side + Black Back Printing") base = 420.0;
    const subtotal = base * multiplier;
    const tax = subtotal * 0.18;
    return {
      subtotal,
      discount: 0,
      tax,
      shipping: 0,
      amountPayable: subtotal + tax,
    };
  }, [quantity, printing]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || MIN_QTY, {
      name: orderName,
      variant: selectedProduct,
      printing,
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
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-black mb-8 border-b pb-4 w-full font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Category
        </Link>

        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-12 items-start">
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="Without Lamination" />

            <div className="w-full">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* RIGHT: Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold bg-gray-50 p-3 text-center text-blue-800 border uppercase">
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
                  value={selectedProduct}
                  onChange={e => setSelectedProduct(e.target.value)}
                >
                  <option value="Without Coated">Without Coated</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">
                  Quantity
                </label>

                <div>
                  <Input
                    type="number"
                    min={1000}
                    step={1000}
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                    }}
                    onBlur={() => {
                      let val = Number(quantity);

                      if (!val || val < 1000) {
                        val = 1000;
                      }

                      // Force 1000, 2000, 3000, 4000...
                      val = Math.ceil(val / 1000) * 1000;

                      setQuantity(String(val));
                    }}
                    className="border border-gray-300 p-2 w-full bg-white outline-none"
                  />

                  <span className="text-[11px] text-gray-500 block mt-1">
                    (Min Qty. : 1,000)
                  </span>
                </div>
              </div>

              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm font-bold text-gray-800"
                  value={printing}
                  onChange={e => setPrinting(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Single Side + Black Back Printing">Single Side + Black Back Printing</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              {/* Privacy Packing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_no_lam" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_no_lam" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              {/* File Option */}
              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="no_lamination_file"
              />

              {/* Pricing */}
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
const RegularGlossSmallCustomizer = RegularGlossCustomizer;
const RegularWithoutSmallCustomizer = RegularGlossCustomizer;
function MattUVRegularCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("400 GSM Matt + Spot UV");
  const [quantity, setQuantity] = useState("1000");
  const [printing, setPrinting] = useState("--Select--");
  const [uvSide, setUvSide] = useState("--Select--");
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
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Reset UV side when printing type changes
  const handlePrintingChange = (val: string) => {
    setPrinting(val);
    setUvSide("--Select--");
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    uvSide && uvSide !== "--Select--" &&
    Number(quantity) >= 1000
  );

  const breakdown = useMemo(() => {
    const qty = Math.max(1000, Number(quantity) || 1000);
    const multiplier = qty / 1000;

    let baseRate = 0;
    if (printing === "Single Side Printing + Single Side UV") {
      baseRate = 1258.0;
    } else if (printing === "Both Side Printing + Single UV") {
      baseRate = 1298.0;
    } else if (printing === "Both Side Printing + Both Side UV") {
      baseRate = 1498.0;
    }

    const subtotal = baseRate * multiplier;
    const gst = subtotal * 0.18;
    const total = subtotal + gst;

    return {
      subtotal,
      discount: 0,
      tax: gst,
      shipping: 0,
      amountPayable: total,
    };
  }, [quantity, printing]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      if (!printing || printing === "--Select--") {
        toast.error("Please select Printing Type");
      } else if (!uvSide || uvSide === "--Select--") {
        toast.error("Please select Spot UV Side");
      } else {
        toast.error("Please select all options before placing order");
      }
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1000, {
      name: orderName,
      variant: selectedVariant,
      printing,
      uvSide,
      privacy: privacyPacking,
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
                      "/assets/Visiting-cards/400-GSM-Card.png",
                      "/assets/Visiting-cards/400-GSM-Card2.png",
                      "/assets/400 (1).png",
                      "/assets/400 (2).png",
                      "/assets/Visiting-cards/400 GSM.jpg",
                      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
                    ]
              }}
              filePreview={filePreview}
              badgeText="400 GSM Matt + Spot UV"
            />

            <div className="w-full">
              <FullProductDetails product={product} />
            </div>
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50 text-blue-800">
              ADD ORDER - 400 GSM CARDS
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
                <label className="font-bold text-right text-gray-700">Select Product</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 h-10 text-sm"
                  value={selectedVariant}
                  onChange={e => setSelectedVariant(e.target.value)}
                >
                  <option value="400 GSM Matt + Spot UV">400 GSM Matt + Spot UV</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">Quantity</label>
                <div>
                  <Input
                    type="number"
                    min={1000}
                    step={1000}
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                    }}
                    onBlur={() => {
                      const value = Number(quantity);
                      if (!value || value < 1000) {
                        setQuantity("1000");
                        return;
                      }
                      setQuantity(String(Math.ceil(value / 1000) * 1000));
                    }}
                    className="border border-gray-300 p-2 w-full bg-white outline-none font-bold"
                  />
                  <span className="text-[11px] text-gray-500 block mt-1">(Min Qty: 1000 | 10 Table / 1000 to 2000)</span>
                </div>
              </div>

              {/* Printing Type */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing Type</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm font-semibold text-gray-800"
                  value={printing}
                  onChange={e => handlePrintingChange(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side Printing + Single Side UV">Single Side Printing + Single Side UV (₹1,484.44)</option>
                  <option value="Both Side Printing + Single UV">Both Side Printing + Single UV (₹1,531.64)</option>
                  <option value="Both Side Printing + Both Side UV">Both Side Printing + Both Side UV (₹1,767.64)</option>
                </select>
              </div>

              {/* Spot UV Area */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Spot UV Side</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={uvSide}
                  onChange={e => setUvSide(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  {printing === "Both Side Printing + Both Side UV" ? (
                    <option value="Both Side">Both Side UV</option>
                  ) : printing === "Single Side Printing + Single Side UV" || printing === "Both Side Printing + Single UV" ? (
                    <>
                      <option value="Front Side">Front Side UV</option>
                      <option value="Back Side">Back Side UV</option>
                    </>
                  ) : (
                    <>
                      <option value="Front Side">Front Side UV</option>
                      <option value="Back Side">Back Side UV</option>
                      <option value="Both Side">Both Side UV</option>
                    </>
                  )}
                </select>
              </div>

              {/* Privacy Packing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6 text-sm">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_400_lam" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="privacy_400_lam" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              {/* File Option */}
              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="400_uv_file"
              />

              {/* Pricing Breakdown Table */}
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

              {/* Buy Now Button */}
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

// PAMPHLET CONFIGURATOR

export {
  MattTextureCustomizer,
  RegularGlossCustomizer,
  GlossCoatedCustomizer,
  RegularGlossSmallCustomizer,
  RegularWithoutSmallCustomizer,
  MattUVRegularCustomizer,
  MattLaminationCustomizer,
  GlossTextureCustomizer,
  WithoutLaminationCustomizer,
};
