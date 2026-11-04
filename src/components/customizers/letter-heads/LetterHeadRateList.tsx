import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Search,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  FileText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// All rates from letter-rate.txt
// baseRate = rateWithGst / 1.18  |  gstAmount = rateWithGst - baseRate
// Rates include 18% GST (जीएसटी सहित)
// ─────────────────────────────────────────────────────────────────────────────

export interface LetterHeadRateItem {
  id: string;
  category: string;
  categorySlug: string;
  categoryBadge: string;
  themeColor: string;
  title: string;
  paperQuality: string;
  size: string;
  printing: string;
  binding: string;
  quantity: string;
  quantityNote: string;
  rateWithGst: number;
  baseRate: number;
  gstAmount: number;
  productSlug: string;
  isPopular?: boolean;
}

export const LETTER_HEAD_RATE_DATA: LetterHeadRateItem[] = [
  // ──────────────────────────────────────────────
  // 1. 70 GSM MAPLITHO PAPER (A4 & Letter Size)
  // ──────────────────────────────────────────────
  {
    id: "lh-70-a4-not-required",
    category: "70 GSM Maplitho",
    categorySlug: "70gsm-maplitho",
    categoryBadge: "70 GSM",
    themeColor: "#2563eb",
    title: "Letter Head — 70 GSM Maplitho Paper",
    paperQuality: "70 GSM Maplitho Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Not Required (Loose / 10 x 100)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2016.62,
    baseRate: 1709.00,
    gstAmount: 307.62,
    productSlug: "letterheads-70gsm-maplitho",
    isPopular: true,
  },
  {
    id: "lh-70-a4-pad",
    category: "70 GSM Maplitho",
    categorySlug: "70gsm-maplitho",
    categoryBadge: "70 GSM",
    themeColor: "#2563eb",
    title: "Letter Head — 70 GSM Maplitho Paper (Pad)",
    paperQuality: "70 GSM Maplitho Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pad (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2252.62,
    baseRate: 1909.00,
    gstAmount: 343.62,
    productSlug: "letterheads-70gsm-maplitho",
  },
  {
    id: "lh-70-a4-pocket",
    category: "70 GSM Maplitho",
    categorySlug: "70gsm-maplitho",
    categoryBadge: "70 GSM",
    themeColor: "#2563eb",
    title: "Letter Head — 70 GSM Maplitho Paper (Pocket)",
    paperQuality: "70 GSM Maplitho Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2252.62,
    baseRate: 1909.00,
    gstAmount: 343.62,
    productSlug: "letterheads-70gsm-maplitho",
  },
  {
    id: "lh-70-letter-not-required",
    category: "70 GSM Maplitho",
    categorySlug: "70gsm-maplitho",
    categoryBadge: "70 GSM",
    themeColor: "#2563eb",
    title: "Letter Head — 70 GSM Maplitho Paper (Letter Size)",
    paperQuality: "70 GSM Maplitho Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Not Required (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2016.62,
    baseRate: 1709.00,
    gstAmount: 307.62,
    productSlug: "letterheads-70gsm-maplitho",
  },
  {
    id: "lh-70-letter-pad",
    category: "70 GSM Maplitho",
    categorySlug: "70gsm-maplitho",
    categoryBadge: "70 GSM",
    themeColor: "#2563eb",
    title: "Letter Head — 70 GSM Maplitho Paper (Letter Size Pad)",
    paperQuality: "70 GSM Maplitho Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Pad (10 x 100 Letter Heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2252.62,
    baseRate: 1909.00,
    gstAmount: 343.62,
    productSlug: "letterheads-70gsm-maplitho",
  },
  {
    id: "lh-70-letter-pocket",
    category: "70 GSM Maplitho",
    categorySlug: "70gsm-maplitho",
    categoryBadge: "70 GSM",
    themeColor: "#2563eb",
    title: "Letter Head — 70 GSM Maplitho Paper (Letter Size Pocket)",
    paperQuality: "70 GSM Maplitho Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 Letter Heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2252.62,
    baseRate: 1909.00,
    gstAmount: 343.62,
    productSlug: "letterheads-70gsm-maplitho",
  },

  // ──────────────────────────────────────────────
  // 2. 90 GSM SUNSHINE PAPER (A4 & Letter Size)
  // ──────────────────────────────────────────────
  {
    id: "lh-90-a4-not-required",
    category: "90 GSM Sunshine",
    categorySlug: "90gsm-sunshine",
    categoryBadge: "90 GSM",
    themeColor: "#0284c7",
    title: "Letter Head — 90 GSM Sunshine Paper",
    paperQuality: "90 GSM Sunshine Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Not Required (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2642.02,
    baseRate: 2239.00,
    gstAmount: 403.02,
    productSlug: "letterheads-90gsm-sunshine",
    isPopular: true,
  },
  {
    id: "lh-90-a4-pad",
    category: "90 GSM Sunshine",
    categorySlug: "90gsm-sunshine",
    categoryBadge: "90 GSM",
    themeColor: "#0284c7",
    title: "Letter Head — 90 GSM Sunshine Paper (Pad)",
    paperQuality: "90 GSM Sunshine Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pad (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2878.02,
    baseRate: 2439.00,
    gstAmount: 439.02,
    productSlug: "letterheads-90gsm-sunshine",
  },
  {
    id: "lh-90-a4-pocket",
    category: "90 GSM Sunshine",
    categorySlug: "90gsm-sunshine",
    categoryBadge: "90 GSM",
    themeColor: "#0284c7",
    title: "Letter Head — 90 GSM Sunshine Paper (Pocket)",
    paperQuality: "90 GSM Sunshine Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2878.02,
    baseRate: 2439.00,
    gstAmount: 439.02,
    productSlug: "letterheads-90gsm-sunshine",
  },
  {
    id: "lh-90-letter-not-required",
    category: "90 GSM Sunshine",
    categorySlug: "90gsm-sunshine",
    categoryBadge: "90 GSM",
    themeColor: "#0284c7",
    title: "Letter Head — 90 GSM Sunshine Paper (Letter Size)",
    paperQuality: "90 GSM Sunshine Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Not Required (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2642.02,
    baseRate: 2239.00,
    gstAmount: 403.02,
    productSlug: "letterheads-90gsm-sunshine",
  },
  {
    id: "lh-90-letter-pad",
    category: "90 GSM Sunshine",
    categorySlug: "90gsm-sunshine",
    categoryBadge: "90 GSM",
    themeColor: "#0284c7",
    title: "Letter Head — 90 GSM Sunshine Paper (Letter Size Pad)",
    paperQuality: "90 GSM Sunshine Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Pad (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2878.02,
    baseRate: 2439.00,
    gstAmount: 439.02,
    productSlug: "letterheads-90gsm-sunshine",
  },
  {
    id: "lh-90-letter-pocket",
    category: "90 GSM Sunshine",
    categorySlug: "90gsm-sunshine",
    categoryBadge: "90 GSM",
    themeColor: "#0284c7",
    title: "Letter Head — 90 GSM Sunshine Paper (Letter Size Pocket)",
    paperQuality: "90 GSM Sunshine Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2878.02,
    baseRate: 2439.00,
    gstAmount: 439.02,
    productSlug: "letterheads-90gsm-sunshine",
  },

  // ──────────────────────────────────────────────
  // 3. 100 GSM BOND PAPER (A4 Size)
  // ──────────────────────────────────────────────
  {
    id: "lh-100-bond-not-required",
    category: "100 GSM Bond",
    categorySlug: "100gsm-bond",
    categoryBadge: "100 GSM Bond",
    themeColor: "#4f46e5",
    title: "Letter Head — 100 GSM Bond Paper (Executive)",
    paperQuality: "100 GSM Bond Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Not Required (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2948.82,
    baseRate: 2499.00,
    gstAmount: 449.82,
    productSlug: "letterheads-100gsm-bond",
    isPopular: true,
  },
  {
    id: "lh-100-bond-pad",
    category: "100 GSM Bond",
    categorySlug: "100gsm-bond",
    categoryBadge: "100 GSM Bond",
    themeColor: "#4f46e5",
    title: "Letter Head — 100 GSM Bond Paper (Pad)",
    paperQuality: "100 GSM Bond Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pad (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 3184.82,
    baseRate: 2699.00,
    gstAmount: 485.82,
    productSlug: "letterheads-100gsm-bond",
  },
  {
    id: "lh-100-bond-pocket",
    category: "100 GSM Bond",
    categorySlug: "100gsm-bond",
    categoryBadge: "100 GSM Bond",
    themeColor: "#4f46e5",
    title: "Letter Head — 100 GSM Bond Paper (Pocket)",
    paperQuality: "100 GSM Bond Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 letter heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 3184.82,
    baseRate: 2699.00,
    gstAmount: 485.82,
    productSlug: "letterheads-100gsm-bond",
  },

  // ──────────────────────────────────────────────
  // 4. 100 GSM DEO PAPER (A4 & Letter Size - Min. 500 Qty)
  // ──────────────────────────────────────────────
  {
    id: "lh-100-deo-a4-not-required",
    category: "100 GSM Deo",
    categorySlug: "100gsm-deo",
    categoryBadge: "100 GSM Deo",
    themeColor: "#059669",
    title: "Letter Head — 100 GSM Deo Paper (A4 Size)",
    paperQuality: "100 GSM Deo Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Not Required (10 x 100 letter heads)",
    quantity: "500 to 16000",
    quantityNote: "Min Qty: 500 (Rate for 500 Qty)",
    rateWithGst: 1414.82,
    baseRate: 1199.00,
    gstAmount: 215.82,
    productSlug: "letterheads-100gsm-deo",
    isPopular: true,
  },
  {
    id: "lh-100-deo-a4-pad",
    category: "100 GSM Deo",
    categorySlug: "100gsm-deo",
    categoryBadge: "100 GSM Deo",
    themeColor: "#059669",
    title: "Letter Head — 100 GSM Deo Paper (A4 Size Pad)",
    paperQuality: "100 GSM Deo Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pad (10 x 100 letter heads)",
    quantity: "500 to 16000",
    quantityNote: "Min Qty: 500 (Rate for 500 Qty)",
    rateWithGst: 1532.82,
    baseRate: 1299.00,
    gstAmount: 233.82,
    productSlug: "letterheads-100gsm-deo",
  },
  {
    id: "lh-100-deo-a4-pocket",
    category: "100 GSM Deo",
    categorySlug: "100gsm-deo",
    categoryBadge: "100 GSM Deo",
    themeColor: "#059669",
    title: "Letter Head — 100 GSM Deo Paper (A4 Size Pocket)",
    paperQuality: "100 GSM Deo Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 letter heads)",
    quantity: "500 to 16000",
    quantityNote: "Min Qty: 500 (Rate for 500 Qty)",
    rateWithGst: 1532.82,
    baseRate: 1299.00,
    gstAmount: 233.82,
    productSlug: "letterheads-100gsm-deo",
  },
  {
    id: "lh-100-deo-letter-not-required",
    category: "100 GSM Deo",
    categorySlug: "100gsm-deo",
    categoryBadge: "100 GSM Deo",
    themeColor: "#059669",
    title: "Letter Head — 100 GSM Deo Paper (Letter Size)",
    paperQuality: "100 GSM Deo Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Not Required (10 x 100 letter heads)",
    quantity: "500 to 16000",
    quantityNote: "Min Qty: 500 (Rate for 500 Qty)",
    rateWithGst: 1414.82,
    baseRate: 1199.00,
    gstAmount: 215.82,
    productSlug: "letterheads-100gsm-deo",
  },
  {
    id: "lh-100-deo-letter-both-pad",
    category: "100 GSM Deo",
    categorySlug: "100gsm-deo",
    categoryBadge: "100 GSM Deo",
    themeColor: "#059669",
    title: "Letter Head — 100 GSM Deo Paper (Letter Size Both Side Pad)",
    paperQuality: "100 GSM Deo Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Both Side",
    binding: "Pad (10 x 100 letter heads)",
    quantity: "500 to 16000",
    quantityNote: "Min Qty: 500 (Rate for 500 Qty)",
    rateWithGst: 1957.62,
    baseRate: 1659.00,
    gstAmount: 298.62,
    productSlug: "letterheads-100gsm-deo",
  },
  {
    id: "lh-100-deo-letter-pocket",
    category: "100 GSM Deo",
    categorySlug: "100gsm-deo",
    categoryBadge: "100 GSM Deo",
    themeColor: "#059669",
    title: "Letter Head — 100 GSM Deo Paper (Letter Size Pocket)",
    paperQuality: "100 GSM Deo Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 letter heads)",
    quantity: "500 to 16000",
    quantityNote: "Min Qty: 500 (Rate for 500 Qty)",
    rateWithGst: 1957.62,
    baseRate: 1659.00,
    gstAmount: 298.62,
    productSlug: "letterheads-100gsm-deo",
  },

  // ──────────────────────────────────────────────
  // 5. 115 GSM SUNSHINE PAPER (A4 & Letter Size)
  // ──────────────────────────────────────────────
  {
    id: "lh-115-a4-not-required",
    category: "115 GSM Sunshine",
    categorySlug: "115gsm-sunshine",
    categoryBadge: "115 GSM",
    themeColor: "#7c3aed",
    title: "Letter Head — 115 GSM Sunshine Paper",
    paperQuality: "115 GSM Sunshine Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Not Required (10 x 100 Letter Heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2807.22,
    baseRate: 2379.00,
    gstAmount: 428.22,
    productSlug: "letterheads-115gsm-sunshine",
    isPopular: true,
  },
  {
    id: "lh-115-a4-pad",
    category: "115 GSM Sunshine",
    categorySlug: "115gsm-sunshine",
    categoryBadge: "115 GSM",
    themeColor: "#7c3aed",
    title: "Letter Head — 115 GSM Sunshine Paper (Pad)",
    paperQuality: "115 GSM Sunshine Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pad (10 x 100 Letter Heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 3043.22,
    baseRate: 2579.00,
    gstAmount: 464.22,
    productSlug: "letterheads-115gsm-sunshine",
  },
  {
    id: "lh-115-a4-pocket",
    category: "115 GSM Sunshine",
    categorySlug: "115gsm-sunshine",
    categoryBadge: "115 GSM",
    themeColor: "#7c3aed",
    title: "Letter Head — 115 GSM Sunshine Paper (Pocket)",
    paperQuality: "115 GSM Sunshine Paper",
    size: "A4 Size (8.26\" x 11.69\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 Letter Heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 3043.22,
    baseRate: 2579.00,
    gstAmount: 464.22,
    productSlug: "letterheads-115gsm-sunshine",
  },
  {
    id: "lh-115-letter-not-required",
    category: "115 GSM Sunshine",
    categorySlug: "115gsm-sunshine",
    categoryBadge: "115 GSM",
    themeColor: "#7c3aed",
    title: "Letter Head — 115 GSM Sunshine Paper (Letter Size)",
    paperQuality: "115 GSM Sunshine Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Not Required (10 x 100 Letter Heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 2807.22,
    baseRate: 2379.00,
    gstAmount: 428.22,
    productSlug: "letterheads-115gsm-sunshine",
  },
  {
    id: "lh-115-letter-pad",
    category: "115 GSM Sunshine",
    categorySlug: "115gsm-sunshine",
    categoryBadge: "115 GSM",
    themeColor: "#7c3aed",
    title: "Letter Head — 115 GSM Sunshine Paper (Letter Size Pad)",
    paperQuality: "115 GSM Sunshine Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Pad (10 x 100 Letter Heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 3043.22,
    baseRate: 2579.00,
    gstAmount: 464.22,
    productSlug: "letterheads-115gsm-sunshine",
  },
  {
    id: "lh-115-letter-pocket",
    category: "115 GSM Sunshine",
    categorySlug: "115gsm-sunshine",
    categoryBadge: "115 GSM",
    themeColor: "#7c3aed",
    title: "Letter Head — 115 GSM Sunshine Paper (Letter Size Pocket)",
    paperQuality: "115 GSM Sunshine Paper",
    size: "Letter Size (8.5\" x 11.0\")",
    printing: "Single Side",
    binding: "Pocket (10 x 100 Letter Heads)",
    quantity: "1000 to 16000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 3043.22,
    baseRate: 2579.00,
    gstAmount: 464.22,
    productSlug: "letterheads-115gsm-sunshine",
  },
];

