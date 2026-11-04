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

function PamphletPosterCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("default");
  const [sizeId, setSizeId] = useState(product.sizes[0]?.id || "");
  const [paperId, setPaperId] = useState(product.paper_types[0]?.id || "");
  const [colorId, setColorId] = useState(product.color_options[0]?.id || "");
  const [finishingId, setFinishingId] = useState(product.finishing_options[0]?.id || "");
  const [quantity, setQuantity] = useState("1000");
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

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: sizeId || product.sizes[0]?.id || "standard",
      paperId,
      colorId,
      finishingIds: finishingId ? [finishingId] : [],
      quantity: Number(quantity) || 1,
      express: false
    });
  }, [product, sizeId, paperId, colorId, finishingId, quantity]);

  if (!breakdown) return null;

  if (product.category_slug === 'brochures' || product.category_slug === 'id-cards' || product.category_slug === 'certificates' || product.category_slug === 'menu-cards' || product.category_slug === 'invitations' || product.category_slug === 'calendars' || product.category_slug === 'banners') {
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
            <div className="flex flex-col space-y-10">
              <div className="w-full aspect-square bg-gray-50 border shadow-sm flex items-center justify-center overflow-hidden">
                <img src={product.images?.[0] || ""} alt={product.name} className="w-full h-full object-contain p-8" />
              </div>
            </div>
            <div className="bg-white border rounded shadow-sm p-8 lg:p-12 space-y-8 flex flex-col items-center justify-center text-center">
              <h1 className="text-3xl font-bold text-gray-800">{product.name}</h1>
              <p className="text-gray-600 text-lg">For custom orders and more details, please contact us directly on WhatsApp.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
                <button
                  onClick={() => window.open('https://wa.me/919351037177', '_blank')}
                  className="bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-4 px-8 rounded-full flex items-center gap-3 text-lg transition-colors shadow-lg w-full sm:w-auto justify-center"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 0C5.383 0 0 5.383 0 12.031c0 2.12.551 4.15 1.597 5.961L.062 24l6.196-1.583A11.964 11.964 0 0012.031 24c6.647 0 12.031-5.382 12.031-12.031C24.062 5.383 18.679 0 12.031 0zm3.626 17.202c-.156.44-1.298.814-1.782.85-.484.037-1.127.135-3.693-1.077-2.613-1.233-4.275-3.896-4.403-4.067-.129-.17-1.045-1.396-1.045-2.663 0-1.268.653-1.895.882-2.146.228-.251.498-.313.663-.313.166 0 .332.001.482.008.15.006.353-.058.552.421.201.484.686 1.674.747 1.795.062.122.104.264.02.434-.083.17-.124.275-.248.421-.124.145-.262.316-.373.434-.124.133-.254.276-.11.523.145.248.647 1.066 1.386 1.725.954.852 1.748 1.118 1.996 1.242.248.124.394.104.538-.063.145-.166.623-.725.79-9.974.166-.25.332-.207.561-.124.23.083 1.451.684 1.7 8.082.25.124.414.23.476.353.062.124.062.725-.094 1.165z" /></svg>
                  WhatsApp
                </button>
                <a
                  href="tel:+919351037177"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-full flex items-center gap-3 text-lg transition-colors shadow-lg w-full sm:w-auto justify-center"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Call Us
                </a>
              </div>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const isAllOptionsSelected = Boolean(
    (!product.sizes.length || (sizeId && sizeId !== "--Select--")) &&
    (!product.paper_types.length || (paperId && paperId !== "--Select--")) &&
    (!product.color_options.length || (colorId && colorId !== "--Select--")) &&
    (!product.finishing_options.length || (finishingId && finishingId !== "--Select--")) &&
    Number(quantity) >= (product.quantity_tiers[0]?.qty || 1)
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      orderName,
      size: sizeId,
      paper: paperId,
      color: colorId,
      finishing: finishingId,
      pressline,
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  const sizeLabel = product.size_label || "Sheet Size,";
  const paperLabel = product.paper_label || "Paper Type";
  const colorLabel = product.color_label || "Color Options";
  const finishingLabel = product.finishing_label || "Lamination";
  const isDigitalPrinting = product.category_slug === "digital-printing";
  const featureHighlights =
    product.features && product.features.length > 0
      ? product.features
      : ["Production Time: 1 day", "Premium print quality", "Custom branding available"];
  const productSpecialization = [
    `Theme Color: ${product.theme_color || "Standard"}`,

    `Available Quantities: ${(product.quantity_tiers || []).map((q) => q.qty.toLocaleString()).join(", ")}`,
    `Delivery Timeline: ${product.delivery_days ?? 3} days`,
  ];
  const pointsToBeNoted = [
    "Final output color can slightly vary from screen preview.",
    "Upload print-ready file in PDF, AI, CDR, or high-resolution JPG/PNG.",
    "Please verify all text, logo, and spelling before final approval.",
    "Bulk and urgent orders are processed on priority request.",
  ];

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
          {/* LEFT: Product Description */}
          <div className="flex flex-col space-y-10">
            <VisitingCardPreviewGallery product={product} filePreview={filePreview} />

            <FullProductDetails product={product} />
          </div>

          {/* RIGHT: Order Form */}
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
                  value={selectedProductId}
                  onChange={e => setSelectedProductId(e.target.value)}
                >
                  <option value="">--Select Product--</option>
                  <option value="default">{product.name}</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  Quantity<br /><span className="text-[11px] text-gray-500 font-normal">(Min Qty. : {product.quantity_tiers[0]?.qty})</span>
                </label>
                <Input
                  type="number"
                  min={product.quantity_tiers[0]?.qty || 1}
                  step={1}
                  value={quantity}
                  onChange={e => setQuantity(Number(e.target.value) as any)}
                  onBlur={() => {
                    const minVal = product.quantity_tiers[0]?.qty || 1000;
                    const val = Number(quantity);
                    if (isNaN(val) || val < minVal) {
                      setQuantity(String(minVal));
                    }
                  }}
                  className="border border-gray-300 p-2 w-full max-w-[200px] bg-white outline-none rounded-none"
                />
              </div>

              {product.sizes.length > 0 && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">{sizeLabel}</label>
                  <select
                    className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none"
                    value={sizeId}
                    onChange={e => setSizeId(e.target.value)}
                  >
                    {(product.sizes || []).map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {product.paper_types.length > 0 && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">{paperLabel}</label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none"
                    value={paperId}
                    onChange={e => setPaperId(e.target.value)}
                  >
                    {(product.paper_types || []).map(p => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {product.color_options.length > 0 && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">{colorLabel}</label>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none"
                    value={colorId}
                    onChange={e => setColorId(e.target.value)}
                  >
                    {(product.color_options || []).map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {product.finishing_options.length > 0 && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">{finishingLabel}</label>
                  <select
                    className="border border-gray-300 p-2 w-full max-w-[220px] bg-white outline-none"
                    value={finishingId}
                    onChange={e => setFinishingId(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    {(product.finishing_options || []).map(f => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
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

// ----------------------------------------------------------------------
// CUSTOM TARGET CONFIGURATOR (Dropdown Pattern)

function TargetCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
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
    const options: Array<{ id: string; label: string; sizeId: string }> = [];
    options.push({ id: "pistol", label: "Pistol Target", sizeId: "standard" });
    options.push({ id: "rifle", label: "Rifle Target", sizeId: "standard" });
    return options;
  }, []);

  useEffect(() => {
    setSelectedVariantId("");
    setQuantity(product.quantity_tiers[0]?.qty || 1000);
    setOrderName("");
    setPressline("");
  }, [product.id, productOptions]);

  const isAllOptionsSelected = Boolean(
    selectedVariantId &&
    Number(quantity) >= (product.quantity_tiers[0]?.qty || 1)
  );

  const breakdown = useMemo(() => {
    return calculatePrice(product, {
      sizeId: "standard",
      paperId: product.paper_types[0]?.id || "",
      colorId: product.color_options[0]?.id || "",
      finishingIds: [],
      quantity: Number(quantity) || 1,
      express: false
    });
  }, [product, quantity]);

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1, {
      orderName,
      variant: selectedOption?.label,
      pressline,
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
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
                  <option value="">--Select Product--</option>
                  {productOptions.map(o => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  Quantity<br /><span className="text-[11px] text-gray-500 font-normal">(Min Qty. : {product.quantity_tiers[0]?.qty})</span>
                </label>
                <Input
                  type="number"
                  min={product.quantity_tiers[0]?.qty || 1}
                  step={1}
                  value={quantity}
                  onChange={e => setQuantity(Number(e.target.value) as any)}
                  onBlur={() => {
                    const minVal = product.quantity_tiers[0]?.qty || 1000;
                    const val = Number(quantity);
                    if (isNaN(val) || val < minVal) {
                      setQuantity(minVal);
                    }
                  }}
                  className="border border-gray-300 p-2 w-full max-w-[200px] bg-white outline-none rounded-none"
                />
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
// Rate lookup tables (incl. 18% GST) derived from text files:
// - Pamphlet - 70 GSM Maplitho Paper (1).txt
// - Posters 15x20 - 70 GSM Maplitho Paper (1).txt
// - Posters 18x23- 70 GSM Maplitho Paper (1).txt
// - Posters 20x30- 70 GSM Maplitho Paper.txt

const PAMPHLET_RATES: Record<string, Record<string, Record<number, number>>> = {
  "70gsm": {
    "Single Side": {
      1000: 2121.64,
      2000: 3891.64,
      3000: 5661.64,
      4000: 6464.04,
      8000: 12246.04,
      12000: 17886.44,
      16000: 22724.44,
    },
  },
  "90gsm": {
    "Single Side": {
      1000: 2475.64,
      2000: 4576.04,
      3000: 6676.44,
      4000: 7903.64,
      8000: 15007.24,
      12000: 21922.04,
      16000: 27963.64,
    },
    "Both Side": {
      1000: 3325.24,
      2000: 6180.84,
      3000: 9036.44,
      4000: 9720.84,
      8000: 19774.44,
      12000: 26665.64,
      16000: 33627.64,
    },
  },
  "115gsm": {
    "Single Side": {
      4000: 10830.04,
      8000: 19208.04,
      12000: 27420.84,
      16000: 34784.04,
    },
    "Both Side": {
      4000: 12080.84,
      8000: 21520.84,
      12000: 30677.64,
      16000: 38560.04,
    },
  },
  "170gsm": {
    "Single Side": {
      4000: 14063.24,
      8000: 25532.84,
      12000: 36813.64,
      16000: 47079.64,
    },
    "Both Side": {
      4000: 15290.44,
      8000: 27845.64,
      12000: 40046.84,
      16000: 50855.64,
    },
  },
};

const POSTER_RATES: Record<string, Record<string, Record<string, Record<number, number>>>> = {
  "Posters - 15x20": {
    "70 GSM Maplitho": {
      "Single Side": {
        1000: 6157.24,
        2000: 10334.44,
        3000: 14370.04,
        4000: 9155.62,
        5000: 22134.44,
      },
      "Both Side": {
        1000: 9272.44,
        2000: 14464.44,
        3000: 19444.04,
        4000: 24211.24,
        5000: 28718.84,
      },
    },
    "90 GSM Art Paper": {
      "Single Side": {
        1000: 7124.84,
        2000: 12222.44,
        3000: 17225.64,
        4000: 24211.24,
        5000: 28718.84,
      },
      "Both Side": {
        1000: 10192.84,
        2000: 16352.44,
        3000: 22299.64,
        4000: 28010.84,
        5000: 33486.04,
      },
    },
    "115 GSM Art Paper": {
      "Single Side": {
        1000: 8139.64,
        2000: 14299.24,
        3000: 20364.44,
        4000: 26217.24,
        5000: 31999.24,
      },
      "Both Side": {
        1000: 11207.64,
        2000: 18405.64,
        3000: 25391.24,
        4000: 32117.24,
        5000: 38630.84,
      },
    },
    "170 GSM Art Paper": {
      "Single Side": {
        1000: 10452.44,
        2000: 18806.84,
        3000: 27090.44,
        4000: 35256.04,
        5000: 43327.24,
      },
      "Both Side": {
        1000: 13473.24,
        2000: 22936.84,
        3000: 32164.44,
        4000: 41203.24,
        5000: 49911.64,
      },
    },
  },
  "Posters - 18x23": {
    "70 GSM Maplitho": {
      "Single Side": {
        1000: 7313.64,
        2000: 12670.84,
        3000: 17862.84,
        4000: 22960.44,
        5000: 27940.04,
      },
      "Both Side": {
        1000: 10381.64,
        2000: 16800.84,
        3000: 22936.84,
        4000: 28860.44,
        5000: 34548.04,
      },
    },
    "90 GSM Art Paper": {
      "Single Side": {
        1000: 7124.84,
        2000: 12222.44,
        3000: 17225.64,
        4000: 24211.24,
        5000: 28718.84,
      },
      "Both Side": {
        1000: 11703.24,
        2000: 19396.84,
        3000: 26878.04,
        4000: 34099.64,
        5000: 41108.84,
      },
    },
    "115 GSM Art Paper": {
      "Single Side": {
        1000: 10051.24,
        2000: 18122.44,
        3000: 26052.04,
        4000: 33887.24,
        5000: 41580.84,
      },
      "Both Side": {
        1000: 13119.24,
        2000: 22252.44,
        3000: 31126.04,
        4000: 39787.24,
        5000: 48896.84,
      },
    },
    "170 GSM Art Paper": {
      "Single Side": {
        1000: 13190.04,
        2000: 24352.84,
        3000: 35421.24,
        4000: 46348.04,
        5000: 57180.44,
      },
      "Both Side": {
        1000: 16258.04,
        2000: 28482.84,
        3000: 40495.24,
        4000: 52271.64,
        5000: 63788.44,
      },
    },
  },
  "Posters - 20x30": {
    "70 GSM Maplitho": {
      "Single Side": {
        1000: 10452.44,
        2000: 17957.24,
        3000: 25462.04,
        4000: 32848.84,
        5000: 40117.64,
      },
      "Both Side": {
        1000: 13992.44,
        2000: 23031.24,
        3000: 31952.04,
        4000: 40636.84,
        5000: 49085.64,
      },
    },
    "90 GSM Art Paper": {
      "Single Side": {
        1000: 12340.44,
        2000: 21756.84,
        3000: 31173.24,
        4000: 40448.04,
        5000: 49628.44,
      },
      "Both Side": {
        1000: 15880.44,
        2000: 26830.84,
        3000: 37663.24,
        4000: 48236.04,
        5000: 58596.44,
      },
    },
    "115 GSM Art Paper": {
      "Single Side": {
        1000: 14417.24,
        2000: 25863.24,
        3000: 37332.84,
        4000: 48684.44,
        5000: 59894.44,
      },
      "Both Side": {
        1000: 17957.24,
        2000: 30937.24,
        3000: 43822.84,
        4000: 56472.44,
        5000: 68862.44,
      },
    },
    "170 GSM Art Paper": {
      "Single Side": {
        1000: 18924.84,
        2000: 34902.04,
        3000: 40902.84,
        4000: 66762.04,
        5000: 82503.24,
      },
      "Both Side": {
        1000: 22464.84,
        2000: 39976.04,
        3000: 57392.84,
        4000: 74550.04,
        5000: 91471.24,
      },
    },
  },
};

// ----------------------------------------------------------------------
// PAMPHLET CUSTOMIZER

function PamphletCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("--Select Product--");
  const [sizeId, setSizeId] = useState("letter");
  const [printing, setPrinting] = useState("--Select--");
  const [quantity, setQuantity] = useState("--Select--");

  const [pressline, setPressline] = useState("");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });

  const pamphletImages = useMemo(() => [
    "/assets/Pamplate/Pamplate (1).png",
    "/assets/Pamplate/Pamplate (2).png",
    "/assets/Pamplate/Pamplate (3).png",
    "/assets/Pamplate/Pamplate (4).png",
    "/assets/Pamplate/Pamplate (5).png",
    "/assets/Pamplate/Pamplate (6).png",
    "/assets/Pamplate/Pamplate (7).png",
    "/assets/Pamplate/Pamplate (8).png",
    "/assets/Pamplate/Pamplate (9).png",
    "/assets/Pamplate/Pamplate (10).png",
    "/assets/Pamplate/Pamplate (11).png",
    "/assets/Pamplate/Pamplate (12).png",
    "/assets/Pamplate/Pamplate (13).png"
  ], []);

  const [activePamphletIndex, setActivePamphletIndex] = useState(0);

  useEffect(() => {
    if (selectedProduct === "70gsm") setActivePamphletIndex(0);
    else if (selectedProduct === "90gsm") setActivePamphletIndex(1);
    else if (selectedProduct === "115gsm") setActivePamphletIndex(2);
    else if (selectedProduct === "170gsm") setActivePamphletIndex(3);
  }, [selectedProduct]);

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

  const pamphletConfig = {
    "70gsm": {
      paperId: "70gsm-maplitho",
      quantities: [1000, 2000, 3000, 4000, 8000, 12000, 16000],
      singleSideOnly: true,
    },
    "90gsm": {
      paperId: "90gsm-art",
      quantities: [1000, 2000, 3000, 4000, 8000, 12000, 16000],
      singleSideOnly: false,
    },
    "115gsm": {
      paperId: "115gsm-art",
      quantities: [4000, 8000, 12000, 16000],
      singleSideOnly: false,
    },
    "170gsm": {
      paperId: "170gsm-art",
      quantities: [4000, 8000, 12000, 16000],
      singleSideOnly: false,
    },
  } as const;

  const currentConfig =
    selectedProduct !== "--Select Product--"
      ? pamphletConfig[selectedProduct as keyof typeof pamphletConfig]
      : undefined;

  const selectedPaperId = currentConfig?.paperId ?? null;

  const selectedColorId =
    printing === "Single Side"
      ? "single"
      : printing === "Both Side"
        ? "both"
        : null;

  const is70GSM = selectedProduct === "70gsm";
  const quantityOptions = currentConfig
    ? [...currentConfig.quantities]
    : [];

  const breakdown = useMemo(() => {
    if (sizeId === "--Select--" || !selectedProduct || selectedProduct === "--Select Product--" || !printing || printing === "--Select--" || quantity === "--Select--") {
      return null;
    }
    const qty = Number(quantity) || 1000;
    const rateWithGst = PAMPHLET_RATES[selectedProduct]?.[printing]?.[qty];
    if (rateWithGst != null) {
      const applicableCost = Math.round((rateWithGst / 1.18) * 100) / 100;
      const gst = Math.round((rateWithGst - applicableCost) * 100) / 100;
      const amountPayable = rateWithGst;
      return {
        subtotal: applicableCost,
        discount: 0,
        total: amountPayable,
        applicableCost,
        gst,
        amountPayable,
      };
    }
    const fallback = calculatePrice(product, {
      sizeId: sizeId,
      paperId: selectedPaperId || "70gsm-maplitho",
      colorId: selectedColorId || "single",
      finishingIds: [],
      quantity: qty,
      express: false
    });
    const applicableCost = fallback.subtotal - fallback.discount;
    const gst = Math.round(applicableCost * 0.18 * 100) / 100;
    const amountPayable = Math.round((applicableCost + gst) * 100) / 100;
    return {
      ...fallback,
      applicableCost,
      gst,
      amountPayable,
    };
  }, [product, sizeId, selectedProduct, printing, selectedPaperId, selectedColorId, quantity]);  

  const isAllOptionsSelected = Boolean(
    selectedProduct && selectedProduct !== "--Select Product--" &&
    printing && printing !== "--Select--" &&
    quantity && quantity !== "--Select--" &&
    Number(quantity) >= 1000
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected || !breakdown) {
      toast.error("Please select all options");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1000, {
      name: orderName,
      product: selectedProduct,
      size: 'Letter Size (8.5"x11")',
      printing,
      pressline,
      fileOption
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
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
          <div className="flex flex-col items-center lg:items-stretch space-y-4">
            <div className="w-full max-w-[400px] aspect-[0.7] bg-gray-50 border rounded-md flex flex-col items-center justify-center p-2 shadow-sm mx-auto overflow-hidden relative group">
              {filePreview ? (
                <img src={filePreview} alt="Design preview" className="w-full h-full object-contain" />
              ) : (
                <img
                  src={pamphletImages[activePamphletIndex] || pamphletImages[0]}
                  alt="Pamphlet preview"
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>

            {/* Thumbnail Row */}
            {!filePreview && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-[420px] mx-auto w-full">
                {pamphletImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePamphletIndex(idx)}
                    className={`relative w-12 h-16 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${
                      activePamphletIndex === idx
                        ? "border-blue-600 ring-2 ring-blue-200 scale-105 shadow-sm"
                        : "border-gray-200 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover rounded-[2px]" />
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
  onChange={(e) => {
    const value = e.target.value;

    setSelectedProduct(value);
    setQuantity("--Select--");

    if (value === "70gsm") {
      setPrinting("Single Side");
    } else {
      setPrinting("--Select--");
    }
  }}
>
  <option value="--Select Product--">--Select Product--</option>

  <option value="70gsm">
    Pamphlet - 70 GSM Maplitho Paper
  </option>

  <option value="90gsm">
    Pamphlet - 90 GSM Art Paper
  </option>

  <option value="115gsm">
    Pamphlet - 115 GSM Art Paper
  </option>

  <option value="170gsm">
    Pamphlet - 170 GSM Art Paper
  </option>
</select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Size */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Size</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={sizeId}
                  onChange={e => setSizeId(e.target.value)}
                >
                  <option value="letter">Letter Size (8.5"x11")</option>
                </select>
              </div>

              {/* Printing */}
              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Printing
                </label>

                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={printing}
                  onChange={(e) => setPrinting(e.target.value)}
                >
                  {!is70GSM && (
                    <option value="--Select--">--Select--</option>
                  )}

                  <option value="Single Side">Single Side</option>

                  {!is70GSM && (
                    <option value="Both Side">Both Side</option>
                  )}
                </select>
              </div>

              {/* Qty */}
              {/* Qty */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">
                  Qty.
                </label>

                <div>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none font-bold h-10 text-sm"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  >
                    <option value="--Select--">--Select--</option>

                    {quantityOptions.map((qty) => (
                      <option key={qty} value={qty.toString()}>
                        {qty}
                      </option>
                    ))}
                  </select>

                  {selectedProduct !== "--Select Product--" && (
                    <span className="text-[11px] text-gray-500 block mt-1">
(Min Qty. : {quantityOptions[0]})
                    </span>
                  )}
                </div>
              </div>

              {/* File Option */}
              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="pamphlet_file"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown?.applicableCost}
                gstAmount={breakdown?.gst}
                amountPayable={breakdown?.amountPayable}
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
// POSTER CONFIGURATOR

function PosterCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("Posters - 15x20");
  const [printing, setPrinting] = useState("--Select--");
  const [paperQuality, setPaperQuality] = useState("--Select--");
  const [quantity, setQuantity] = useState("1000");
  const [pressline, setPressline] = useState("");
  const [fileOption, setFileOption] = useState("Attach File Online");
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

  const selectedSizeId = selectedProduct === "Posters - 15x20" ? "15x20" : selectedProduct === "Posters - 18x23" ? "18x23" : "20x30";
  const selectedPaperId = paperQuality === "70 GSM Maplitho" ? "70gsm-maplitho" : paperQuality === "90 GSM Art Paper" ? "90gsm-art" : paperQuality === "115 GSM Art Paper" ? "115gsm-art" : paperQuality === "170 GSM Art Paper" ? "170gsm-art" : null;
  const selectedColorId = printing === "Single Side" ? "single" : printing === "Both Side" ? "both" : null;

  const breakdown = useMemo(() => {
    if (printing === "--Select--" || paperQuality === "--Select--") {
      return null;
    }
    const qty = Number(quantity) || 1000;
    const rateWithGst = POSTER_RATES[selectedProduct]?.[paperQuality]?.[printing]?.[qty];
    if (rateWithGst != null) {
      const applicableCost = Math.round((rateWithGst / 1.18) * 100) / 100;
      const gst = Math.round((rateWithGst - applicableCost) * 100) / 100;
      const amountPayable = rateWithGst;
      return {
        subtotal: applicableCost,
        discount: 0,
        total: amountPayable,
        applicableCost,
        gst,
        amountPayable,
      };
    }
    const fallback = calculatePrice(product, {
      sizeId: selectedSizeId,
      paperId: selectedPaperId || "70gsm-maplitho",
      colorId: selectedColorId || "single",
      finishingIds: [],
      quantity: qty,
      express: false
    });
    const applicableCost = fallback.subtotal - fallback.discount;
    const gst = Math.round(applicableCost * 0.18 * 100) / 100;
    const amountPayable = Math.round((applicableCost + gst) * 100) / 100;
    return {
      ...fallback,
      applicableCost,
      gst,
      amountPayable,
    };
  }, [product, selectedProduct, printing, paperQuality, quantity, selectedSizeId, selectedPaperId, selectedColorId]);

  const isAllOptionsSelected = Boolean(
    selectedProduct &&
    printing && printing !== "--Select--" &&
    paperQuality && paperQuality !== "--Select--" &&
    Number(quantity) >= 1000
  );

  const handleBuyNow = () => {
    if (!isAllOptionsSelected || !breakdown) {
      toast.error("Please select all options");
      return;
    }
    createDirectOrder(product, breakdown.amountPayable, Number(quantity) || 1000, {
      name: orderName,
      product: selectedProduct,
      printing,
      paper: paperQuality,
      pressline,
      fileOption
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };
  const posterImages = useMemo(() => [
    "/assets/Poster/poster (1).png",
    "/assets/Poster/poster (2).png",
    "/assets/Poster/poster (3).png",
    "/assets/Poster/poster (4).png"
  ], []);

  const [activePosterIndex, setActivePosterIndex] = useState(0);

  useEffect(() => {
    if (selectedProduct === "Posters - 15x20") setActivePosterIndex(0);
    else if (selectedProduct === "Posters - 18x23") setActivePosterIndex(1);
    else if (selectedProduct === "Posters - 20x30") setActivePosterIndex(2);
  }, [selectedProduct]);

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
          <div className="flex flex-col items-center lg:items-stretch space-y-4">
            <div className="w-full max-w-[400px] aspect-[0.7] bg-gray-50 border rounded-md flex flex-col items-center justify-center p-2 shadow-sm mx-auto overflow-hidden relative group">
              {filePreview ? (
                <img src={filePreview} alt="Design preview" className="w-full h-full object-contain" />
              ) : (
                <img
                  src={posterImages[activePosterIndex] || posterImages[0]}
                  alt="Poster preview"
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>

            {/* Thumbnail Row */}
            {!filePreview && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-[420px] mx-auto w-full">
                {posterImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePosterIndex(idx)}
                    className={`relative w-14 h-18 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${
                      activePosterIndex === idx
                        ? "border-blue-600 ring-2 ring-blue-200 scale-105 shadow-sm"
                        : "border-gray-200 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover rounded-[2px]" />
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
                  <option value="Posters - 15x20">Posters - 15x20</option>
                  <option value="Posters - 18x23">Posters - 18x23</option>
                  <option value="Posters - 20x30">Posters - 20x30</option>
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Printing</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={printing}
                  onChange={e => setPrinting(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="Single Side">Single Side</option>
                  <option value="Both Side">Both Side</option>
                </select>
              </div>

              {/* Paper Quality */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Paper Quality</label>
                <select
                  className="border border-gray-300 p-2 w-full bg-white outline-none h-10 text-sm"
                  value={paperQuality}
                  onChange={e => setPaperQuality(e.target.value)}
                >
                  <option value="--Select--">--Select--</option>
                  <option value="70 GSM Maplitho">70 GSM Maplitho</option>
                  <option value="90 GSM Art Paper">90 GSM Art Paper</option>
                  <option value="115 GSM Art Paper">115 GSM Art Paper</option>
                  <option value="170 GSM Art Paper">170 GSM Art Paper</option>
                </select>
              </div>

              {/* Qty */}
              {/* Qty */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">
                  Qty.
                </label>

                <div>
                  <select
                    className="border border-gray-300 p-2 w-full bg-white outline-none font-bold h-10 text-sm"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  >
                    <option value="1000">1000</option>
                    <option value="2000">2000</option>
                    <option value="3000">3000</option>
                    <option value="4000">4000</option>
                    <option value="5000">5000</option>
                  </select>

                  <span className="text-[11px] text-gray-500 block mt-1">
                    (Min Qty. : 1000)
                  </span>
                </div>
              </div>

              {/* File Option */}
              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="poster_file"
              />

              {/* Pricing */}
              <RateSection
                applicableCost={breakdown?.applicableCost}
                gstAmount={breakdown?.gst}
                amountPayable={breakdown?.amountPayable}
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

export {
  PamphletPosterCustomizer,
  TargetCustomizer,
  PamphletCustomizer,
  PosterCustomizer,
  PAMPHLET_RATES,
  POSTER_RATES,
};
