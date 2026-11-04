import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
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
  Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// All rates from Garments Tags.txt
// baseRate = rateWithGst / 1.18  |  gstAmount = rateWithGst - baseRate
// Quantity: 2000 / 4000 / 6000 / 8000 / 10000
// ─────────────────────────────────────────────────────────────────────────────

export interface GarmentsTagRateItem {
  id: string;
  category: string;
  categorySlug: string;
  categoryBadge: string;
  themeColor: string;
  title: string;
  specification: string;
  size?: string;
  quantity: string;
  quantityNote?: string;
  rateWithGst: number;
  baseRate: number;
  gstAmount: number;
  productSlug: string;
  isPopular?: boolean;
}

export const GARMENTS_TAGS_RATE_DATA: GarmentsTagRateItem[] = [
  // ──────────────────────────────────────────────
  // THREAD TAGS
  // ──────────────────────────────────────────────
  {
    id: "thread-type-a-thick",
    category: "Thread Tags",
    categorySlug: "thread",
    categoryBadge: "Thread Tag",
    themeColor: "#1565C0",
    title: "Thread Tag — Type A (Thick)",
    specification: "Thick Thread Tag with Superior Print Quality",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 1693.30,
    baseRate: 1435.00,
    gstAmount: 258.30,
    productSlug: "garments-tags-thread",
    isPopular: true,
  },
  {
    id: "thread-type-b-slim",
    category: "Thread Tags",
    categorySlug: "thread",
    categoryBadge: "Thread Tag",
    themeColor: "#1565C0",
    title: "Thread Tag — Type B (Slim)",
    specification: "Slim Thread Tag with Superior Print Quality",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 1834.90,
    baseRate: 1555.00,
    gstAmount: 279.90,
    productSlug: "garments-tags-thread",
  },
  {
    id: "thread-type-c-pvc",
    category: "Thread Tags",
    categorySlug: "thread",
    categoryBadge: "Thread Tag",
    themeColor: "#1565C0",
    title: "Thread Tag — Type C (PVC)",
    specification: "PVC Thread Tag with Superior Print Quality",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 1976.50,
    baseRate: 1675.00,
    gstAmount: 301.50,
    productSlug: "garments-tags-thread",
  },

  // ──────────────────────────────────────────────
  // GLOSS COATED TAGS
  // ──────────────────────────────────────────────
  {
    id: "gloss-tag-large",
    category: "Gloss Coated Tags",
    categorySlug: "gloss-coated",
    categoryBadge: "Gloss Coated",
    themeColor: "#00897b",
    title: "Gloss Coated Tag — Large",
    specification: "Gloss Coated Garment Tag (Large Size)",
    size: "Large",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 1930.48,
    baseRate: 1636.00,
    gstAmount: 294.48,
    productSlug: "garments-tags-gloss",
    isPopular: true,
  },
  {
    id: "gloss-tag-medium",
    category: "Gloss Coated Tags",
    categorySlug: "gloss-coated",
    categoryBadge: "Gloss Coated",
    themeColor: "#00897b",
    title: "Gloss Coated Tag — Medium",
    specification: "Gloss Coated Garment Tag (Medium Size)",
    size: "Medium",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 1647.28,
    baseRate: 1396.00,
    gstAmount: 251.28,
    productSlug: "garments-tags-gloss",
  },
  {
    id: "gloss-tag-small",
    category: "Gloss Coated Tags",
    categorySlug: "gloss-coated",
    categoryBadge: "Gloss Coated",
    themeColor: "#00897b",
    title: "Gloss Coated Tag — Small",
    specification: "Gloss Coated Garment Tag (Small Size)",
    size: "Small",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 1269.68,
    baseRate: 1076.00,
    gstAmount: 193.68,
    productSlug: "garments-tags-gloss",
  },

  // ──────────────────────────────────────────────
  // MATT TAGS
  // ──────────────────────────────────────────────
  {
    id: "matt-tag-large",
    category: "Matt Tags",
    categorySlug: "matt",
    categoryBadge: "Matt Tag",
    themeColor: "#6a1b9a",
    title: "Matt Tag — Large",
    specification: "Matt Finish Garment Tag (Large Size)",
    size: "Large",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 3527.02,
    baseRate: 2989.00,
    gstAmount: 538.02,
    productSlug: "garments-tags-matt",
    isPopular: true,
  },
  {
    id: "matt-tag-medium",
    category: "Matt Tags",
    categorySlug: "matt",
    categoryBadge: "Matt Tag",
    themeColor: "#6a1b9a",
    title: "Matt Tag — Medium",
    specification: "Matt Finish Garment Tag (Medium Size)",
    size: "Medium",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 2701.02,
    baseRate: 2289.00,
    gstAmount: 412.02,
    productSlug: "garments-tags-matt",
  },
  {
    id: "matt-tag-small",
    category: "Matt Tags",
    categorySlug: "matt",
    categoryBadge: "Matt Tag",
    themeColor: "#6a1b9a",
    title: "Matt Tag — Small",
    specification: "Matt Finish Garment Tag (Small Size)",
    size: "Small",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 2099.22,
    baseRate: 1779.00,
    gstAmount: 320.22,
    productSlug: "garments-tags-matt",
  },

  // ──────────────────────────────────────────────
  // MATT + UV TAGS
  // ──────────────────────────────────────────────
  // Single Side + Single Side UV
  {
    id: "matt-uv-ss-large",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Large",
    specification: "Single Side Printing + Single Side UV (Large)",
    size: "Large",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 4305.82,
    baseRate: 3649.00,
    gstAmount: 656.82,
    productSlug: "garments-tags-matt-uv",
    isPopular: true,
  },
  {
    id: "matt-uv-ss-medium",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Medium",
    specification: "Single Side Printing + Single Side UV (Medium)",
    size: "Medium",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 3314.62,
    baseRate: 2809.00,
    gstAmount: 505.62,
    productSlug: "garments-tags-matt-uv",
  },
  {
    id: "matt-uv-ss-small",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Small",
    specification: "Single Side Printing + Single Side UV (Small)",
    size: "Small",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 2583.02,
    baseRate: 2189.00,
    gstAmount: 394.02,
    productSlug: "garments-tags-matt-uv",
  },

  // Both Side + Single Side UV
  {
    id: "matt-uv-bs-large",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Large (Both Side + Single UV)",
    specification: "Both Side Printing + Single Side UV (Large)",
    size: "Large",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 4695.22,
    baseRate: 3979.00,
    gstAmount: 716.22,
    productSlug: "garments-tags-matt-uv",
  },
  {
    id: "matt-uv-bs-medium",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Medium (Both Side + Single UV)",
    specification: "Both Side Printing + Single Side UV (Medium)",
    size: "Medium",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 3586.02,
    baseRate: 3039.00,
    gstAmount: 547.02,
    productSlug: "garments-tags-matt-uv",
  },
  {
    id: "matt-uv-bs-small",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Small (Both Side + Single UV)",
    specification: "Both Side Printing + Single Side UV (Small)",
    size: "Small",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 2771.82,
    baseRate: 2349.00,
    gstAmount: 422.82,
    productSlug: "garments-tags-matt-uv",
  },

  // Both Side + Both Side UV
  {
    id: "matt-uv-bb-large",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Large (Both Side + Both UV)",
    specification: "Both Side Printing + Both Side UV (Large)",
    size: "Large",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 5379.62,
    baseRate: 4559.00,
    gstAmount: 820.62,
    productSlug: "garments-tags-matt-uv",
  },
  {
    id: "matt-uv-bb-medium",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Medium (Both Side + Both UV)",
    specification: "Both Side Printing + Both Side UV (Medium)",
    size: "Medium",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 4069.82,
    baseRate: 3449.00,
    gstAmount: 620.82,
    productSlug: "garments-tags-matt-uv",
  },
  {
    id: "matt-uv-bb-small",
    category: "Matt + UV Tags",
    categorySlug: "matt-uv",
    categoryBadge: "Matt + UV",
    themeColor: "#c62828",
    title: "Matt + UV Tag — Small (Both Side + Both UV)",
    specification: "Both Side Printing + Both Side UV (Small)",
    size: "Small",
    quantity: "2000 / 4000 / 6000 / 8000 / 10000",
    quantityNote: "Min. Order 2000 Tags",
    rateWithGst: 3114.02,
    baseRate: 2639.00,
    gstAmount: 475.02,
    productSlug: "garments-tags-matt-uv",
  },
];

