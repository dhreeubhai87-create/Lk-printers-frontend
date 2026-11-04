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

function FilesCustomizer({ product }: { product: Product }) {
  const [pvcClipType, setPvcClipType] = useState("");
  const [pvcClipQty, setPvcClipQty] = useState("");
  const [orderName, setOrderName] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedPaper, setSelectedPaper] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedFinishingIds, setSelectedFinishingIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(100);
  const [privacyPacking, setPrivacyPacking] = useState("Not Required");
  const [fileOption, setFileOption] = useState("Attach File Online");
  const [pressline, setPressline] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(() => {
    return safeLocalStorageGet("lk-smart-upload-image") || null;
  });
  const [pocketOption, setPocketOption] = useState("");
  const [spotUvOption, setSpotUvOption] = useState("Not Required");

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

  useEffect(() => {
    setSelectedSize(product.sizes[0]?.id || "");
    const initialPaper = product.paper_types[0]?.id || "";
    setSelectedPaper(initialPaper);
    setSelectedColor("multicolor-outer");
    setSelectedFinishingIds([]);
    setQuantity(1000);
    setOrderName("");
    setPressline("");
    setPocketOption("");
    setSpotUvOption("Not Required");
    setPvcClipType("");
    setPvcClipQty("");
  }, [product.id]);

  const breakdown = useMemo(() => {
    // Minimum quantity 1000, step 1000
    const qty = Math.max(1000, Number(quantity) || 1000);
    const qtyMultiplier = qty / 1000;

    let baseRatePer1000 = 24800; // pre-tax base rate for 1000 qty

    switch (selectedPaper) {
      case "pvc-gloss-small": {
        // Rates from file-rate.txt:
        // Outer Side Only: ₹29264.00 incl GST -> ₹24800.00 pre-tax
        // Outer + Inner Side: ₹34692.00 incl GST -> ₹29400.00 pre-tax
        if (selectedColor === "multicolor-both") {
          baseRatePer1000 = 29400;
        } else {
          baseRatePer1000 = 24800;
        }
        break;
      }
      case "pvc-matt-small": {
        // Rates from file-rate.txt:
        // Outer Side Only: ₹28556.00 incl GST -> ₹24200.00 pre-tax
        // Outer + Inner Side: ₹32804.00 incl GST -> ₹27800.00 pre-tax
        if (selectedColor === "multicolor-both") {
          baseRatePer1000 = 27800;
        } else {
          baseRatePer1000 = 24200;
        }
        break;
      }
      case "pvc-gloss-big": {
        // Rates from file-rate.txt:
        // Outer Side Only:
        // Pocket: Both Side -> ₹39648.00 incl GST -> ₹33600.00 pre-tax
        // Pocket: Left Side / Right Side -> ₹34928.00 incl GST -> ₹29600.00 pre-tax
        // Pocket: Not Required -> ₹30208.00 incl GST -> ₹25600.00 pre-tax
        // Outer + Inner Side:
        // Pocket: Left Side / Right Side -> ₹41300.00 incl GST -> ₹35000.00 pre-tax
        // Pocket: Both Side -> ₹46020.00 incl GST -> ₹39000.00 pre-tax
        // Pocket: Not Required -> ₹36580.00 incl GST -> ₹31000.00 pre-tax
        const isBothPrinting = selectedColor === "multicolor-both";
        if (pocketOption === "Both Side") {
          baseRatePer1000 = isBothPrinting ? 39000 : 33600;
        } else if (pocketOption === "Left Side" || pocketOption === "Right Side") {
          baseRatePer1000 = isBothPrinting ? 35000 : 29600;
        } else {
          baseRatePer1000 = isBothPrinting ? 31000 : 25600;
        }
        break;
      }
      case "pvc-matt-big": {
        // Rates from file-rate.txt:
        // Outer Side Only:
        // Pocket: Both Side -> ₹39294.00 incl GST -> ₹33300.00 pre-tax
        // Pocket: Left Side / Right Side -> ₹34574.00 incl GST -> ₹29300.00 pre-tax
        // Pocket: Not Required -> ₹29854.00 incl GST -> ₹25300.00 pre-tax
        // Outer + Inner Side:
        // Pocket: Left Side / Right Side -> ₹38468.00 incl GST -> ₹32600.00 pre-tax
        // Pocket: Both Side -> ₹43188.00 incl GST -> ₹36600.00 pre-tax
        // Pocket: Not Required -> ₹33748.00 incl GST -> ₹28600.00 pre-tax
        const isBothPrinting = selectedColor === "multicolor-both";
        if (pocketOption === "Both Side") {
          baseRatePer1000 = isBothPrinting ? 36600 : 33300;
        } else if (pocketOption === "Left Side" || pocketOption === "Right Side") {
          baseRatePer1000 = isBothPrinting ? 32600 : 29300;
        } else {
          baseRatePer1000 = isBothPrinting ? 28600 : 25300;
        }
        break;
      }
      case "sbs-gloss-small": {
        // Rates from file-rate.txt:
        // Outer Side Only: ₹18172.00 incl GST -> ₹15400.00 pre-tax
        // Outer + Black Inner: ₹18762.00 incl GST -> ₹15900.00 pre-tax
        if (selectedColor === "multicolor-both") {
          baseRatePer1000 = 15900;
        } else {
          baseRatePer1000 = 15400;
        }
        break;
      }
      case "sbs-matt-small": {
        // Rates from file-rate.txt:
        // 1. Outer Only + Spot UV: ₹25960.00 incl GST -> ₹22000.00 pre-tax
        // 2. Outer Only + Spot UV Not Required: ₹19588.00 incl GST -> ₹16600.00 pre-tax
        // 3. Outer + Black Inner + Spot UV: ₹26550.00 incl GST -> ₹22500.00 pre-tax
        // 4. Outer + Black Inner + Spot UV Not Required: ₹20296.00 incl GST -> ₹17200.00 pre-tax
        const isSpotUv = spotUvOption === "Outer Side Only" || spotUvOption === "spot-uv" || selectedFinishingIds.includes("spot-uv");
        const isBlackInner = selectedColor === "multicolor-both";
        if (!isBlackInner && isSpotUv) {
          baseRatePer1000 = 22000;
        } else if (!isBlackInner && !isSpotUv) {
          baseRatePer1000 = 16600;
        } else if (isBlackInner && isSpotUv) {
          baseRatePer1000 = 22500;
        } else {
          baseRatePer1000 = 17200;
        }
        break;
      }
      case "sbs-gloss-big": {
        // Rates from file-rate.txt:
        // Outer Side Only:
        // Pocket: Left/Right -> ₹24544.00 incl GST -> ₹20800.00 pre-tax
        // Pocket: Not Required -> ₹21004.00 incl GST -> ₹17800.00 pre-tax
        // Outer + Black Inner Side:
        // Pocket: Left/Right -> ₹25134.00 incl GST -> ₹21300.00 pre-tax
        // Pocket: Not Required -> ₹21594.00 incl GST -> ₹18300.00 pre-tax
        const isPocket = pocketOption === "Left Side" || pocketOption === "Right Side";
        const isBlackInner = selectedColor === "multicolor-both";
        if (isBlackInner) {
          baseRatePer1000 = isPocket ? 21300 : 18300;
        } else {
          baseRatePer1000 = isPocket ? 20800 : 17800;
        }
        break;
      }
      case "sbs-matt-big": {
        // Rates from file-rate.txt:
        const isSpotUv = spotUvOption === "Outer Side Only" || spotUvOption === "spot-uv" || selectedFinishingIds.includes("spot-uv");
        const isPocket = pocketOption === "Left Side" || pocketOption === "Right Side";
        const isBlackInner = selectedColor === "multicolor-both";

        if (!isBlackInner && !isSpotUv && !isPocket) {
          baseRatePer1000 = 19100;
        } else if (!isBlackInner && isSpotUv && isPocket) {
          baseRatePer1000 = 28100;
        } else if (isBlackInner && !isSpotUv && !isPocket) {
          baseRatePer1000 = 19700;
        } else if (isBlackInner && isSpotUv && isPocket) {
          baseRatePer1000 = 28500;
        } else {
          let base = 19100;
          if (isBlackInner) base += 600;
          if (isSpotUv) base += 6000;
          if (isPocket) base += 3000;
          baseRatePer1000 = base;
        }
        break;
      }
      default: {
        baseRatePer1000 = 24800;
      }
    }

    const fileSubtotal = baseRatePer1000 * qtyMultiplier;

    let clipPreTax = 0;
    if (pvcClipType && pvcClipQty) {
      const cQty = Number(pvcClipQty) || 1000;
      let clipRatePer1000 = 2300;
      if (pvcClipType.includes("2")) clipRatePer1000 = 2600;
      if (pvcClipType.includes("3")) clipRatePer1000 = 3000;
      clipPreTax = (clipRatePer1000 * cQty) / 1000;
    }

    const applicableCost = Math.round((fileSubtotal + clipPreTax) * 100) / 100;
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
  }, [selectedPaper, selectedColor, selectedFinishingIds, pocketOption, spotUvOption, pvcClipType, pvcClipQty, quantity]);

  const dynamicProduct = useMemo(() => {
    const p = { ...product };
    if (selectedPaper === "pvc-matt-small") {
      p.sizes = [];
      p.features = [
        "Product Ref. : DF-2/2nd Edition (Sample File)",
        "SMALL SIZE",
        "Size (In inch): 9\"x12\"",
        "Production Time : 3 Working days",
        "Paper Quality : 300 Micron PP Sheet",
        "Lamination Type : Matt Finish (No Lamination)",
        "Pocket Option : Not Available",
        "Number of creases at the center fold : One",
        "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
        "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
      ];
      p.product_details = {
        code: "DF-2",
        lamination: "Matt Finish (No Lamination)",
        uv: "Not Available",
        foil: "Not Available",
        die_cut: "Single Crease Folding",
        production_time: "3 Working Days"
      };
      p.finishing_options = [];
      p.color_options = [
        { id: "multicolor-outer", label: "Multicolor at Outer Side Only", price: 0 },
        { id: "multicolor-both", label: "Multicolor at Outer + Inner Side", price: 0 }
      ];
    } else if (selectedPaper === "pvc-gloss-small") {
      p.sizes = [];
      p.features = [
        "Product Ref. : DF-1/2nd Edition (Sample File)",
        "SMALL SIZE",
        "Size (In inch): 9\"x12\"",
        "Production Time : 3 Working days",
        "Paper Quality : 300 Micron PP Sheet",
        "Lamination Type : Gloss Coated",
        "Pocket Option : Not Available",
        "Number of creases at the center fold : One",
        "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
        "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
      ];
      p.product_details = {
        code: "DF-1",
        lamination: "Gloss Coated",
        uv: "Not Available",
        foil: "Not Available",
        die_cut: "Single Crease Folding",
        production_time: "3 Working Days"
      };
      p.finishing_options = [];
      p.color_options = [
        {
          id: "multicolor-outer",
          label: "Multicolor at Outer Side Only",
          price: 0
        },
        {
          id: "multicolor-both",
          label: "Multicolor at Outer + Inner Side",
          price: 0
        }
      ];
    } else if (selectedPaper === "pvc-gloss-big") {
      p.features = [
        "Product Ref. : DF-3/2nd Edition (Sample File)",
        "BIG SIZE",
        "Size (In inch): 9.5\"x12.5\"",
        "Production Time : 4 Working days",
        "Paper Quality : 300 Micron PP Sheet",
        "Lamination Type : Gloss Coated",
        "Pocket Option : Available",
        "Number of creases at the center fold : Two",
        "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
        "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
      ];
      p.sizes = [];
      p.product_details = {
        code: "DF-3",
        lamination: "Gloss Coated",
        uv: "Not Available",
        foil: "Not Available",
        die_cut: "Two Crease Folding",
        production_time: "4 Working Days"
      };
      p.finishing_options = [
        { id: "pocket", label: "Pocket", price: 0 }
      ];
      p.color_options = [
        { id: "multicolor-outer", label: "Multicolor at Outer Side Only", price: 0 },
        { id: "multicolor-both", label: "Multicolor at Outer + Inner Side", price: 0 }
      ];
    } else if (selectedPaper === "pvc-matt-big") {
      p.sizes = [];
      p.features = [
        "Product Ref. : DF-4/2nd Edition (Sample File)",
        "BIG SIZE",
        "Size (In inch): 9.5\"x12.5\"",
        "Production Time : 4 Working days",
        "Paper Quality : 300 Micron PP Sheet",
        "Lamination Type : Matt Finish (No Lamination)",
        "Pocket Option : Available",
        "Number of creases at the center fold : Two",
        "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
        "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
      ];
      p.product_details = {
        code: "DF-4",
        lamination: "Matt Finish (No Lamination)",
        uv: "Not Available",
        foil: "Not Available",
        die_cut: "Two Crease Folding",
        production_time: "4 Working Days"
      };
      p.finishing_options = [
        { id: "pocket", label: "Pocket", price: 0 }
      ];
      p.color_options = [
        { id: "multicolor-outer", label: "Multicolor at Outer Side Only", price: 0 },
        { id: "multicolor-both", label: "Multicolor at Outer + Inner Side", price: 0 }
      ];
    } else if (selectedPaper === "sbs-gloss-small") {
      p.features = [
        "Product Ref. : DF-5/2nd Edition (Sample File)",
        "SMALL SIZE",
        "Size (In inch): 9\"x12\"",
        "Production Time : 3 Working days",
        "Paper Quality : 260 Gsm SBS Paper",
        "Lamination Type : Gloss Lamination",
        "Pocket Option : Not Available",
        "Number of creases at the center fold : One",
        "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
        "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
      ];
      p.product_details = {
        code: "DF-5",
        lamination: "Gloss Lamination",
        uv: "Not Available",
        foil: "Not Available",
        die_cut: "Single Crease Folding",
        production_time: "3 Working Days"
      };
      p.finishing_options = [{ id: "pvc-clip", label: "File Clip", price: 0 }];
      p.color_options = [
        { id: "multicolor-outer", label: "Multicolor Outer Side Only", price: 0 },
        { id: "multicolor-both", label: "Multicolor Outer Side + Black Color Inner Side", price: 0 }
      ];
    } else if (selectedPaper === "sbs-matt-small") {
      p.features = [
        "Product Ref. : DF-6/2nd Edition (Sample File)",
        "SMALL SIZE",
        "Size (In inch): 9\"x12\"",
        "Production Time : 3 Working days",
        "Paper Quality : 260 Gsm SBS Paper",
        "Lamination Type : Matt Lamination",
        "Pocket Option : Not Available",
        "Number of creases at the center fold : One",
        "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
        "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
      ];
      p.product_details = {
        code: "DF-6",
        lamination: "Matt Lamination",
        uv: "Not Available",
        foil: "Not Available",
        die_cut: "Single Crease Folding",
        production_time: "3 Working Days"
      };
      p.finishing_options = [
        { id: "spot-uv", label: "Spot UV", price: 0 },
        { id: "pvc-clip", label: "File Clip", price: 0 }
      ];
      p.color_options = [
        { id: "multicolor-outer", label: "Multicolor Outer Side Only", price: 0 },
        { id: "multicolor-both", label: "Multicolor Outer Side + Black Color Inner Side", price: 0 }
      ];
    } else if (selectedPaper === "sbs-gloss-big") {
      p.features = [
        "Product Ref. : DF-7/2nd Edition (Sample File)",
        "BIG SIZE",
        "Size (In inch): 9.5\"x12.5\"",
        "Production Time : 4 Working days",
        "Paper Quality : 260 Gsm SBS Paper",
        "Lamination Type : Gloss Lamination",
        "Pocket Option : Available",
        "Number of creases at the center fold : Two",
        "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
        "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
      ];
      p.product_details = {
        code: "DF-7",
        lamination: "Gloss Lamination",
        uv: "Not Available",
        foil: "Not Available",
        die_cut: "Two Crease Folding",
        production_time: "4 Working Days"
      };
      p.finishing_options = [
        { id: "pocket", label: "Pocket", price: 0 },
        { id: "pvc-clip", label: "File Clip", price: 0 }
      ];
      p.color_options = [
        { id: "multicolor-outer", label: "Multicolor Outer Side Only", price: 0 },
        { id: "multicolor-both", label: "Multicolor Outer Side + Black Color Inner Side", price: 0 }
      ];
    } else if (selectedPaper === "sbs-matt-big") {
      p.features = [
        "Product Ref. : DF-8/2nd Edition (Sample File)",
        "BIG SIZE",
        "Size (In inch): 9.5\"x12.5\"",
        "Production Time : 4 Working days",
        "Paper Quality : 260 Gsm SBS Paper",
        "Lamination Type : Matt Lamination",
        "Pocket Option : Available",
        "Number of creases at the center fold : Two",
        "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
        "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
      ];
      p.product_details = {
        code: "DF-8",
        lamination: "Matt Lamination",
        uv: "Not Available",
        foil: "Not Available",
        die_cut: "Two Crease Folding",
        production_time: "4 Working Days"
      };
      p.finishing_options = [
        { id: "pocket", label: "Pocket", price: 0 },
        { id: "pvc-clip", label: "File Clip", price: 0 }
      ];
      p.color_options = [
        { id: "multicolor-outer", label: "Multicolor Outer Side Only", price: 0 },
        { id: "multicolor-both", label: "Multicolor Outer Side + Black Color Inner Side", price: 0 }
      ];
    }
    return p;
  }, [product, selectedPaper]);

  const isPocketRequired = dynamicProduct.finishing_options.some(f => f.id === 'pocket');
  const isAllOptionsSelected = Boolean(
    selectedPaper &&
    selectedColor &&
    (!isPocketRequired || (pocketOption && pocketOption !== "")) &&
    Number(quantity) >= 1000
  );

  if (!breakdown) return null;

  const handleBuyNow = () => {
    if (!isAllOptionsSelected) {
      toast.error("Please select all options before placing order");
      return;
    }
    createDirectOrder(product, breakdown.total, Number(quantity) || 1, {
      orderName,
      size: selectedSize,
      paper: selectedPaper,
      color: selectedColor,
      finishing: [
        selectedFinishingIds.join(", "),
        pocketOption && pocketOption !== "Not Required" ? `Pocket (${pocketOption})` : "",
        spotUvOption && spotUvOption !== "Not Required" ? `Spot UV (${spotUvOption})` : "",
        pvcClipType && pvcClipQty ? `PVC Clip (${pvcClipType} - Qty ${pvcClipQty})` : ""
      ].filter(Boolean).join(", "),
      privacy: privacyPacking,
      pressline,
    });
    toast.success("Order Added!", { description: `${product.name} order has been created.` });
  };

  const productionTime = product.features?.find(f => f.includes("Time")) || "Production Time : 7-10 days";

  const fileOptionImages = useMemo(() => {
    if (product.slug === "files-pvc-clip") {
      return ["/assets/Files/pcb (4).png"];
    }
    if (selectedPaper.startsWith("pvc")) {
      return [
        "/assets/Files/pvc.png",
        "/assets/Files/pvc (2).png",
        "/assets/Files/pcb (4).png"
      ];
    }
    return [
      "/assets/Files/sbs (1).png",
      "/assets/Files/sbs (2).png",
      "/assets/Files/sbs (3).png",
      "/assets/Files/sbs (4).png",
      "/assets/Files/sbs (5).png"
    ];
  }, [product.slug, selectedPaper]);

  const [activeFileImgIdx, setActiveFileImgIdx] = useState(0);

  useEffect(() => {
    setActiveFileImgIdx(0);
  }, [selectedPaper]);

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
          {/* LEFT: Image & Descriptions (Pattern matching Metal Card) */}
          <div className="flex flex-col items-center lg:items-stretch space-y-4">
            <div className="w-full max-w-[450px] aspect-[4/3] bg-gray-50 border shadow-sm flex items-center justify-center mx-auto overflow-hidden rounded-md relative group">
              <img
                src={fileOptionImages[activeFileImgIdx] || fileOptionImages[0]}
                alt={product.name}
                className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            {/* Thumbnail Row */}
            {fileOptionImages.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-[450px] mx-auto w-full">
                {fileOptionImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveFileImgIdx(idx)}
                    className={`relative w-16 h-12 rounded border-2 overflow-hidden flex-shrink-0 transition-all p-0.5 bg-white ${
                      activeFileImgIdx === idx
                        ? "border-blue-600 ring-2 ring-blue-200 scale-105 shadow-sm"
                        : "border-gray-200 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            <div className="w-full">
              <FullProductDetails product={dynamicProduct} />
            </div>
          </div>

          {/* RIGHT: Add Order Form (Using select dropdowns) */}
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
                  value={selectedPaper}
                  onChange={(e) => {
                    setSelectedPaper(e.target.value);
                    setSelectedColor("multicolor-outer");
                    setSelectedFinishingIds([]);
                    setPocketOption("");
                    setSpotUvOption("Not Required");
                    setPvcClipType("");
                    setPvcClipQty("");
                  }}
                >
                  <option value="">--Select--</option>
                  {(product.paper_types || []).map(p => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div className="font-bold border-b pb-1 text-black">Select Detail</div>

              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-start gap-4">
                <label className="font-bold text-right text-gray-700 pt-2">Qty.</label>
                <div>
                  <Input
                    type="number"
                    min={1000}
                    max={20000}
                    step={1000}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    onBlur={() => {
                      let val = Number(quantity);

                      if (!val || val < 1000) {
                        val = 1000;
                      }

                      if (val > 20000) {
                        val = 20000;
                      }

                      val = Math.ceil(val / 1000) * 1000;

                      if (val > 20000) {
                        val = 20000;
                      }

                      setQuantity(val);
                    }}
                    className="border border-gray-300 p-2 w-full max-w-[150px] bg-white outline-none rounded-none"
                  />
                  <span className="text-[11px] text-gray-500 block mt-1">
                    (Min Qty. : 1000, Max Qty. : 20000)
                  </span>                </div>
              </div>

              {dynamicProduct.sizes.length > 0 && !selectedPaper.startsWith('pvc-') && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Size</label>
                  <select
                    className="border border-gray-300 p-2 w-full max-w-[250px] bg-white outline-none"
                    value={selectedSize}
                    onChange={e => setSelectedSize(e.target.value)}
                  >
                    <option value="">--Select Size--</option>
                    {(product.sizes || []).map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {dynamicProduct.color_options.length > 0 && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Printing</label>
                  <select
                    className="border border-gray-300 p-2 w-full max-w-[250px] bg-white outline-none"
                    value={selectedColor || dynamicProduct.color_options[0]?.id || "multicolor-outer"}
                    onChange={e => setSelectedColor(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    {(dynamicProduct.color_options || []).map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {dynamicProduct.finishing_options.length > 0 && dynamicProduct.finishing_options.some(f => f.id === 'pocket') && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Pocket</label>
                  <select
                    className="border border-gray-300 p-2 w-full max-w-[250px] bg-white outline-none"
                    value={pocketOption}
                    onChange={e => setPocketOption(e.target.value)}
                  >
                    <option value="">--Select--</option>
                    <option value="Left Side">Left Side</option>
                    <option value="Right Side">Right Side</option>
                    {!selectedPaper.startsWith("sbs-") && (
                      <option value="Both Side">Both Side</option>
                    )}
                    <option value="Not Required">Not Required</option>
                  </select>
                </div>
              )}
              {dynamicProduct.finishing_options.some(f => f.id === "spot-uv") && (
                <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                  <label className="font-bold text-right text-gray-700">Spot UV</label>
                  <select
                    className="border border-gray-300 p-2 w-full max-w-[250px] bg-white outline-none"
                    value={spotUvOption}
                    onChange={e => {
                      const val = e.target.value;
                      setSpotUvOption(val);
                      setSelectedFinishingIds(prev => {
                        const filtered = prev.filter(id => id !== 'spot-uv');
                        return val === 'Outer Side Only' ? [...filtered, 'spot-uv'] : filtered;
                      });
                    }}
                  >
                    <option value="Not Required">Not Required</option>
                    <option value="Outer Side Only">Outer Side Only</option>
                  </select>
                </div>
              )}


              <div className="grid grid-cols-[140px_1fr] sm:grid-cols-[160px_1fr] items-center gap-4">
                <label className="font-bold text-right text-gray-700">Privacy Packing</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="files_privacy" checked={privacyPacking === 'Required'} onChange={() => setPrivacyPacking('Required')} />
                    Required
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="files_privacy" checked={privacyPacking === 'Not Required'} onChange={() => setPrivacyPacking('Not Required')} />
                    Not Required
                  </label>
                </div>
              </div>

              <B2BFileSelector
                fileOption={fileOption}
                setFileOption={setFileOption}
                onFileChange={handleFileChange}
                radioName="files_file_opt"
              />

              {/* Pricing Box */}
              {/* Pricing */}
              <RateSection
                applicableCost={breakdown.applicableCost}
                gstAmount={breakdown.gst}
                amountPayable={breakdown.amountPayable}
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
// CUSTOM LETTERHEADS CONFIGURATOR (Dropdown Pattern)

export { FilesCustomizer };
