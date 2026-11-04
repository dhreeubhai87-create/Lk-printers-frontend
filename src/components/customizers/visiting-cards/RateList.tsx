import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  Printer,
  Copy,
  Check,
  Info,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  FileText,
  Percent,
  Layers,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  Calculator,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export interface RateItem {
  id: string;
  category: string;
  categorySlug: string;
  categoryBadge: string;
  themeColor: string;
  title: string;
  specification: string;
  printingType: string;
  quantity: string;
  quantityNote?: string;
  glossArea?: string;
  rateWithGst: number;
  baseRate: number;
  gstAmount: number;
  productSlug: string;
  productCode?: string;
  isPopular?: boolean;
}

export const VISITING_CARDS_RATE_DATA: RateItem[] = [
  // 1. 400 GSM (Quantity: 10 Table / 1000 to 2000)
  {
    id: "400gsm-single-uv",
    category: "400 GSM Cards",
    categorySlug: "400-gsm",
    categoryBadge: "400 GSM Premium",
    themeColor: "#283593",
    title: "400 GSM Matt + Spot UV",
    specification: "Imported 400 GSM Art Paper + Smooth Matt Lamination",
    printingType: "Single Side Printing + Single Side UV",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 1484.44,
    baseRate: 1258.0,
    gstAmount: 226.44,
    productSlug: "regular-matt-uv",
    productCode: "14",
    isPopular: true,
  },
  {
    id: "400gsm-both-single-uv",
    category: "400 GSM Cards",
    categorySlug: "400-gsm",
    categoryBadge: "400 GSM Premium",
    themeColor: "#283593",
    title: "400 GSM Matt + Spot UV",
    specification: "Imported 400 GSM Art Paper + Smooth Matt Lamination",
    printingType: "Both Side Printing + Single UV",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 1531.64,
    baseRate: 1298.00,
    gstAmount: 233.64,
    productSlug: "regular-matt-uv",
    productCode: "14",
  },
  {
    id: "400gsm-both-both-uv",
    category: "400 GSM Cards",
    categorySlug: "400-gsm",
    categoryBadge: "400 GSM Premium",
    themeColor: "#283593",
    title: "400 GSM Matt + Spot UV",
    specification: "Imported 400 GSM Art Paper + Smooth Matt Lamination",
    printingType: "Both Side Printing + Both Side UV",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 1767.64,
    baseRate: 1498.0,
    gstAmount: 269.64,
    productSlug: "regular-matt-uv",
    productCode: "14",
    isPopular: true,
  },

  // 2. 350 GSM (Quantity: 10 Table / 1000 to 2000)
  {
    id: "350gsm-matt-lamination",
    category: "350 GSM Cards",
    categorySlug: "350-gsm",
    categoryBadge: "350 GSM Classic",
    themeColor: "#0077c8",
    title: "350 GSM Matt Lamination",
    specification: "350 GSM Art Paper + Smooth Velvety Matt Film",
    printingType: "Matt Lamination",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 1083.24,
    baseRate: 918.0,
    gstAmount: 165.24,
    productSlug: "regular-matt",
    productCode: "15",
    isPopular: true,
  },
  {
    id: "350gsm-matt-texture",
    category: "350 GSM Cards",
    categorySlug: "350-gsm",
    categoryBadge: "350 GSM Classic",
    themeColor: "#0077c8",
    title: "350 GSM Matt + Texture",
    specification: "350 GSM Art Paper + Matt Film with Premium Texture Emboss",
    printingType: "Matt + Texture",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 1484.44,
    baseRate: 1258.0,
    gstAmount: 226.44,
    productSlug: "regular-matt-texture",
    productCode: "16",
  },

  // 3. REGULAR VISITING CARDS - Gloss Lamination (Quantity: 10 Table / 1000 to 2000)
  {
    id: "regular-gloss-1side",
    category: "Gloss Lamination",
    categorySlug: "gloss-lamination",
    categoryBadge: "Regular Gloss",
    themeColor: "#00897b",
    title: "Gloss Laminated Card",
    specification: "Standard Regular Visiting Card + High Gloss Thermal Lamination",
    printingType: "1 Side",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 528.64,
    baseRate: 448.0,
    gstAmount: 80.64,
    productSlug: "regular-gloss",
    productCode: "18",
  },
  {
    id: "regular-gloss-1side-blackback",
    category: "Gloss Lamination",
    categorySlug: "gloss-lamination",
    categoryBadge: "Regular Gloss",
    themeColor: "#00897b",
    title: "Gloss Laminated Card",
    specification: "Standard Regular Visiting Card + High Gloss Thermal Lamination",
    printingType: "1 Side with Black Back Printing",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 542.8,
    baseRate: 460.0,
    gstAmount: 82.8,
    productSlug: "regular-gloss",
    productCode: "18",
  },
  {
    id: "regular-gloss-2side",
    category: "Gloss Lamination",
    categorySlug: "gloss-lamination",
    categoryBadge: "Regular Gloss",
    themeColor: "#00897b",
    title: "Gloss Laminated Card",
    specification: "Standard Regular Visiting Card + High Gloss Thermal Lamination",
    printingType: "2 Side",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 717.44,
    baseRate: 608.0,
    gstAmount: 109.44,
    productSlug: "regular-gloss",
    productCode: "18",
    isPopular: true,
  },

  // 4. REGULAR VISITING CARDS - Gloss UV Coated (Quantity: 10 Table / 1000 to 2000)
  {
    id: "regular-uv-coated-1side",
    category: "Gloss UV Coated",
    categorySlug: "gloss-uv-coated",
    categoryBadge: "Regular Gloss UV",
    themeColor: "#e65100",
    title: "Gloss UV Coated Card",
    specification: "Full Gloss Flood UV Varnish Coating",
    printingType: "1 Side",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 505.04,
    baseRate: 428.0,
    gstAmount: 77.04,
    productSlug: "regular-gloss-coated",
    productCode: "19",
  },
  {
    id: "regular-uv-coated-1side-blackback",
    category: "Gloss UV Coated",
    categorySlug: "gloss-uv-coated",
    categoryBadge: "Regular Gloss UV",
    themeColor: "#e65100",
    title: "Gloss UV Coated Card",
    specification: "Full Gloss Flood UV Varnish Coating",
    printingType: "1 Side with Black Back Printing",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 519.2,
    baseRate: 440.0,
    gstAmount: 79.2,
    productSlug: "regular-gloss-coated",
    productCode: "19",
  },
  {
    id: "regular-uv-coated-2side",
    category: "Gloss UV Coated",
    categorySlug: "gloss-uv-coated",
    categoryBadge: "Regular Gloss UV",
    themeColor: "#e65100",
    title: "Gloss UV Coated Card",
    specification: "Full Gloss Flood UV Varnish Coating",
    printingType: "2 Side",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 693.84,
    baseRate: 588.0,
    gstAmount: 105.84,
    productSlug: "regular-gloss-coated",
    productCode: "19",
    isPopular: true,
  },

  // 5. 180 Micron NT Card + Gloss UV Coating (Quantity: 1000)
  {
    id: "nt180-gloss-uv-single",
    category: "180 Micron NT Cards",
    categorySlug: "180-micron-nt",
    categoryBadge: "180 Micron NT",
    themeColor: "#6a1b9a",
    title: "180 Micron NT Card + Gloss UV Coating",
    specification: "Tear-proof Synthetic NT Paper + Gloss UV Coating",
    printingType: "Single Side",
    quantity: "1000",
    quantityNote: "Fixed 1000 Cards Batch",
    rateWithGst: 741.04,
    baseRate: 628.00,
    gstAmount: 113.04,
    productSlug: "nt-pvc-180-micron",
    productCode: "NT-UV",
  },
  {
    id: "nt180-gloss-uv-both",
    category: "180 Micron NT Cards",
    categorySlug: "180-micron-nt",
    categoryBadge: "180 Micron NT",
    themeColor: "#6a1b9a",
    title: "180 Micron NT Card + Gloss UV Coating",
    specification: "Tear-proof Synthetic NT Paper + Gloss UV Coating",
    printingType: "Both Side",
    quantity: "1000",
    quantityNote: "Fixed 1000 Cards Batch",
    rateWithGst: 835.44,
    baseRate: 708.00,
    gstAmount: 127.44,
    productSlug: "nt-pvc-180-micron",
    productCode: "NT-UV",
    isPopular: true,
  },

  // 6. 180 Micron NT (Quantity: 1000)
  {
    id: "nt180-plain-single",
    category: "180 Micron NT Cards",
    categorySlug: "180-micron-nt",
    categoryBadge: "180 Micron NT",
    themeColor: "#6a1b9a",
    title: "180 Micron NT Card",
    specification: "Tear-proof Synthetic Non-Tearable Sheet (Standard)",
    printingType: "Single Side",
    quantity: "1000",
    quantityNote: "Fixed 1000 Cards Batch",
    rateWithGst: 670.24,
    baseRate: 568.0,
    gstAmount: 102.24,
    productSlug: "nt-pvc-180-micron",
    productCode: "NT-STD",
  },
  {
    id: "nt180-plain-both",
    category: "180 Micron NT Cards",
    categorySlug: "180-micron-nt",
    categoryBadge: "180 Micron NT",
    themeColor: "#6a1b9a",
    title: "180 Micron NT Card",
    specification: "Tear-proof Synthetic Non-Tearable Sheet (Standard)",
    printingType: "Both Side",
    quantity: "1000",
    quantityNote: "Fixed 1000 Cards Batch",
    rateWithGst: 764.64,
    baseRate: 648.0,
    gstAmount: 116.64,
    productSlug: "nt-pvc-180-micron",
    productCode: "NT-STD",
  },

  // 7. 180 Micron NT Card + Drip-Off (Quantity: 1000)
  {
    id: "nt180-dripoff-single",
    category: "180 Micron NT Cards",
    categorySlug: "180-micron-nt",
    categoryBadge: "180 Micron NT",
    themeColor: "#6a1b9a",
    title: "180 Micron NT Card + Drip-Off",
    specification: "Tear-proof Synthetic Sheet with Dual Effect Drip-Off Texture",
    printingType: "Single Side",
    glossArea: "Not Required - All Drip-Off Area",
    quantity: "1000",
    quantityNote: "Fixed 1000 Cards Batch",
    rateWithGst: 811.84,
    baseRate: 688.0,
    gstAmount: 123.84,
    productSlug: "nt-pvc-180-micron",
    productCode: "NT-DRIP",
  },
  {
    id: "nt180-dripoff-both",
    category: "180 Micron NT Cards",
    categorySlug: "180-micron-nt",
    categoryBadge: "180 Micron NT",
    themeColor: "#6a1b9a",
    title: "180 Micron NT Card + Drip-Off",
    specification: "Tear-proof Synthetic Sheet with Dual Effect Drip-Off Texture",
    printingType: "Both Side",
    glossArea: "Not Required - All Drip-Off Area",
    quantity: "1000",
    quantityNote: "Fixed 1000 Cards Batch",
    rateWithGst: 906.24,
    baseRate: 768.0,
    gstAmount: 138.24,
    productSlug: "nt-pvc-180-micron",
    productCode: "NT-DRIP",
    isPopular: true,
  },

  // 8. REGULAR VISITING CARDS - with Lamination - Without Coated (Quantity: 10 Table / 1000 to 2000)
  {
    id: "regular-without-coated-single",
    category: "Without Coated (Economy)",
    categorySlug: "without-coated",
    categoryBadge: "Regular Economy",
    themeColor: "#37474f",
    title: "With Lamination - Without Coated",
    specification: "Direct Economy Thermal Lamination Without Chemical Coating",
    printingType: "Single Side",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 481.44,
    baseRate: 408.0,
    gstAmount: 73.44,
    productSlug: "regular-without",
    productCode: "20",
  },
  {
    id: "regular-without-coated-single-blackback",
    category: "Without Coated (Economy)",
    categorySlug: "without-coated",
    categoryBadge: "Regular Economy",
    themeColor: "#37474f",
    title: "With Lamination - Without Coated",
    specification: "Direct Economy Thermal Lamination Without Chemical Coating",
    printingType: "Single Side + Black Back Printing",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 495.6,
    baseRate: 420.0,
    gstAmount: 75.6,
    productSlug: "regular-without",
    productCode: "20",
  },
  {
    id: "regular-without-coated-both",
    category: "Without Coated (Economy)",
    categorySlug: "without-coated",
    categoryBadge: "Regular Economy",
    themeColor: "#37474f",
    title: "With Lamination - Without Coated",
    specification: "Direct Economy Thermal Lamination Without Chemical Coating",
    printingType: "Both Side",
    quantity: "10 Table / 1000 to 2000",
    quantityNote: "Min. Order 1000 Cards",
    rateWithGst: 623.04,
    baseRate: 528.0,
    gstAmount: 95.04,
    productSlug: "regular-without",
    productCode: "20",
    isPopular: true,
  },
];