const CATEGORIES = [
  { id: "all", label: "All Rates (18)" },
  { id: "thread", label: "Thread Tags" },
  { id: "gloss-coated", label: "Gloss Coated Tags" },
  { id: "matt", label: "Matt Tags" },
  { id: "matt-uv", label: "Matt + UV Tags" },
];

export interface GarmentsTagRateListProps {
  onSelectProduct?: (slug: string) => void;
  compact?: boolean;
}

export function GarmentsTagRateList({ onSelectProduct, compact = false }: GarmentsTagRateListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showGstBreakdown, setShowGstBreakdown] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const filteredItems = useMemo(() => {
    return GARMENTS_TAGS_RATE_DATA.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.categorySlug === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.specification.toLowerCase().includes(q) ||
        (item.size && item.size.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleCopyRates = () => {
    const text = GARMENTS_TAGS_RATE_DATA.map(
      (item) =>
        `• ${item.category} - ${item.title}${item.size ? ` (${item.size})` : ""}: ₹${item.rateWithGst.toFixed(2)} (Incl. 18% GST) [Qty: ${item.quantity}]`
    ).join("\n");

    const fullMessage = `LK PRINTERS - GARMENTS TAGS B2B RATE LIST (WITH 18% GST INCLUDED)\n\n${text}\n\n* All rates are inclusive of 18% GST.\n* Minimum order as specified.\n* Pan India Delivery.`;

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
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a237e] via-[#283593] to-[#3949ab] text-white p-6 md:p-8 shadow-lg border border-indigo-900/40">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />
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
              <Tag className="w-7 h-7 text-amber-300" />
              <span>Garments Tags Rate List</span>
              <span className="text-amber-300 font-normal text-lg sm:text-xl">
                (रेट लिस्ट - जीएसटी सहित)
              </span>
            </h1>

            <p className="text-indigo-100/90 text-sm max-w-2xl leading-relaxed">
              Official wholesale B2B price list for Garments Tags. Direct factory rates for Thread Tags and Gloss Coated Tags — tailored for garment manufacturers, exporters, and bulk buyers.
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
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by tag type, size (e.g. Thread, Gloss, Large)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 rounded-xl bg-white border-slate-200 shadow-xs focus-visible:ring-[#1a237e]"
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
            <span>Showing {filteredItems.length} of {GARMENTS_TAGS_RATE_DATA.length} rates</span>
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
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  isActive
                    ? "bg-[#1a237e] text-white border-[#1a237e] shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* RATE TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-4 sm:px-6">Category & Product</th>
                <th className="py-3.5 px-4 sm:px-6">Size</th>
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
                filteredItems.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={`group hover:bg-indigo-50/40 transition-colors ${
                      idx % 2 === 1 ? "bg-slate-50/30" : "bg-white"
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

                    {/* SIZE / TYPE */}
                    <td className="py-3.5 px-4 sm:px-6 align-middle">
                      <div className="font-medium text-slate-800">
                        {item.size || item.title.split("—")[1]?.trim() || "—"}
                      </div>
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
                        <span className="text-[10px] font-semibold text-emerald-800 uppercase tracking-wider bg-emerald-100 px-1.5 rounded-xs">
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
                          className="bg-[#1a237e] hover:bg-[#283593] text-white font-semibold text-xs h-8 px-3 rounded-lg shadow-xs transition-all flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>Order Now</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 font-semibold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              100% Guaranteed Premium Quality Tags
            </span>
            <span className="hidden md:inline text-slate-300">•</span>
            <span>Standard Turnaround: 3-5 Business Days</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500">Starting from only</span>
            <span className="text-emerald-700 font-extrabold text-sm font-mono">
              ₹1269.68 (With GST)
            </span>
            <span className="text-slate-400">· Matt+UV from ₹2583.02</span>
          </div>
        </div>
      </div>

      {/* TERMS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Info className="w-4 h-4 text-[#1a237e]" />
            GST & Billing Policy
          </div>
          <p className="text-slate-600 leading-relaxed">
            Every rate published already includes 18% GST. Official Tax Invoices with your GSTIN will be provided upon checkout for input tax credit claims.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <FileText className="w-4 h-4 text-blue-600" />
            Artwork Guidelines
          </div>
          <p className="text-slate-600 leading-relaxed">
            Submit print-ready PDF or high-res image files. Minimum 300 DPI resolution. Bleed of 3mm required on all sides. CMYK color mode recommended.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Layers className="w-4 h-4 text-purple-600" />
            Quantity & Delivery
          </div>
          <p className="text-slate-600 leading-relaxed">
            Minimum order 2000 tags per batch. Available in batches of 2000, 4000, 6000, 8000, 10000. Free Pan India delivery on all orders.
          </p>
        </div>
      </div>
    </div>
  );
}

export function GarmentsTagRateListModal({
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
          <DialogTitle>Garments Tags B2B Rate List</DialogTitle>
          <DialogDescription>
            Complete wholesale rates with 18% GST included.
          </DialogDescription>
        </DialogHeader>
        <GarmentsTagRateList />
      </DialogContent>
    </Dialog>
  );
}

export function GarmentsTagRateListModalTrigger({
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
        <span>View Garments Tags Rate List (18% GST Included)</span>
      </Button>

      <GarmentsTagRateListModal isOpen={open} onOpenChange={setOpen} />
    </>
  );
}

export default GarmentsTagRateList;
