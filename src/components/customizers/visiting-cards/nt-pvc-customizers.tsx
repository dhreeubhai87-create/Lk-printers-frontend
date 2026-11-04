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

function NT180MicronCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [quantity, setQuantity] = useState<string | number>("1000");
  const [selectedProduct, setSelectedProduct] = useState("180 Micron NT Card + Gloss UV Coating");
  const [printing, setPrinting] = useState("");
  const [glossArea, setGlossArea] = useState("");
  const [privacyPacking, setPrivacyPacking] = useState("Not Required");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const handleProductChange = (val: string) => {
    setSelectedProduct(val);
    setGlossArea("");
    const nextMin = val === "180 Micron NT Card + Gloss UV Coating" ? 1000 : 100;
    if (Number(quantity) < nextMin) {
      setQuantity(nextMin.toString());
    }
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    (selectedProduct !== "180 Micron NT Card + Drip-Off" || (glossArea && glossArea !== "--Select--")) &&
    Number(quantity) >= (selectedProduct === "180 Micron NT Card + Gloss UV Coating" ? 1000 : 100)
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const breakdown = useMemo(() => {
    let finishingIds: string[] = [];
    if (selectedProduct === "180 Micron NT Card + Gloss UV Coating") {
      finishingIds = ["gloss-uv"];
    } else if (selectedProduct === "180 Micron NT Card + Drip-Off") {
      finishingIds = ["drip-off"];
    }

    const colorId = printing === "Single Side" ? "single" : "both";

    return calculatePrice(product, {
      sizeId: "standard",
      paperId: "pvc180",
      colorId,
      finishingIds,
      quantity: Number(quantity) || 0,
      express: false
    });
  }, [product, quantity, selectedProduct, printing]);

  if (!breakdown) return null;

  const productDetails = useMemo(() => {
    switch (selectedProduct) {
      case "180 Micron NT":
        return {
          code: "VC-12-A",
          class: "Classic",
          core: "PVC White NT Sheet",
          production: "2 days",
          lamination: "Without Lamination",
          look: "Product has natural look"
        };
      case "180 Micron NT Card + Drip-Off":
        return {
          code: "VC-12-C",
          class: "Premium",
          core: "PVC with Drip-Off",
          production: "3 days",
          lamination: "Drip-Off",
          look: "Product has premium textured feel"
        };
      case "180 Micron NT Card + Gloss UV Coating":
      default:
        return {
          code: "VC-12-B",
          class: "Classic",
          core: "PVC with shiny Gloss",
          production: "2 days",
          lamination: "Gloss",
          look: "Product has vibrant look"
        };
    }
  }, [selectedProduct]);

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    const minQty = selectedProduct === "180 Micron NT Card + Gloss UV Coating" ? 1000 : 100;

    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || minQty, {
      name: orderName,
      product: selectedProduct,
      printing,
      glossArea,
      privacy: privacyPacking,
      pressline
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  const dynamicNTImages = useMemo(() => {
    switch (selectedProduct) {
      case "180 Micron NT":
        return [
          "/assets/Visiting-cards/nt.png",
          "/assets/Visiting-cards/nt-back.png",
          "/assets/Visiting-cards/NT.jpg"
        ];
      case "180 Micron NT Card + Drip-Off":
        return [
          "/assets/Visiting-cards/nt03.png",
          "/assets/Visiting-cards/nt03-2.png",
          "/assets/Visiting-cards/NT03.jpg"
        ];
      case "180 Micron NT Card + Gloss UV Coating":
      default:
        return [
          "/assets/Visiting-cards/nt01.png",
          "/assets/Visiting-cards/nt01-back.png",
          "/assets/Visiting-cards/NT01.jpg"
        ];
    }
  }, [selectedProduct]);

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
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery
              product={{ ...product, images: dynamicNTImages }}
              filePreview={filePreview}
              badgeText={selectedProduct}
            />

            <div className="space-y-8 text-[13px] leading-relaxed text-gray-800 w-full">
              <div className="text-lg font-bold text-blue-900 border-b-2 border-blue-900 pb-1 mb-4">
                Lk Printers Of India Limited
              </div>

              {/* Product Description */}
              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Product Description</h4>
                <ul className="space-y-1">
                  <li>● Product Ref. : VC/11th Edition</li>
                  <li>● Product Code : {productDetails.code}</li>
                  <li>● Product Class : {productDetails.class}</li>
                  <li>● Product Core : {productDetails.core}</li>
                  <li>● Paper Quality : PVC 180 Micron</li>
                  <li>● Production Time : {productDetails.production}</li>
                  <li>● Lamination Type : {productDetails.lamination}</li>
                  <li>● {productDetails.look}</li>
                  <li>● Both Side Printing Option Available</li>
                </ul>
              </div>

              <div>
                <ul className="space-y-1">
                  <li>● We are India's No. 1 Visiting card manufacturer</li>
                  <li>● Printing with latest Komori offset machines (2023 Model)</li>
                  <li>● Innovative, Advanced & Equipped Post Printing Unit</li>
                  <li>● Constant quality with reasonable price</li>
                </ul>
              </div>

              {/* Points to be Noted */}
              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Points to be Noted</h4>
                <ul className="space-y-1">
                  <li>● Size Must be as below:</li>
                  <li className="ml-4">Card Design Size : W: 90.00 mm X H: 54.00 mm</li>
                  <li className="ml-4">Text / Matter Area : W: 80.00 mm X H: 44.00 mm</li>
                  <li className="ml-4">Size After Cutting : W: 87.00 mm x H: 51.00 mm</li>
                  <li>● The color saturation and print quality on these cards is extremely high, great for more colorful or darker designs.</li>
                  <li>● Use high-resolution imagery for the clearest & sharpest results.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* RIGHT: Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50 text-blue-900">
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
                  onChange={e => handleProductChange(e.target.value)}
                >
                  <option value="--Select Product--">--Select Product--</option>
                  <option value="180 Micron NT">180 Micron NT</option>
                  <option value="180 Micron NT Card + Gloss UV Coating">180 Micron NT Card + Gloss UV Coating</option>
                  <option value="180 Micron NT Card + Drip-Off">180 Micron NT Card + Drip-Off</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  Quantity
                </label>

                <div className="flex flex-col">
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

                      // 1000, 2000, 3000, 4000...
                      setQuantity(String(Math.ceil(value / 1000) * 1000));
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[200px] rounded-none bg-white outline-none font-bold"
                  />

                  <span className="text-[11px] text-gray-500 mt-1">
                    (Min Qty. : 1,000)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={printing}
                  onChange={e => { setPrinting(e.target.value); setGlossArea("--Select--"); }}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              {selectedProduct === "180 Micron NT Card + Drip-Off" && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Gloss Area</label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none"
                    value={glossArea}
                    onChange={e => setGlossArea(e.target.value)}
                  >
                    <option value="--Select--">--Select--</option>
                    <option value="Not Required (All Drip-Off Area)">Not Required (All Drip-Off Area)</option>
                    <option value="Front Side">Front Side</option>
                    {printing === "Both Side" && (
                      <>
                        <option value="Back Side">Back Side</option>
                        <option value="Both Side">Both Side</option>
                      </>
                    )}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="nt_privacy" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="nt_privacy" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>



              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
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
                giftText="To be Printed on Free Gift (Key Chain)"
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

function NT800MicronCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("800 Micron + Velvet");
  const [quantity, setQuantity] = useState("100");
  const [printing, setPrinting] = useState("--Select--");
  const [spotUv, setSpotUv] = useState("--Select--");
  const [foil, setFoil] = useState("--Select--");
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
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const isAllOptionsSelected = Boolean(
    printing && printing !== "--Select--" &&
    spotUv && spotUv !== "--Select--" &&
    foil && foil !== "--Select--" &&
    dieShape && dieShape !== "--Select--"
  );

  const breakdown = useMemo(() => {
    if (!product) return null;
    let finishingIds: string[] = [];
    if (spotUv === "1 Side Only") finishingIds.push("spot-uv");
    if (foil !== "--Select--" && foil !== "Not Required") finishingIds.push("foil");
    if (dieShape !== "--Select--" && dieShape !== "Not Required") finishingIds.push("die-cut");

    const paperId = product?.paper_types?.find(pt => pt.label === selectedProduct)?.id || "800-micron-velvet";

    return calculatePrice(product, {
      sizeId: "standard",
      paperId: paperId,
      colorId: "both",
      finishingIds,
      quantity: Number(quantity) || 100,
      express: false
    });
  }, [product, quantity, selectedProduct, spotUv, foil, dieShape]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (printing === "--Select--") { toast.error("Please select Printing"); return; }
    if (spotUv === "--Select--") { toast.error("Please select Spot UV"); return; }
    if (foil === "--Select--") { toast.error("Please select Foil"); return; }
    if (dieShape === "--Select--") { toast.error("Please select Die Shape"); return; }

    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 100, {
      name: orderName,
      product: selectedProduct,
      printing,
      spotUv,
      foil,
      dieShape,
      privacy: privacyPacking,
      fileOption,
      pressline
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  const productInfo = useMemo(() => {
    switch (selectedProduct) {
      case "800 Micron + Matt":
        return {
          code: "VC-10-B",
          core: "PVC White with Smooth Matte",
          lamination: "Matt",
          look: "Product has natural look"
        };
      case "800 Micron Silver + Gloss":
        return {
          code: "VC-10-C",
          core: "Silver PVC with Gloss",
          lamination: "Gloss",
          look: "Product has metallic silver look"
        };
      case "800 Micron Gold + Gloss":
        return {
          code: "VC-10-D",
          core: "Gold PVC with Gloss",
          lamination: "Gloss",
          look: "Product has metallic gold look"
        };
      case "800 Micron + Velvet":
      default:
        return {
          code: "VC-10-A",
          core: "PVC White with Luxury velvet",
          lamination: "Velvet",
          look: "Product has Soft feel with Luxury look"
        };
    }
  }, [selectedProduct]);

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
          {/* LEFT: Image & Descriptions */}
          <div className="flex flex-col items-center lg:items-stretch">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} badgeText="800 Micron Fusing NT" />

            <div className="space-y-8 text-[13px] leading-relaxed text-gray-800 w-full">


              {/* Product Description */}
              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Product Description</h4>
                <ul className="space-y-1">
                  <li>● Product Ref. : VC/11th Edition (Sample File)</li>
                  <li>● Product Code : {productInfo.code}</li>
                  <li>● Product Class : Premium</li>
                  <li>● Product Core : {productInfo.core}</li>
                  <li>● Paper Quality : PVC Thickness 800 Micron</li>
                  <li>● Production Time : Start from file upload</li>
                  <li className="ml-4">3 Days : Without UV</li>
                  <li className="ml-4">5 Days : With UV</li>
                  <li>● Lamination Type : {productInfo.lamination}</li>
                  <li>● {productInfo.look}</li>
                  <li>● Both Side Printing Option Available</li>
                </ul>
              </div>

              <div>
                <ul className="space-y-1">
                  <li>● We are India's No. 1 Visiting card manufacturer</li>
                  <li>● Printing with latest Komori offset machines (2023 Model)</li>
                  <li>● Innovative, Advanced & Equipped Post Printing Unit</li>
                  <li>● Constant quality with reasonable price</li>
                </ul>
              </div>

              {/* Points to be Noted */}
              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Points to be Noted</h4>
                <ul className="space-y-1">
                  <li>● Size Must be as below:</li>
                  <li className="ml-4">Card Design Size : W: 96.00 mm X H: 58.00 mm</li>
                  <li className="ml-4">Text / Matter Area : W: 84.00 mm X H: 46.00 mm</li>
                  <li className="ml-4">Size After Cutting : W: 90.00 mm x H: 53.00 mm</li>
                  <li>● The color saturation and print quality on these cards is extremely high, great for more colorful or darker designs.</li>
                  <li>● Use high-resolution imagery for the clearest & sharpest results.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* RIGHT: Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50 text-blue-900">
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
                  <option value="800 Micron + Velvet">800 Micron + Velvet</option>
                  <option value="800 Micron + Matt">800 Micron + Matt</option>
                  <option value="800 Micron Silver + Gloss">800 Micron Silver + Gloss</option>
                  <option value="800 Micron Gold + Gloss">800 Micron Gold + Gloss</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  Quantity
                </label>
                <div className="flex flex-col">
                  <select
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    className="border border-gray-300 p-2 w-full max-w-[120px] bg-white outline-none"
                  >
                    <option value="100">100</option>
                    <option value="500">500</option>
                    <option value="1000">1000</option>
                  </select>
                  <span className="text-[10px] text-gray-500 font-bold mt-1">(Min Qty. : 100)</span>
                </div>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-gray-800"
                  value={printing}
                  onChange={e => setPrinting(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="1 Side">1 Side</option>
                  <option value="2 Side">2 Side</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Spot UV</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-gray-800"
                  value={spotUv}
                  onChange={e => setSpotUv(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Not Required">Not Required</option>
                  <option value="1 Side Only">1 Side Only</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Foil</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-gray-800"
                  value={foil}
                  onChange={e => setFoil(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Not Required">Not Required</option>
                  <option value="Gold - 1 Side">Gold - 1 Side</option>
                  <option value="Gold - 2 Side">Gold - 2 Side</option>
                  <option value="Silver - 1 Side">Silver - 1 Side</option>
                  <option value="Silver - 2 Side">Silver - 2 Side</option>
                  <option value="Red - 1 Side">Red - 1 Side</option>
                  <option value="Red - 2 Side">Red - 2 Side</option>
                  <option value="Green - 1 Side">Green - 1 Side</option>
                  <option value="Green - 2 Side">Green - 2 Side</option>
                  <option value="Blue - 1 Side">Blue - 1 Side</option>
                  <option value="Blue - 2 Side">Blue - 2 Side</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Die Shape</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-gray-800"
                  value={dieShape}
                  onChange={e => setDieShape(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Die No. 1 New All Corner Round">Die No. 1 New All Corner Round</option>
                  <option value="Die No. 2 All Corner Round">Die No. 2 All Corner Round</option>
                  <option value="Not Required">Not Required</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="nt800_privacy" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="nt800_privacy" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.subtotal}
                gstAmount={breakdown.subtotal * 0.18}
                amountPayable={breakdown.subtotal * 1.18}
                isAllOptionsSelected={isAllOptionsSelected}
              />

              <PresslineSection
                pressline={pressline}
                setPressline={setPressline}
                giftText="To be Printed on Free Gift (Key Chain)"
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

export { NT180MicronCustomizer, NT800MicronCustomizer };