const CATEGORIES = [
  { id: "all", label: "All Rates (19)" },
  { id: "400-gsm", label: "400 GSM Cards" },
  { id: "350-gsm", label: "350 GSM Cards" },
  { id: "gloss-lamination", label: "Gloss Lamination" },
  { id: "gloss-uv-coated", label: "Gloss UV Coated" },
  { id: "180-micron-nt", label: "180 Micron NT" },
  { id: "without-coated", label: "Without Coated" },
];

export interface RateListProps {
  onSelectProduct?: (slug: string) => void;
  compact?: boolean;
}

export function RateList({ onSelectProduct, compact = false }: RateListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showGstBreakdown, setShowGstBreakdown] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const filteredItems = useMemo(() => {
    return VISITING_CARDS_RATE_DATA.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.categorySlug === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.printingType.toLowerCase().includes(q) ||
        item.specification.toLowerCase().includes(q) ||
        (item.glossArea && item.glossArea.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleCopyRates = () => {
    const text = VISITING_CARDS_RATE_DATA.map(
      (item) =>
        `• ${item.category} - ${item.printingType}: ₹${item.rateWithGst.toFixed(2)} (Incl. 18% GST) [Qty: ${item.quantity}]`
    ).join("\n");

    const fullMessage = `LK PRINTERS - VISITING CARDS B2B RATE LIST (WITH 18% GST INCLUDED)\n\n${text}\n\n* All rates are inclusive of 18% GST.\n* Minimum order as specified.\n* Pan India Delivery.`;

    navigator.clipboard.writeText(fullMessage);
    setCopied(true);
    toast.success("Rate list copied to clipboard!");
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full space-y-6">
      {/* HEADER BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#002244] via-[#003366] to-[#0d47a1] text-white p-6 md:p-8 shadow-lg border border-blue-900/40">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold px-2.5 py-0.5 text-xs shadow-sm uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> B2B Wholesale Rates
              </Badge>
              <Badge className="bg-emerald-500/90 text-white font-bold px-2.5 py-0.5 text-xs flex items-center gap-1 border border-emerald-400/30">
                <Percent className="w-3 h-3" /> All Rates Include 18% GST
              </Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
              <span>Visiting Cards Rate List</span>
              <span className="text-amber-300 font-normal text-lg sm:text-xl">
                (रेट लिस्ट - जीएसटी सहित)
              </span>
            </h1>

            <p className="text-blue-100/90 text-sm max-w-2xl leading-relaxed">
              Official wholesale B2B price list for Offset & Digital Visiting Cards. Direct factory rates tailored for graphic designers, offset printers, advertising agencies, and bulk buyers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 print:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyRates}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 hover:border-white/30 backdrop-blur-xs font-medium text-xs rounded-xl shadow-xs transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 mr-1.5" />
                  Copy Rates
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 hover:border-white/30 backdrop-blur-xs font-medium text-xs rounded-xl shadow-xs transition-all"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              Print
            </Button>
          </div>
        </div>

        {/* GST Notice Strip */}
        <div className="mt-6 pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-200">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-semibold">
              नोट: दी गई सभी दरें 18% जीएसटी के साथ हैं (All rates listed are net payable including 18% GST).
            </span>
          </div>

          {/* GST BREAKDOWN TOGGLE */}
          <div className="flex items-center gap-3 bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-lg border border-white/10 transition-colors w-fit print:hidden">
            <span className="text-white text-xs font-medium flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5 text-amber-300" />
              Show Base + 18% GST Breakdown
            </span>
            <Switch
              checked={showGstBreakdown}
              onCheckedChange={setShowGstBreakdown}
              className="data-[state=checked]:bg-amber-400 data-[state=unchecked]:bg-white/30 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* CONTROLS: SEARCH & CATEGORY FILTER */}
      <div className="space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* SEARCH INPUT */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by finish, GSM, printing type (e.g. UV, Matt, NT)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 rounded-xl bg-white border-slate-200 shadow-xs focus-visible:ring-[#003366]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Showing {filteredItems.length} of {VISITING_CARDS_RATE_DATA.length} rates</span>
          </div>
        </div>

        {/* CATEGORY TABS */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${isActive
                  ? "bg-[#003366] text-white border-[#003366] shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                  }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* RATE LIST TABLE (DESKTOP & TABLET) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-4 sm:px-6">Category & Product</th>
                <th className="py-3.5 px-4 sm:px-6">Printing / Finish Type</th>
                <th className="py-3.5 px-4 text-center">Batch Quantity</th>
                {showGstBreakdown && (
                  <>
                    <th className="py-3.5 px-4 text-right text-slate-600">Base Rate</th>
                    <th className="py-3.5 px-4 text-right text-amber-700">GST (18%)</th>
                  </>
                )}
                <th className="py-3.5 px-4 sm:px-6 text-right bg-emerald-50/50 text-emerald-950 font-black">
                  Total Rate (₹)
                  <span className="block text-[10px] font-normal text-emerald-700">
                    Incl. 18% GST
                  </span>
                </th>
                <th className="py-3.5 px-4 text-center print:hidden">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={showGstBreakdown ? 7 : 5}
                    className="py-12 text-center text-slate-500 font-medium"
                  >
                    No matching rates found for "{searchQuery}".
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => {
                  return (
                    <tr
                      key={item.id}
                      className={`group hover:bg-blue-50/40 transition-colors ${idx % 2 === 1 ? "bg-slate-50/30" : "bg-white"
                        }`}
                    >
                      {/* CATEGORY & PRODUCT */}
                      <td className="py-3.5 px-4 sm:px-6 align-middle">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-block w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: item.themeColor }}
                            />
                            <span className="font-bold text-slate-900 text-sm">
                              {item.category}
                            </span>
                            {item.isPopular && (
                              <Badge className="bg-amber-100 text-amber-900 hover:bg-amber-200 border-amber-300 text-[10px] font-bold px-1.5 py-0">
                                Most Popular
                              </Badge>
                            )}
                          </div>
                          <span className="text-xs text-slate-500 line-clamp-1">
                            {item.specification}
                          </span>
                        </div>
                      </td>

                      {/* PRINTING / FINISH TYPE */}
                      <td className="py-3.5 px-4 sm:px-6 align-middle">
                        <div className="font-medium text-slate-800">
                          {item.printingType}
                        </div>
                        {item.glossArea && (
                          <div className="text-[11px] text-purple-700 font-medium mt-0.5">
                            Gloss Area: {item.glossArea}
                          </div>
                        )}
                      </td>

                      {/* BATCH QUANTITY */}
                      <td className="py-3.5 px-4 align-middle text-center">
                        <Badge
                          variant="outline"
                          className="font-medium text-xs bg-slate-100/70 border-slate-300 text-slate-700 whitespace-nowrap"
                        >
                          {item.quantity}
                        </Badge>
                        {item.quantityNote && (
                          <span className="block text-[10px] text-slate-400 mt-0.5">
                            {item.quantityNote}
                          </span>
                        )}
                      </td>

                      {/* BASE RATE (IF TOGGLED) */}
                      {showGstBreakdown && (
                        <td className="py-3.5 px-4 align-middle text-right font-mono text-slate-600 text-xs sm:text-sm">
                          ₹{item.baseRate.toFixed(2)}
                        </td>
                      )}

                      {/* GST 18% (IF TOGGLED) */}
                      {showGstBreakdown && (
                        <td className="py-3.5 px-4 align-middle text-right font-mono text-amber-800 text-xs sm:text-sm">
                          +₹{item.gstAmount.toFixed(2)}
                        </td>
                      )}

                      {/* TOTAL RATE WITH GST */}
                      <td className="py-3.5 px-4 sm:px-6 align-middle text-right bg-emerald-50/30">
                        <div className="inline-flex flex-col items-end">
                          <span className="text-base sm:text-lg font-black text-emerald-700 tracking-tight font-mono">
                            ₹{item.rateWithGst.toFixed(2)}
                          </span>
                          <span className="text-[10px] font-semibold text-emerald-800 uppercase tracking-wider bg-emerald-100 px-1.5 py-0.2 rounded-xs">
                            GST 18% Included
                          </span>
                        </div>
                      </td>

                      {/* ACTION BUTTON */}
                      <td className="py-3.5 px-4 align-middle text-center print:hidden">
                        <Link
                          to="/product/$slug"
                          params={{ slug: item.productSlug }}
                          onClick={() => {
                            if (onSelectProduct) onSelectProduct(item.productSlug);
                          }}
                        >
                          <Button
                            size="sm"
                            variant="default"
                            className="bg-[#003366] hover:bg-[#002244] text-white font-semibold text-xs h-8 px-3 rounded-lg shadow-xs transition-all flex items-center gap-1 whitespace-nowrap"
                          >
                            <span>Order Now</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER / SUMMARY STATS */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 font-semibold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              100% Guaranteed Spotless Offset & Digital Quality
            </span>
            <span className="hidden md:inline text-slate-300">•</span>
            <span>Standard Turnaround: 2-3 Business Days</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">Starting from only</span>
            <span className="text-emerald-700 font-extrabold text-sm font-mono">
              ₹481.44 (With GST)
            </span>
          </div>
        </div>
      </div>

      {/* B2B PRINTING GUIDELINES & IMPORTANT TERMS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Info className="w-4 h-4 text-[#003366]" />
            GST & Billing Policy
          </div>
          <p className="text-slate-600 leading-relaxed">
            Every rate published in this rate list already includes 18% Goods & Services Tax (GST). Official Tax Invoices with your company GSTIN will be provided upon checkout for input tax credit claims.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <FileText className="w-4 h-4 text-blue-600" />
            Artwork Guidelines
          </div>
          <p className="text-slate-600 leading-relaxed">
            Submit ready-to-print vector artwork in <strong>CorelDraw (CDR X7 or below)</strong> or high-resolution <strong>Press-Quality PDF</strong> with 3mm bleed. Convert all text to curves and keep font sizes above 8 pt.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Layers className="w-4 h-4 text-amber-600" />
            Spot UV & Drip-Off Notes
          </div>
          <p className="text-slate-600 leading-relaxed">
            For Spot UV and Drip-off cards, provide a 100% Solid Black (K:100) vector layer on a separate page to denote the exact UV embossing area. Full background coverage is not recommended for Spot UV.
          </p>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// MODAL WRAPPER & TRIGGER BUTTON
// ──────────────────────────────────────────────────────────────────────────────

export function RateListModal({
  isOpen,
  onOpenChange,
  trigger,
}: {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 bg-slate-50 border-slate-200">
        <DialogHeader className="sr-only">
          <DialogTitle>Visiting Cards B2B Rate List</DialogTitle>
          <DialogDescription>
            Complete wholesale rates with 18% GST included.
          </DialogDescription>
        </DialogHeader>

        <RateList />
      </DialogContent>
    </Dialog>
  );
}

export function RateListModalTrigger({
  className = "",
  variant = "outline",
}: {
  className?: string;
  variant?: "outline" | "default" | "secondary";
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={variant}
        onClick={() => setOpen(true)}
        className={`font-semibold flex items-center gap-2 cursor-pointer shadow-xs ${className}`}
      >
        <FileText className="w-4 h-4 text-emerald-600" />
        <span>View Visiting Cards Rate List (18% GST Included)</span>
      </Button>

      <RateListModal isOpen={open} onOpenChange={setOpen} />
    </>
  );
}

export default RateList;