const CATEGORIES = [
  { label: "All Letter Heads", slug: "all" },
  { label: "70 GSM Maplitho", slug: "70gsm-maplitho" },
  { label: "90 GSM Sunshine", slug: "90gsm-sunshine" },
  { label: "100 GSM Bond", slug: "100gsm-bond" },
  { label: "100 GSM Deo (Min 500)", slug: "100gsm-deo" },
  { label: "115 GSM Sunshine", slug: "115gsm-sunshine" },
];

export interface LetterHeadRateListProps {
  onSelectProduct?: (productSlug: string) => void;
  compact?: boolean;
}

export function LetterHeadRateList({ onSelectProduct, compact = false }: LetterHeadRateListProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showGstDetails, setShowGstDetails] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter items
  const filteredItems = useMemo(() => {
    return LETTER_HEAD_RATE_DATA.filter((item) => {
      const matchesCategory = selectedCategory === "all" || item.categorySlug === selectedCategory;
      const q = search.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(q) ||
        item.paperQuality.toLowerCase().includes(q) ||
        item.size.toLowerCase().includes(q) ||
        item.printing.toLowerCase().includes(q) ||
        item.binding.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, search]);

  const handleCopyRate = (item: LetterHeadRateItem) => {
    const text = `*${item.title}*\n` +
      `• Paper: ${item.paperQuality}\n` +
      `• Size: ${item.size}\n` +
      `• Printing: ${item.printing}\n` +
      `• Binding: ${item.binding}\n` +
      `• Qty: ${item.quantityNote}\n` +
      `• Base Rate: ₹${item.baseRate.toFixed(2)}\n` +
      `• GST (18%): ₹${item.gstAmount.toFixed(2)}\n` +
      `• Total Amount Payable (GST Incl.): ₹${item.rateWithGst.toFixed(2)}/-\n` +
      `• Delivery: Free Delivery`;

    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    toast.success("Rate details copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleCopyAllRates = () => {
    let fullMessage = `*OFFICIAL LETTER HEADS WHOLESALE RATE LIST*\n` +
      `All rates include 18% GST (जीएसटी सहित) | Free Delivery across India\n` +
      `────────────────────────────────\n\n`;

    filteredItems.forEach((item, index) => {
      fullMessage += `${index + 1}. *${item.title}*\n` +
        `   • Size: ${item.size}\n` +
        `   • Printing: ${item.printing}\n` +
        `   • Binding: ${item.binding}\n` +
        `   • Batch: ${item.quantityNote}\n` +
        `   • Rate: ₹${item.rateWithGst.toFixed(2)} (Base ₹${item.baseRate.toFixed(2)} + 18% GST ₹${item.gstAmount.toFixed(2)})\n\n`;
    });

    navigator.clipboard.writeText(fullMessage);
    toast.success("All visible rates copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Info */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-lg border border-blue-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-amber-400 text-slate-950 font-bold px-2 py-0.5 text-xs uppercase tracking-wider">
                B2B Transparent Rates
              </Badge>
              <Badge className="bg-emerald-500/90 text-white font-bold px-2 py-0.5 text-xs">
                18% GST Included (जीएसटी सहित)
              </Badge>
              <Badge className="bg-blue-600/90 text-white font-medium px-2 py-0.5 text-xs">
                Free Delivery Included
              </Badge>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Official Letter Heads Wholesale Price List
            </h2>
            <p className="text-xs sm:text-sm text-blue-200/90 max-w-2xl leading-relaxed">
              Wholesale pricing for 70 GSM Maplitho, 90 GSM Sunshine, 100 GSM Bond, 100 GSM Deo (Min. 500), and 115 GSM Sunshine Paper in A4 & Letter sizes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              onClick={handleCopyAllRates}
              variant="outline"
              size="sm"
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs font-bold gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Full Rate List
            </Button>
          </div>
        </div>
      </div>

      {/* Category Pills & Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.slug
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* GST Toggle & Search */}
        <div className="flex items-center gap-3 shrink-0">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600 select-none bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <Switch
              checked={showGstDetails}
              onCheckedChange={setShowGstDetails}
              className="scale-75"
            />
            <span>Show GST Breakdown</span>
          </label>

          <div className="relative w-48 sm:w-60">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search letter heads..."
              className="pl-8 text-xs h-8 bg-slate-50 border-slate-200 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] sm:text-xs tracking-wider">
              <tr>
                <th className="py-3 px-4">Product & Specification</th>
                <th className="py-3 px-3 text-center">Paper / Size</th>
                <th className="py-3 px-3 text-center">Printing</th>
                <th className="py-3 px-3 text-center">Binding</th>
                <th className="py-3 px-3 text-center">Batch Qty</th>
                {showGstDetails && (
                  <>
                    <th className="py-3 px-3 text-right">Applicable Cost (Pre-tax)</th>
                    <th className="py-3 px-3 text-right">GST (18%)</th>
                  </>
                )}
                <th className="py-3 px-4 text-right">
                  <span className="text-blue-700 font-black">Amount Payable</span>
                  <span className="block text-[9px] text-slate-500 font-normal normal-case">
                    (Incl. 18% GST)
                  </span>
                </th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={showGstDetails ? 8 : 6}
                    className="text-center py-12 text-slate-400 text-sm"
                  >
                    No letter head products found matching your search.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {/* Title & Badge */}
                    <td className="py-3.5 px-4 max-w-[260px]">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.themeColor }}
                        />
                        <span className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {item.title}
                        </span>
                        {item.isPopular && (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-1.5 py-0.5 rounded">
                            Popular
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-0.5 pl-4">
                        {item.paperQuality}
                      </span>
                    </td>

                    {/* Paper / Size */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-block bg-slate-100 text-slate-700 font-medium text-xs px-2 py-0.5 rounded">
                        {item.size}
                      </span>
                    </td>

                    {/* Printing */}
                    <td className="py-3.5 px-3 text-center">
                      <span className={`inline-block font-semibold text-xs px-2 py-0.5 rounded ${
                        item.printing.includes("Both")
                          ? "bg-purple-50 text-purple-700 border border-purple-200"
                          : "bg-blue-50 text-blue-700"
                      }`}>
                        {item.printing}
                      </span>
                    </td>

                    {/* Binding */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-block bg-slate-50 text-slate-700 font-medium text-xs px-2 py-0.5 rounded border border-slate-200">
                        {item.binding}
                      </span>
                    </td>

                    {/* Qty */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="text-xs font-semibold text-slate-700 block">
                        {item.categorySlug === "100gsm-deo" ? "500 Pcs" : "1,000 Pcs"}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        Up to 16,000
                      </span>
                    </td>

                    {/* Pre-tax Base Rate */}
                    {showGstDetails && (
                      <>
                        <td className="py-3.5 px-3 text-right font-medium text-slate-700">
                          ₹{item.baseRate.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-3.5 px-3 text-right font-medium text-slate-500">
                          ₹{item.gstAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </>
                    )}

                    {/* Rate With GST */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="font-black text-sm sm:text-base text-blue-900">
                        ₹{item.rateWithGst.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold block">
                        Free Delivery
                      </span>
                    </td>

                    {/* Action Button */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Button
                          onClick={() => handleCopyRate(item)}
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-slate-500 hover:text-slate-900 text-xs"
                          title="Copy rate details"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </Button>

                        <Link
                          to="/product/$slug"
                          params={{ slug: item.productSlug }}
                          className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-2.5 py-1.5 rounded-lg shadow-xs transition-colors"
                        >
                          <span>Order</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Note */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              All rates include 18% GST (जीएसटी सहित) and Free Delivery. Dispatch in 48-72 hours.
            </span>
          </div>
          <div className="text-[11px] text-slate-400">
            Quantity increments available up to 16,000 pieces.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Modal wrapper for global dialog trigger
// ─────────────────────────────────────────────────────────────────────────────

export function LetterHeadRateListModal({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="sr-only">
          <DialogTitle>Official Letter Heads Rate List</DialogTitle>
          <DialogDescription>
            B2B wholesale pricing tables for letter heads including 70 GSM Maplitho, 90 GSM Sunshine, 100 GSM Bond, 100 GSM Deo, and 115 GSM Sunshine Paper.
          </DialogDescription>
        </DialogHeader>
        <LetterHeadRateList />
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Trigger Button component
// ─────────────────────────────────────────────────────────────────────────────

export function LetterHeadRateListModalTrigger({
  className = "",
  label = "Official Letter Heads Rate List",
}: {
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 font-bold cursor-pointer transition-all ${className}`}
      >
        <FileText className="w-4 h-4" />
        <span>{label}</span>
      </Button>
      <LetterHeadRateListModal isOpen={open} onOpenChange={setOpen} />
    </>
  );
}

export default LetterHeadRateList;
