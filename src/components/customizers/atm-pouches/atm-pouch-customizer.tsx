import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { atmPouchesProducts } from "@/lib/data/products/atm-pouches";
import { B2BFileSelector } from "../shared/b2b-file-selector";
import { createDirectOrder, safeLocalStorageGet } from "../shared/order-utils";
import { RateSection, PresslineSection } from "../shared/rate-and-pressline";

function ATMPouchCustomizer({ product }: { product: Product }) {
  const [orderName, setOrderName] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState(() => {
    return product.slug.includes("gloss") ? "gloss" : "matt";
  });
  const [selectedPrinting, setSelectedPrinting] = useState("2-side");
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
    return [
      { id: "matt", label: "ATM Pouch - Matt Lamination", sizeId: "standard", finishingId: "matt" },
      { id: "gloss", label: "ATM Pouch - Gloss Lamination", sizeId: "standard", finishingId: "gloss" },
    ];
  }, []);

  // Sync active product based on selected variant
  const activeProduct = useMemo(() => {
    if (selectedVariantId === "gloss") {
      return atmPouchesProducts.find(p => p.slug.includes("gloss")) || product;
    }
    if (selectedVariantId === "matt") {
      return atmPouchesProducts.find(p => p.slug.includes("matt")) || product;
    }
    return atmPouchesProducts.find(p => p.id === product.id) || product;
  }, [selectedVariantId, product]);

  const atmImages = useMemo(() => {
    return activeProduct.images && activeProduct.images.length > 0
      ? activeProduct.images
      : [
          "/assets/ATM/ATM (1).png",
          "/assets/ATM/ATM (2).png",
          "/assets/ATM/ATM (3).png",
          "/assets/ATM/ATM (4).png"
        ];
  }, [activeProduct]);

  const [activeAtmImgIdx, setActiveAtmImgIdx] = useState(0);

  useEffect(() => {
    setActiveAtmImgIdx(0);
  }, [selectedVariantId]);

  const isMatt = selectedVariantId === "matt" || activeProduct.slug.includes("matt");

  useEffect(() => {
    const currentVariant = productOptions.find(o => product.slug.includes(o.id));
    const variantId = currentVariant?.id || (product.slug.includes("gloss") ? "gloss" : "matt");
    setSelectedVariantId(variantId);

    const target = atmPouchesProducts.find(p => p.slug.includes(variantId)) || product;
    const defaultColor = target.color_options?.[0]?.id || "2-side";
    setSelectedPrinting(defaultColor);
    setQuantity(target.quantity_tiers?.[0]?.qty || 1000);
    setOrderName("");
    setPressline("");
  }, [product, productOptions]);

  const isAllOptionsSelected = Boolean(selectedVariantId && Number(quantity) >= 1000);

  // Rate calculations matching official rate sheet:
  // Matt: 1000 Qty = ₹3018.44 (Pre-tax: ₹2558.00 + 18% GST: ₹460.44)
  // Gloss: 1000 Qty = ₹2900.44 (Pre-tax: ₹2458.00 + 18% GST: ₹442.44)
  const qtyNumber = Math.max(1000, Number(quantity) || 1000);
  const baseRatePerUnit = activeProduct.base_price || (isMatt ? 2.558 : 2.458);
  const applicableCost = baseRatePerUnit * qtyNumber;
  const gstAmount = applicableCost * 0.18;
  const amountPayable = applicableCost + gstAmount;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    const selectedOption = productOptions.find(o => o.id === selectedVariantId);
    const totalAmount = Number(amountPayable.toFixed(2));
    createDirectOrder(activeProduct, totalAmount, qtyNumber, {
      orderName,
      variant: selectedOption?.label || activeProduct.name,
      printing: "2 Side",
      pressline,
    });
    toast.success("Order Added!", { description: `${activeProduct.name} order has been created.` });
  };

  return (
    <div className="lk-product-page min-h-dvh bg-white flex flex-col font-sans text-sm">
      <SiteHeader />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-[1100px]">
        <Link
          to="/category/$slug"
          params={{ slug: activeProduct.category_slug || "atm-pouches" }}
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
                  src={atmImages[activeAtmImgIdx] || atmImages[0]}
                  alt={activeProduct.name}
                  className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>

            {/* Thumbnail Row */}
            {!filePreview && atmImages.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-[450px] mx-auto w-full">
                {atmImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveAtmImgIdx(idx)}
                    className={`relative w-16 h-12 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${
                      activeAtmImgIdx === idx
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
                  <li>● Product Ref. : VC/11th Edition (Sample File)</li>
                  <li>● Product Code : ATM</li>
                  <li>● Product Class : Classic</li>
                  <li>● Product Core : {isMatt ? "Matt Lamination" : "Gloss Shining"} with Excellent Printing</li>
                  <li>● Paper Quality : 170 GSM Art Paper</li>
                  <li>● Lamination Type : {isMatt ? "Matt" : "Gloss"}</li>
                  <li>● Production Time : Within 3-7 days from file upload</li>
                </ul>
              </div>

              <div>
                <ul className="space-y-1">
                  <li>● Printing with latest Komori offset machines (2023 Model)</li>
                  <li>● Innovative, Advanced & Equipped Post Printing Unit</li>
                  <li>● Constant quality with reasonable price</li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-black border-b border-gray-300 pb-1 mb-2 uppercase">Points to be Noted</h4>
                <ul className="space-y-1">
                  <li>● Size Must be as below:</li>
                  <li className="pl-4">Card Design Size : W: 94.00 mm X H: 61.00 mm</li>
                  <li className="pl-4">Text / Matter Area : W: 74.00 mm X H: 46.00 mm</li>
                  <li className="pl-4">Size After Cutting : W: 88.00 mm X H: 57.00 mm</li>
                  <li>● Use high-resolution imagery for the clearest & sharpest results.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* RIGHT: Add Order Form */}
          <div className="bg-white border rounded shadow-sm p-6 lg:p-8 space-y-6">
            <h1 className="text-xl font-bold p-3 text-center border uppercase bg-gray-50">
              SELECT PRODUCT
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
                  onChange={e => {
                    const newVariantId = e.target.value;
                    setSelectedVariantId(newVariantId);
                    const targetProd = atmPouchesProducts.find(p => p.slug.includes(newVariantId));
                    if (targetProd?.color_options?.[0]?.id) {
                      setSelectedPrinting(targetProd.color_options[0].id);
                    }
                  }}
                >
                  {productOptions.map(o => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              {/* Quantity */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700 leading-tight">
                  Quantity
                  <br />
                  <span className="text-[11px] text-gray-500 font-normal">
                    (Min Qty. : 1000)
                  </span>
                </label>

                <Input
                  type="number"
                  min={1000}
                  step={1000}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value === "" ? (0 as any) : Number(e.target.value))}
                  onBlur={() => {
                    let val = Number(quantity);
                    if (!val || val < 1000) {
                      val = 1000;
                    }
                    val = Math.ceil(val / 1000) * 1000;
                    setQuantity(val);
                  }}
                  className="border border-gray-300 p-2 w-full max-w-[200px] bg-white outline-none rounded-none"
                />
              </div>

              {/* Printing */}
              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">
                  Printing
                </label>

                <select
                  className="border border-gray-300 p-2 w-full max-w-[200px] bg-white outline-none font-medium"
                  value={selectedPrinting}
                  onChange={(e) => setSelectedPrinting(e.target.value)}
                >
                  {activeProduct.color_options && activeProduct.color_options.length > 0 ? (
                    activeProduct.color_options.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))
                  ) : (
                    <option value="2-side">2 Side</option>
                  )}
                </select>
              </div>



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

export { ATMPouchCustomizer };
