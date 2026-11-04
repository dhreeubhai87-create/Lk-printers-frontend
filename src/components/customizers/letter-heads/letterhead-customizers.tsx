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

function LetterheadCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedPrinting, setSelectedPrinting] = useState("");
  const [selectedBinding, setSelectedBinding] = useState("");
  const [selectedSpotUV, setSelectedSpotUV] = useState("");
  const [selectedFoil, setSelectedFoil] = useState("");
  const [selectedFoilColor, setSelectedFoilColor] = useState("");
  const [selectedCutting, setSelectedCutting] = useState("");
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
    const baseName = product.features?.[0]?.split(",")[0] || product.name;

    // Base options (no finishing)
    product.sizes.forEach(s => {
      options.push({
        id: `none|${s.id}`,
        label: `Letter Head - ${baseName} ( ${s.label} )`,
        sizeId: s.id,
        finishingId: ""
      });
    });

    // Finishing options
    if (
      product.slug !== "letterheads-70gsm-maplitho" &&
      product.slug !== "letterheads-90gsm-sunshine" &&
      product.slug !== "letterheads-115gsm-sunshine" &&
      !(product.name.includes("100 GSM") && product.name.includes("Bond"))
    ) {
      (product.finishing_options || []).forEach(f => {
        product.sizes.forEach(s => {
          options.push({
            id: `${f.id}|${s.id}`,
            label: `Letter Head - ${baseName} + ${f.label} ( ${s.label} )`,
            sizeId: s.id,
            finishingId: f.id
          });
        });
      });
    }

    return options;
  }, [product]);

  // Variant-specific metadata
  const isDeo = product.slug === "letterheads-100gsm-deo";
  const isSunshine115 = product.slug === "letterheads-115gsm-sunshine";
  const isSunshine90 = product.slug === "letterheads-90gsm-sunshine" || product.name.includes("90 GSM");
  const isMaplitho70 = product.slug === "letterheads-70gsm-maplitho" || product.name.includes("70 GSM");
  const isBond100 = product.slug === "letterheads-100gsm-bond" || (product.name.includes("100 GSM") && product.name.includes("Bond"));

  useEffect(() => {
    setSelectedVariantId(productOptions[0]?.id || "");
    setQuantity(isDeo ? 500 : 1000);
    setSelectedPrinting("");
    setSelectedBinding("");
    setSelectedSpotUV("");
    setSelectedFoil("");
    setSelectedFoilColor("");
    setOrderName("");
    setPressline("");
  }, [product.id, productOptions, isDeo]);

  const selectedOption = productOptions.find(o => o.id === selectedVariantId);
  const isUV = Boolean(selectedOption?.label.includes("UV"));
  const isFoil = Boolean(selectedOption?.label.includes("Foil"));

  const isAllOptionsSelected = Boolean(
    selectedVariantId &&
    selectedPrinting && selectedPrinting !== "--Select--" &&
    selectedBinding && selectedBinding !== "--Select--" &&
    (!isUV || (selectedSpotUV && selectedSpotUV !== "--Select--")) &&
    (!isFoil || (
      selectedFoil && selectedFoil !== "--Select--" &&
      selectedFoilColor && selectedFoilColor !== "--Select--"
    )) &&
    Number(quantity) >= (isDeo ? 500 : 1000)
  );

  const breakdown = useMemo(() => {
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    const qty = Number(quantity) || (isDeo ? 500 : 1000);

    let baseRate = 0; // pre-tax base rate for minimum batch (1000 or 500)
    let is500Batch = false;

    const isBindingAdded = selectedBinding.toLowerCase().includes("pad") || selectedBinding.toLowerCase().includes("pocket");

    if (isMaplitho70) {
      // 70 GSM Maplitho: 1000 Qty -> Not Req: 1709 (2016.62 GST), Pad/Pocket: 1909 (2252.62 GST)
      baseRate = isBindingAdded ? 1909 : 1709;
    } else if (isSunshine90) {
      // 90 GSM Sunshine: 1000 Qty -> Not Req: 2239 (2642.02 GST), Pad/Pocket: 2439 (2878.02 GST)
      baseRate = isBindingAdded ? 2439 : 2239;
    } else if (isBond100) {
      // 100 GSM Bond: 1000 Qty -> Not Req: 2499 (2948.82 GST), Pad/Pocket: 2699 (3184.82 GST)
      baseRate = isBindingAdded ? 2699 : 2499;
    } else if (isDeo) {
      // 100 GSM Deo: 500 Qty -> Single: 1199 (1414.82 GST) / 1299 (1532.82 GST), Both: 1559 (1839.62 GST) / 1659 (1957.62 GST)
      is500Batch = true;
      const isBothSide = selectedPrinting === "Both Side";
      if (isBothSide) {
        baseRate = isBindingAdded ? 1659 : 1559;
      } else {
        baseRate = isBindingAdded ? 1299 : 1199;
      }
    } else if (isSunshine115) {
      // 115 GSM Sunshine: 1000 Qty -> Not Req: 2379 (2807.22 GST), Pad/Pocket: 2579 (3043.22 GST)
      baseRate = isBindingAdded ? 2579 : 2379;
    } else {
      const fallback = calculatePrice(product, {
        sizeId: selectedOption?.sizeId || "",
        paperId: product.paper_types[0]?.id || "",
        colorId: "cmyk",
        finishingIds: selectedOption?.finishingId ? [selectedOption.finishingId] : [],
        quantity: qty,
        express: false
      });
      const applicableCost = fallback.subtotal - fallback.discount;
      const gst = Math.round(applicableCost * 0.18 * 100) / 100;
      const amountPayable = Math.round((applicableCost + gst) * 100) / 100;
      return {
        subtotal: applicableCost,
        discount: fallback.discount,
        total: amountPayable,
        applicableCost,
        gst,
        amountPayable,
      };
    }

    const multiplier = is500Batch ? qty / 500 : qty / 1000;
    const applicableCost = Math.round(baseRate * multiplier * 100) / 100;
    const gst = Math.round(applicableCost * 0.18 * 100) / 100;
    const amountPayable = Math.round((applicableCost + gst) * 100) / 100;

    return {
      subtotal: applicableCost,
      discount: 0,
      total: amountPayable,
      applicableCost,
      gst,
      amountPayable,
    };
  }, [product, productOptions, selectedVariantId, quantity, selectedBinding, selectedPrinting, isMaplitho70, isSunshine90, isBond100, isDeo, isSunshine115]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    const hasUV = selectedOption?.label.includes("UV");
    const hasFoil = selectedOption?.label.includes("Foil");

    if (!selectedVariantId) {
      toast.error("Please select a Product");
      return;
    }
    if (!selectedPrinting) {
      toast.error("Please select Printing Detail");
      return;
    }
    if (!selectedBinding) {
      toast.error("Please select Binding Detail");
      return;
    }
    if (hasUV && !selectedSpotUV) {
      toast.error("Please select Spot UV Detail");
      return;
    }
    if (hasFoil && (!selectedFoil || !selectedFoilColor)) {
      toast.error("Please select Foil Details");
      return;
    }
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }

    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      orderName,
      variant: selectedOption?.label,
      printing: selectedPrinting,
      binding: selectedBinding,
      spotUv: selectedSpotUV,
      foil: selectedFoil,
      foilColor: selectedFoilColor,
      cutting: selectedCutting,
      pressline,
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  const getProductMetadata = () => {
    if (isBond100) {
      return {
        ref: "LH/03rd Edition (Sample File)",
        code: "LH-3",
        class: "Classic",
        size: "A4 (8.26\" X 11.69\")",
        core: "Excellent Printing with Latest Machines",
        time: "Within 48 hours from file upload",
        paper: "100 GSM Bond",
        printing: "Single Side",
        uvNote: false
      };
    }
    if (isDeo) {
      const selectedOption = productOptions.find(o => o.id === selectedVariantId);
      const hasUV = selectedOption?.label.includes("UV");
      const hasFoil = selectedOption?.label.includes("Foil");

      if (hasFoil) {
        return {
          ref: "LH/03rd Edition (Sample File)",
          code: "LH-4B",
          class: "Premium",
          size: "Letter Size (8.5\" X 11\")",
          core: "Excellent Printing with UV Effects",
          time: "Within 72 hours from file upload",
          paper: "100 GSM Deo",
          printing: "Single Side / Both Side",
          uvNote: true
        };
      } else if (hasUV) {
        return {
          ref: "LH/03rd Edition (Sample File)",
          code: "LH-4A",
          class: "Premium",
          size: "Letter Size (8.5\" X 11\")",
          core: "Excellent Printing with UV Effects",
          time: "Within 72 hours from file upload",
          paper: "100 GSM Deo",
          printing: "Single Side / Both Side",
          uvNote: true
        };
      } else {
        return {
          ref: "LH/03rd Edition",
          code: "LH-4",
          class: "Premium",
          size: "Size - A4 (8.26\" X 11.69\") , Letter Size (8.5\" X 11.0\")",
          core: "Excellent Printing",
          time: "Within 72 hours from file upload",
          paper: "100 GSM Deo",
          printing: "Single Side / Both Side",
          uvNote: false
        };
      }
    }
    if (isSunshine115) {
      return {
        ref: "LH/03rd Edition",
        code: "LH-5",
        class: "Classic",
        size: "Size - A4 (8.26\" X 11.69\") , Letter Size (8.5\" X 11.0\")",
        core: "Excellent Printing with Latest Machines",
        time: "Within 48 hours from file upload",
        paper: "115 GSM Sunshine",
        printing: "Single Side",
        uvNote: false
      };
    }
    if (isSunshine90) {
      return {
        ref: "LH/03rd Edition (Sample File)",
        code: "LH-2",
        class: "Regular",
        size: "A4 Size (8.26\" X 11.69\")",
        core: "Excellent Printing with Latest Machines",
        time: "Within 48 hours from file upload",
        paper: "90 GSM Sunshine",
        printing: "Single Side",
        uvNote: false
      };
    }
    if (isMaplitho70) {
      return {
        ref: "LH/03rd Edition (Sample File)",
        code: "LH-1",
        class: "Regular",
        size: "Size - A4 (8.26\" X 11.69\") , Letter Size (8.5\" X 11.0\")",
        core: "Excellent Printing with Latest Machines",
        time: "Within 48 hours from file upload",
        paper: "70 GSM Maplitho",
        printing: "Single Side",
        uvNote: false
      };
    }
    return {
      ref: "Standard",
      code: `LH-${product.id}`,
      class: "Premium",
      size: "Size - A4 (8.26\" X 11.69\") , Letter Size (8.5\" X 11.0\")",
      core: "Standard Offset Letterheads",
      time: "2-3 Working Days",
      paper: "Standard Quality",
      printing: "Single Side",
      uvNote: false
    };
  };

  const meta = getProductMetadata();

  const letterheadImages = useMemo(() => {
    let primary = "/assets/Letter head/A-1.jpg";
    if (isSunshine90) primary = "/assets/Letter head/A-2.jpg";
    else if (isBond100) primary = "/assets/Letter head/A-3.jpg";
    else if (isDeo) primary = "/assets/Letter head/A-4.jpg";
    else if (isSunshine115) primary = "/assets/Letter head/A-5.jpg";

    const all = [
      "/assets/Letter head/A-1.jpg",
      "/assets/Letter head/A-2.jpg",
      "/assets/Letter head/A-3.jpg",
      "/assets/Letter head/A-4.jpg",
      "/assets/Letter head/A-5.jpg"
    ];
    return [primary, ...all.filter(img => img !== primary)];
  }, [isMaplitho70, isSunshine90, isBond100, isDeo, isSunshine115]);

  const [activeLetterheadImgIdx, setActiveLetterheadImgIdx] = useState(0);

  useEffect(() => {
    setActiveLetterheadImgIdx(0);
  }, [product.id, selectedVariantId]);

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
                  src={letterheadImages[activeLetterheadImgIdx] || letterheadImages[0]}
                  alt={product.name}
                  className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>

            {/* Thumbnail Row */}
            {!filePreview && letterheadImages.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-[450px] mx-auto w-full">
                {letterheadImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveLetterheadImgIdx(idx)}
                    className={`relative w-16 h-12 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${
                      activeLetterheadImgIdx === idx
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
                  <li>● Product Ref. : {meta.ref}</li>
                  <li>● Product Code : {meta.code}</li>
                  <li>● Product Class : {meta.class}</li>
                  <li>● Product Size : {meta.size}</li>
                  <li>● Product Core : {meta.core}</li>
                  <li>● Production Time : {meta.time}</li>
                  <li>● Paper Quality : {meta.paper}</li>
                  <li>● Printing Options : {meta.printing}</li>
                  <li>● Price discount applicable (System auto calculate) with increase in Quantity</li>
                  {meta.uvNote && <li>● UV effects will be single side only</li>}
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
            <div className="flex items-center justify-between p-3 border uppercase bg-gray-50 text-gray-800">
              <h1 className="text-xl font-bold">ADD ORDER</h1>
            </div>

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
                  className="border border-gray-300 p-2 w-full bg-white outline-none font-bold text-blue-800 uppercase"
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
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={selectedPrinting}
                  onChange={e => setSelectedPrinting(e.target.value)}
                >
                  <option value="">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  {isDeo && <option value="Both Side">Both Side</option>}
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Binding</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={selectedBinding}
                  onChange={e => setSelectedBinding(e.target.value)}
                >
                  <option value="">--Select--</option>
                  <option value="Not Required">Not Required</option>
                  <option value="Pad (10 x 100 letter heads)">Pad (10 x 100 letter heads)</option>
                  <option value="Pockets (10 x 100 Letter Heads)">Pockets (10 x 100 Letter Heads)</option>
                </select>
              </div>

              {productOptions.find(o => o.id === selectedVariantId)?.label.includes("UV") && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Spot UV</label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none"
                    value={selectedSpotUV}
                    onChange={e => setSelectedSpotUV(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    <option value="Front Side">Front Side</option>
                  </select>
                </div>
              )}

              {productOptions.find(o => o.id === selectedVariantId)?.label.includes("Foil") && (
                <>
                  <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                    <label className="font-bold text-right text-gray-700">Foil</label>
                    <select
                      className="border border-gray-300 p-2 w-full bg-white outline-none"
                      value={selectedFoil}
                      onChange={e => setSelectedFoil(e.target.value)}
                    >
                      <option value="">--Select--</option>
                      <option value="Front Side">Front Side</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                    <label className="font-bold text-right text-gray-700">Foil Color</label>
                    <select
                      className="border border-gray-300 p-2 w-full bg-white outline-none"
                      value={selectedFoilColor}
                      onChange={e => setSelectedFoilColor(e.target.value)}
                    >
                      <option value="">--Select--</option>
                      <option value="Gold">Gold</option>
                      <option value="Silver">Silver</option>
                      <option value="Red">Red</option>
                      <option value="Green">Green</option>
                      <option value="Blue">Blue</option>
                    </select>
                  </div>
                </>
              )}

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Qty.</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none"
                  value={quantity}
                  onChange={e => setQuantity(Number(e.target.value))}
                >
                  {isDeo && <option value="500">500</option>}
                  <option value="1000">1000</option>
                  <option value="2000">2000</option>
                  <option value="3000">3000</option>
                  <option value="4000">4000</option>
                  <option value="8000">8000</option>
                  <option value="12000">12000</option>
                  <option value="16000">16000</option>
                </select>
              </div>



              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="lh_file_opt"
              />

              {/* Pricing breakdown */}
              <RateSection
                applicableCost={breakdown.applicableCost ?? (breakdown.subtotal - breakdown.discount)}
                gstAmount={breakdown.gst ?? Math.round((breakdown.subtotal - breakdown.discount) * 0.18)}
                amountPayable={breakdown.amountPayable ?? Math.round((breakdown.subtotal - breakdown.discount) * 1.18)}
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


// ----------------------------------------------------------------------
// CUSTOM ENVELOPE CONFIGURATOR (Dropdown Pattern)

function DeoPaperCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.slug === "letterheads-paper" || product.slug === "letter-head-paper"
      ? product.slug
      : "deo-paper"
  );
  const [quantity, setQuantity] = useState("25");
  const [selectedSize, setSelectedSize] = useState("--Select--");
  const [selectedPrinting, setSelectedPrinting] = useState("--Select--");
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

  const productOptions = useMemo(() => [

    { id: "deo-paper", label: "Deo Paper" }
  ], []);

  const MIN_QTY = product.quantity_tiers[0]?.qty || 25;

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: selectedSize === "A4 Size" ? "a4" : selectedSize === "A3 Size" ? "a3" : "a4",
      paperId: selectedVariantId === "deo-paper" ? "deo" : "custom",
      colorId: selectedPrinting === "Both Side" ? "both" : "single",
      finishingIds: [],
      quantity: Number(quantity) || MIN_QTY,
      express: false
    });
  }, [product, quantity, selectedSize, selectedPrinting, selectedVariantId]);

  if (!breakdown) return null;

  const isAllOptionsSelected = Boolean(
    selectedVariantId &&
    selectedSize && selectedSize !== "--Select--" &&
    selectedPrinting && selectedPrinting !== "--Select--" &&
    Number(quantity) >= MIN_QTY
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || MIN_QTY, {
      name: orderName,
      product: productOptions.find(o => o.id === selectedVariantId)?.label || "Deo Paper",
      size: selectedSize,
      printing: selectedPrinting,
      pressline,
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
          {/* LEFT: Product Description & Specialization */}
          <div className="flex flex-col space-y-10">
            <div className="w-full aspect-square bg-gray-50 border shadow-sm flex items-center justify-center overflow-hidden">
              {filePreview ? (
                <img src={filePreview} alt="Design preview" className="w-full h-full object-contain p-4" />
              ) : (
                <img src={product.images?.[0] || ""} alt={product.name} className="w-full h-full object-contain p-8" />
              )}
            </div>


            <FullProductDetails product={product} />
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
                  {productOptions.map(o => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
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
                <select
                  className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none"
                  value={selectedSize}
                  onChange={e => setSelectedSize(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="A4 Size">A4 Size</option>
                  <option value="A3 Size">A3 Size</option>
                </select>
              </div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none"
                  value={selectedPrinting}
                  onChange={e => setSelectedPrinting(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="One Side">One Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>





              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="deo_paper_file"
              />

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





function TexturePaperCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState("25");
  const [selectedPrinting, setSelectedPrinting] = useState("--Select--");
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

  const productOptions = useMemo(() => [
    { id: "101", label: "13x19 - Texture Sheet - SBS White - Code 101" },
    { id: "102", label: "13x19 - Texture Sheet - SBS White - Code 102" },
    { id: "103", label: "13x19 - Texture Sheet - SBS White - Code 103" },
    { id: "104", label: "13x19 - Texture Sheet - SBS White - Code 104" },
    { id: "105", label: "13x19 - Texture Sheet - SBS White - Code 105" },
    { id: "106", label: "13x19 - Texture Sheet - SBS White - Code 106" },
    { id: "107", label: "13x19 - Texture Sheet - SBS Natural - Code 107" },
    { id: "108", label: "13x19 - Texture Sheet - SBS Natural - Code 108" },
    { id: "41", label: "13x19 - Texture Sheet - Metallic Golden - Code 41" },
    { id: "42", label: "13x19 - Texture Sheet - Metallic Silver - Code 42" }
  ], []);

  const MIN_QTY = product.quantity_tiers[0]?.qty || 25;

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: "13x19",
      paperId: "textured",
      colorId: selectedPrinting === "Both Side" ? "both" : "single",
      finishingIds: [],
      quantity: Number(quantity) || MIN_QTY,
      express: false
    });
  }, [product, quantity, selectedPrinting]);

  if (!breakdown) return null;

  const isAllOptionsSelected = Boolean(
    selectedVariantId &&
    selectedPrinting && selectedPrinting !== "--Select--" &&
    Number(quantity) >= MIN_QTY
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || MIN_QTY, {
      name: orderName,
      product: productOptions.find(o => o.id === selectedVariantId)?.label || "Texture Paper",
      size: "13x19",
      printing: selectedPrinting,
      pressline,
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


            <FullProductDetails product={product} />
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
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none"
                  value={selectedPrinting}
                  onChange={e => setSelectedPrinting(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="One Side">One Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>





              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="texture_paper_file"
              />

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

export { LetterheadCustomizer, DeoPaperCustomizer, TexturePaperCustomizer };
