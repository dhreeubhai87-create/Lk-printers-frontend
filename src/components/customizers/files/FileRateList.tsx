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
  FolderOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// All rates from file-rate.txt
// baseRate = rateWithGst / 1.18  |  gstAmount = rateWithGst - baseRate
// Quantity: 1000 to 20000 (Min. Order 1000)
// ─────────────────────────────────────────────────────────────────────────────

export interface FileRateItem {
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

export const FILE_RATE_DATA: FileRateItem[] = [
  // ──────────────────────────────────────────────
  // PVC FILES — SMALL SIZE (9"x12")
  // ──────────────────────────────────────────────
  {
    id: "pvc-gloss-small-outer",
    category: "PVC Files (Small)",
    categorySlug: "pvc-small",
    categoryBadge: "PVC Small",
    themeColor: "#1d4ed8",
    title: "PVC File (Gloss Coated) — Small Size",
    specification: "Multicolor at Outer Side Only | 300 Micron PP Sheet | Single Crease",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 29264.00,
    baseRate: 24800.00,
    gstAmount: 4464.00,
    productSlug: "files-pvc-small",
    isPopular: true,
  },
  {
    id: "pvc-gloss-small-both",
    category: "PVC Files (Small)",
    categorySlug: "pvc-small",
    categoryBadge: "PVC Small",
    themeColor: "#1d4ed8",
    title: "PVC File (Gloss Coated) — Small Size (Both Side)",
    specification: "Multicolor at Outer + Inner Side | 300 Micron PP Sheet | Single Crease",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 34692.00,
    baseRate: 29400.00,
    gstAmount: 5292.00,
    productSlug: "files-pvc-small",
  },
  {
    id: "pvc-matt-small-outer",
    category: "PVC Files (Small)",
    categorySlug: "pvc-small",
    categoryBadge: "PVC Small",
    themeColor: "#475569",
    title: "PVC File (Matt Finish) — Small Size",
    specification: "Multicolor at Outer Side Only | Matt Finish (No Lamination) | 300 Micron PP Sheet",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 28556.00,
    baseRate: 24200.00,
    gstAmount: 4356.00,
    productSlug: "files-pvc-small",
  },
  {
    id: "pvc-matt-small-both",
    category: "PVC Files (Small)",
    categorySlug: "pvc-small",
    categoryBadge: "PVC Small",
    themeColor: "#475569",
    title: "PVC File (Matt Finish) — Small Size (Both Side)",
    specification: "Multicolor at Outer + Inner Side | Matt Finish (No Lamination) | 300 Micron PP Sheet",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 32804.00,
    baseRate: 27800.00,
    gstAmount: 5004.00,
    productSlug: "files-pvc-small",
  },

  // ──────────────────────────────────────────────
  // PVC FILES — BIG SIZE (9.5"x12.5")
  // ──────────────────────────────────────────────
  {
    id: "pvc-gloss-big-pocket-single",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#1d4ed8",
    title: "PVC File (Gloss Coated) — Big Size (With Pocket)",
    specification: "Multicolor Outer Side | Pocket: Left Side / Right Side | 300 Micron PP Sheet | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 34928.00,
    baseRate: 29600.00,
    gstAmount: 5328.00,
    productSlug: "files-pvc-big",
    isPopular: true,
  },
  {
    id: "pvc-gloss-big-pocket-both",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#1d4ed8",
    title: "PVC File (Gloss Coated) — Big Size (Both Side Pocket)",
    specification: "Multicolor Outer Side | Pocket: Both Side | 300 Micron PP Sheet | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 39648.00,
    baseRate: 33600.00,
    gstAmount: 6048.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-gloss-big-pocket-none",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#1d4ed8",
    title: "PVC File (Gloss Coated) — Big Size (No Pocket)",
    specification: "Multicolor Outer Side | Pocket: Not Required | 300 Micron PP Sheet | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 30208.00,
    baseRate: 25600.00,
    gstAmount: 4608.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-gloss-big-both-pocket-single",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#1d4ed8",
    title: "PVC File (Gloss Coated) — Big Size (Outer + Inner, With Pocket)",
    specification: "Multicolor at Outer + Inner Side Only | Pocket: Left Side / Right Side | 300 Micron PP Sheet | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 41300.00,
    baseRate: 35000.00,
    gstAmount: 6300.00,
    productSlug: "files-pvc-big",
    isPopular: true,
  },
  {
    id: "pvc-gloss-big-both-pocket-both",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#1d4ed8",
    title: "PVC File (Gloss Coated) — Big Size (Outer + Inner, Both Side Pocket)",
    specification: "Multicolor at Outer + Inner Side Only | Pocket: Both Side | 300 Micron PP Sheet | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 46020.00,
    baseRate: 39000.00,
    gstAmount: 7020.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-gloss-big-both-pocket-none",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#1d4ed8",
    title: "PVC File (Gloss Coated) — Big Size (Outer + Inner, No Pocket)",
    specification: "Multicolor at Outer + Inner Side Only | Pocket: Not Required | 300 Micron PP Sheet | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 36580.00,
    baseRate: 31000.00,
    gstAmount: 5580.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-matt-big-pocket-single",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#475569",
    title: "PVC File (Matt Finish) — Big Size (With Pocket)",
    specification: "Multicolor Outer Side | Pocket: Left Side / Right Side | Matt Finish (No Lamination) | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 34574.00,
    baseRate: 29300.00,
    gstAmount: 5274.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-matt-big-pocket-both",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#475569",
    title: "PVC File (Matt Finish) — Big Size (Both Side Pocket)",
    specification: "Multicolor Outer Side | Pocket: Both Side | Matt Finish (No Lamination) | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 39294.00,
    baseRate: 33300.00,
    gstAmount: 5994.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-matt-big-pocket-none",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#475569",
    title: "PVC File (Matt Finish) — Big Size (No Pocket)",
    specification: "Multicolor Outer Side | Pocket: Not Required | Matt Finish (No Lamination) | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 29854.00,
    baseRate: 25300.00,
    gstAmount: 4554.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-matt-big-both-pocket-single",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#475569",
    title: "PVC File (Matt Finish) — Big Size (Outer + Inner, With Pocket)",
    specification: "Multicolor at Outer + Inner Side Only | Pocket: Left Side / Right Side | Matt Finish | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 38468.00,
    baseRate: 32600.00,
    gstAmount: 5868.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-matt-big-both-pocket-both",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#475569",
    title: "PVC File (Matt Finish) — Big Size (Outer + Inner, Both Side Pocket)",
    specification: "Multicolor at Outer + Inner Side Only | Pocket: Both Side | Matt Finish | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 43188.00,
    baseRate: 36600.00,
    gstAmount: 6588.00,
    productSlug: "files-pvc-big",
  },
  {
    id: "pvc-matt-big-both-pocket-none",
    category: "PVC Files (Big)",
    categorySlug: "pvc-big",
    categoryBadge: "PVC Big",
    themeColor: "#475569",
    title: "PVC File (Matt Finish) — Big Size (Outer + Inner, No Pocket)",
    specification: "Multicolor at Outer + Inner Side Only | Pocket: Not Required | Matt Finish | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 33748.00,
    baseRate: 28600.00,
    gstAmount: 5148.00,
    productSlug: "files-pvc-big",
  },

  // ──────────────────────────────────────────────
  // SBS FILES — SMALL SIZE (9"x12")
  // ──────────────────────────────────────────────
  {
    id: "sbs-gloss-small-outer",
    category: "SBS Files (Small)",
    categorySlug: "sbs-small",
    categoryBadge: "SBS Small",
    themeColor: "#059669",
    title: "SBS File (Gloss Lamination) — Small Size",
    specification: "Multicolor Outer Side Only | 260 GSM SBS Paper | Gloss Lamination | Single Crease",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 18172.00,
    baseRate: 15400.00,
    gstAmount: 2772.00,
    productSlug: "files-sbs-small",
    isPopular: true,
  },
  {
    id: "sbs-gloss-small-both",
    category: "SBS Files (Small)",
    categorySlug: "sbs-small",
    categoryBadge: "SBS Small",
    themeColor: "#059669",
    title: "SBS File (Gloss Lamination) — Small Size (Inner Black)",
    specification: "Multicolor Outer + Black Inner Side | 260 GSM SBS Paper | Gloss Lamination",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 18762.00,
    baseRate: 15900.00,
    gstAmount: 2862.00,
    productSlug: "files-sbs-small",
  },
  {
    id: "sbs-matt-small-outer-spotuv",
    category: "SBS Files (Small)",
    categorySlug: "sbs-small",
    categoryBadge: "SBS Small",
    themeColor: "#0d9488",
    title: "SBS File (Matt Lamination + Spot UV) — Small Size",
    specification: "Multicolor Outer Side Only | Spot UV: Outer Side Only | 260 GSM SBS Paper",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 25960.00,
    baseRate: 22000.00,
    gstAmount: 3960.00,
    productSlug: "files-sbs-small",
  },
  {
    id: "sbs-matt-small-outer-nospotuv",
    category: "SBS Files (Small)",
    categorySlug: "sbs-small",
    categoryBadge: "SBS Small",
    themeColor: "#0d9488",
    title: "SBS File (Matt Lamination) — Small Size (Standard)",
    specification: "Multicolor Outer Side Only | Spot UV: Not Required | 260 GSM SBS Paper",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 19588.00,
    baseRate: 16600.00,
    gstAmount: 2988.00,
    productSlug: "files-sbs-small",
    isPopular: true,
  },
  {
    id: "sbs-matt-small-both-spotuv",
    category: "SBS Files (Small)",
    categorySlug: "sbs-small",
    categoryBadge: "SBS Small",
    themeColor: "#0d9488",
    title: "SBS File (Matt Lamination + Spot UV) — Small Size (Inner Black)",
    specification: "Multicolor Outer + Black Inner Side | Spot UV: Outer Side Only | 260 GSM SBS Paper",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 26550.00,
    baseRate: 22500.00,
    gstAmount: 4050.00,
    productSlug: "files-sbs-small",
  },
  {
    id: "sbs-matt-small-both-nospotuv",
    category: "SBS Files (Small)",
    categorySlug: "sbs-small",
    categoryBadge: "SBS Small",
    themeColor: "#0d9488",
    title: "SBS File (Matt Lamination) — Small Size (Inner Black)",
    specification: "Multicolor Outer + Black Inner Side | Spot UV: Not Required | 260 GSM SBS Paper",
    size: "9\"x12\" (Small)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 20296.00,
    baseRate: 17200.00,
    gstAmount: 3096.00,
    productSlug: "files-sbs-small",
  },

  // ──────────────────────────────────────────────
  // SBS FILES — BIG SIZE (9.5"x12.5")
  // ──────────────────────────────────────────────
  {
    id: "sbs-gloss-big-pocket-single",
    category: "SBS Files (Big)",
    categorySlug: "sbs-big",
    categoryBadge: "SBS Big",
    themeColor: "#059669",
    title: "SBS File (Gloss Lamination) — Big Size (With Pocket)",
    specification: "Multicolor Outer Side | Pocket: Left Side / Right Side | 320 GSM SBS Paper | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 24544.00,
    baseRate: 20800.00,
    gstAmount: 3744.00,
    productSlug: "files-sbs-big",
    isPopular: true,
  },
  {
    id: "sbs-gloss-big-pocket-none",
    category: "SBS Files (Big)",
    categorySlug: "sbs-big",
    categoryBadge: "SBS Big",
    themeColor: "#059669",
    title: "SBS File (Gloss Lamination) — Big Size (No Pocket)",
    specification: "Multicolor Outer Side | Pocket: Not Required | 320 GSM SBS Paper | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 21004.00,
    baseRate: 17800.00,
    gstAmount: 3204.00,
    productSlug: "files-sbs-big",
  },
  {
    id: "sbs-gloss-big-both-pocket-single",
    category: "SBS Files (Big)",
    categorySlug: "sbs-big",
    categoryBadge: "SBS Big",
    themeColor: "#059669",
    title: "SBS File (Gloss Lamination) — Big Size (Inner Black, With Pocket)",
    specification: "Multicolor Outer + Black Inner Side | Pocket: Left Side / Right Side | 320 GSM SBS Paper | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 25134.00,
    baseRate: 21300.00,
    gstAmount: 3834.00,
    productSlug: "files-sbs-big",
  },
  {
    id: "sbs-gloss-big-both-pocket-none",
    category: "SBS Files (Big)",
    categorySlug: "sbs-big",
    categoryBadge: "SBS Big",
    themeColor: "#059669",
    title: "SBS File (Gloss Lamination) — Big Size (Inner Black, No Pocket)",
    specification: "Multicolor Outer + Black Inner Side | Pocket: Not Required | 320 GSM SBS Paper | Two Crease",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 21594.00,
    baseRate: 18300.00,
    gstAmount: 3294.00,
    productSlug: "files-sbs-big",
  },
  {
    id: "sbs-matt-big-outer-nospot-nopocket",
    category: "SBS Files (Big)",
    categorySlug: "sbs-big",
    categoryBadge: "SBS Big",
    themeColor: "#0d9488",
    title: "SBS File (Matt Lamination) — Big Size (Standard)",
    specification: "Multicolor Outer Side | Spot UV: Not Required | Pocket: Not Required | 320 GSM SBS",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 22538.00,
    baseRate: 19100.00,
    gstAmount: 3438.00,
    productSlug: "files-sbs-big",
  },
  {
    id: "sbs-matt-big-outer-spot-pocket",
    category: "SBS Files (Big)",
    categorySlug: "sbs-big",
    categoryBadge: "SBS Big",
    themeColor: "#0d9488",
    title: "SBS File (Matt Lamination + Spot UV) — Big Size (With Pocket)",
    specification: "Multicolor Outer Side | Spot UV: Outer Side Only | Pocket: Left Side / Right Side",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 33158.00,
    baseRate: 28100.00,
    gstAmount: 5058.00,
    productSlug: "files-sbs-big",
  },
  {
    id: "sbs-matt-big-both-nospot-nopocket",
    category: "SBS Files (Big)",
    categorySlug: "sbs-big",
    categoryBadge: "SBS Big",
    themeColor: "#0d9488",
    title: "SBS File (Matt Lamination) — Big Size (Inner Black)",
    specification: "Multicolor Outer + Black Inner Side | Spot UV: Not Required | Pocket: Not Required",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 23246.00,
    baseRate: 19700.00,
    gstAmount: 3546.00,
    productSlug: "files-sbs-big",
  },
  {
    id: "sbs-matt-big-both-spot-pocket",
    category: "SBS Files (Big)",
    categorySlug: "sbs-big",
    categoryBadge: "SBS Big",
    themeColor: "#0d9488",
    title: "SBS File (Matt Lamination + Spot UV) — Big Size (Inner Black + Pocket)",
    specification: "Multicolor Outer + Black Inner Side | Spot UV: Outer Side Only | Pocket: Left / Right Side",
    size: "9.5\"x12.5\" (Big)",
    quantity: "1000 to 20000",
    quantityNote: "Min Qty: 1000 (Rate for 1000 Qty)",
    rateWithGst: 33630.00,
    baseRate: 28500.00,
    gstAmount: 5130.00,
    productSlug: "files-sbs-big",
  },

  // ──────────────────────────────────────────────
  // PVC CLIPS
  // ──────────────────────────────────────────────
  {
    id: "pvc-clip-type-1",
    category: "PVC Clips",
    categorySlug: "pvc-clips",
    categoryBadge: "PVC Clip",
    themeColor: "#ea580c",
    title: "PVC Clip — Type 1",
    specification: "Standard Quality File Clip | Strong Durability | Dispatch Time: 2 Working Days",
    size: "Standard",
    quantity: "1000, 2000, 4000, 6000, 8000, 10000",
    quantityNote: "Options: 1000, 2000, 4000, 6000, 8000, 10000 (Rate for 1000 Clips)",
    rateWithGst: 2714.00,
    baseRate: 2300.00,
    gstAmount: 414.00,
    productSlug: "files-pvc-clip",
  },
  {
    id: "pvc-clip-type-2",
    category: "PVC Clips",
    categorySlug: "pvc-clips",
    categoryBadge: "PVC Clip",
    themeColor: "#ea580c",
    title: "PVC Clip — Type 2",
    specification: "Heavy Duty File Clip | Enhanced Grip | Dispatch Time: 2 Working Days",
    size: "Standard",
    quantity: "1000, 2000, 4000, 6000, 8000, 10000",
    quantityNote: "Options: 1000, 2000, 4000, 6000, 8000, 10000 (Rate for 1000 Clips)",
    rateWithGst: 3068.00,
    baseRate: 2600.00,
    gstAmount: 468.00,
    productSlug: "files-pvc-clip",
    isPopular: true,
  },
  {
    id: "pvc-clip-type-3",
    category: "PVC Clips",
    categorySlug: "pvc-clips",
    categoryBadge: "PVC Clip",
    themeColor: "#ea580c",
    title: "PVC Clip — Type 3",
    specification: "Premium Strong Grip File Clip | Superior Toughness | Dispatch Time: 2 Working Days",
    size: "Standard",
    quantity: "1000, 2000, 4000, 6000, 8000, 10000",
    quantityNote: "Options: 1000, 2000, 4000, 6000, 8000, 10000 (Rate for 1000 Clips)",
    rateWithGst: 3540.00,
    baseRate: 3000.00,
    gstAmount: 540.00,
    productSlug: "files-pvc-clip",
  },
];

const CATEGORIES = [
  { label: "All Files & Clips", slug: "all" },
  { label: "PVC Small (9x12)", slug: "pvc-small" },
  { label: "PVC Big (9.5x12.5)", slug: "pvc-big" },
  { label: "SBS Small (9x12)", slug: "sbs-small" },
  { label: "SBS Big (9.5x12.5)", slug: "sbs-big" },
  { label: "PVC Clips", slug: "pvc-clips" },
];

export interface FileRateListProps {
  onSelectProduct?: (productSlug: string) => void;
  compact?: boolean;
}

export function FileRateList({ onSelectProduct, compact = false }: FileRateListProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [showGstDetails, setShowGstDetails] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    return FILE_RATE_DATA.filter((item) => {
      const matchesCategory =
        activeCategory === "all" || item.categorySlug === activeCategory;
      const q = search.toLowerCase();
      const matchesSearch =
        !search ||
        item.title.toLowerCase().includes(q) ||
        item.specification.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.size && item.size.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  const handleCopyRate = (item: FileRateItem) => {
    const text = `${item.title}\nSize: ${item.size || "Standard"}\nRate (1000 Qty): ₹${item.rateWithGst.toFixed(2)} (Incl. 18% GST)\nApplicable Cost: ₹${item.baseRate.toFixed(2)} + GST: ₹${item.gstAmount.toFixed(2)}`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    toast.success("Rate Copied to Clipboard!", {
      description: `${item.title}: ₹${item.rateWithGst.toFixed(2)}`,
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 sm:p-7 shadow-lg border border-blue-800/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 translate-x-8 -translate-y-8 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge className="bg-amber-400 text-slate-950 font-bold px-2 py-0.5 text-xs uppercase tracking-wider">
                Official B2B Rates
              </Badge>
              <Badge className="bg-emerald-500/90 text-white font-semibold px-2 py-0.5 text-xs border border-emerald-400/30">
                18% GST Included (जीएसटी सहित)
              </Badge>
              <Badge className="bg-blue-600/80 text-white font-medium px-2 py-0.5 text-xs">
                Per 1000 Qty Batch
              </Badge>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              <FolderOpen className="w-6 h-6 text-amber-400" />
              Doctor Files & PVC Clips Wholesale Rate List
            </h2>
            <p className="text-xs sm:text-sm text-blue-200/90 mt-1 max-w-2xl leading-relaxed">
              Transparent factory-direct wholesale pricing for PVC Files (Gloss & Matt), SBS Paper Files (Gloss & Matt with Spot UV & Pockets), and PVC Clips. All rates are for 1000 quantity batches.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-white/15 shrink-0">
            <Percent className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="text-xs">
              <span className="font-semibold text-white block">GST Transparency</span>
              <span className="text-blue-200 text-[11px]">Toggle Base Rate + 18% GST Breakdown</span>
            </div>
            <Switch
              checked={showGstDetails}
              onCheckedChange={setShowGstDetails}
              className="data-[state=checked]:bg-amber-400"
            />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition-all ${
                activeCategory === cat.slug
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[200px] sm:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search file rates..."
            className="pl-8 text-xs h-8 bg-slate-50 border-slate-200 rounded-lg"
          />
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] sm:text-xs tracking-wider">
              <tr>
                <th className="py-3 px-4">Product & Specification</th>
                <th className="py-3 px-3 text-center">Size</th>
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
                    colSpan={showGstDetails ? 7 : 5}
                    className="text-center py-12 text-slate-400 text-sm"
                  >
                    No file products found matching your search.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-blue-50/40 transition-colors group"
                  >
                    {/* Title & Specs */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-start gap-2.5">
                        <div
                          className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: item.themeColor }}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                              {item.title}
                            </span>
                            {item.isPopular && (
                              <Badge className="bg-amber-100 text-amber-800 border border-amber-300 text-[9px] px-1.5 py-0 h-4 font-bold">
                                Popular
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {item.specification}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Size */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-block bg-slate-100 text-slate-700 font-medium text-xs px-2 py-0.5 rounded">
                        {item.size || "Standard"}
                      </span>
                    </td>

                    {/* Qty */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="text-xs font-semibold text-slate-700 block">
                        1,000 Pcs
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        {item.categorySlug === "pvc-clips" ? "Up to 10,000" : "Up to 20,000"}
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
                      <div className="text-[10px] text-slate-400">
                        ₹{(item.rateWithGst / 1000).toFixed(2)}/pc (Inc. GST)
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyRate(item)}
                          className="h-8 w-8 p-0 text-slate-400 hover:text-slate-800"
                          title="Copy rate text"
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
                          onClick={() => {
                            if (onSelectProduct) onSelectProduct(item.productSlug);
                          }}
                          className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white font-bold text-xs px-2.5 py-1.5 rounded-lg transition-colors border border-blue-200 hover:border-transparent"
                        >
                          Order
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

        {/* Table Footer Summary Note */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>
              All rates mentioned are official B2B wholesale prices. Free delivery on doctor files batches across India.
            </span>
          </div>
          <span className="font-bold text-slate-700 shrink-0">
            Showing {filteredItems.length} of {FILE_RATE_DATA.length} File Options
          </span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// File Rate List Modal & Trigger
// ─────────────────────────────────────────────────────────────────────────────

export function FileRateListModal({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-black text-slate-900 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-blue-600" />
            Official Files & Clips Wholesale Rate List
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            All prices are per 1000 quantity batch. Rates include 18% GST with transparent Applicable Cost breakdown.
          </DialogDescription>
        </DialogHeader>

        <FileRateList />
      </DialogContent>
    </Dialog>
  );
}

export function FileRateListModalTrigger({
  className = "",
  label = "View Files Rate List",
}: {
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-2 font-bold cursor-pointer transition-all ${className}`}
      >
        <FolderOpen className="w-4 h-4" />
        {label}
      </Button>

      <FileRateListModal isOpen={open} onOpenChange={setOpen} />
    </>
  );
}

export default FileRateList;
