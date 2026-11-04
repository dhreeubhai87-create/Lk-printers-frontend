import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

// ─────────────────────────────────────────────────────────────────────────────
// All base_price values are per-card (baseRate ÷ 1000) taken from RateList.tsx
// All color_option / finishing_option prices are the per-card DELTA from base
// shipping_cost = 0  (rates are all-inclusive; free pan-India delivery)
// GST (18%) is computed on-screen from subtotal × 0.18
// ─────────────────────────────────────────────────────────────────────────────

export const visitingCardsProducts: Product[] = [
  // ──────────────────────────────────────────────
  // 400 GSM Matt + Spot UV  (Product Code: 14)
  // RateList (per 1000):
  //   Single Side Printing + Single Side UV : base ₹1258 → 1.258/card
  //   Both Side Printing   + Single Side UV : base ₹1298 → delta 0.040
  //   Both Side Printing   + Both Side UV   : base ₹1498 → delta 0.240
  // ──────────────────────────────────────────────
  {
    "id": "vcard-14",
    "slug": "regular-matt-uv",
    "category_slug": "visiting-cards",
    "name": "MATT LAMINATION\n+\nUV",
    "description": "Premium 400 GSM matt laminated visiting cards with embossed spot UV highlighting.",
    "subcategory": "400 GSM CARDS (QTY. 1000 CARDS)",
    "features": [
      "Product Ref. : VC/11th Edition",
      "Product Class : Premium",
      "Product Core : Smooth Matt with Fine UV",
      "Paper Quality : Imported 400 GSM Art Paper",
      "Product has elegant look with sophisticated feel",
      "Embossed Spot UV adds to the magnificence of the card and provide a glossy finish on the selected areas"
    ],
    "coming_soon": false,
    "theme_color": "#283593",
    "base_price": 1.258,
    "images": [
      "/assets/Visiting-cards/400-GSM-Card.png",
      "/assets/Visiting-cards/400-GSM-Card2.png",
      "/assets/400 (1).png",
      "/assets/400 (2).png",
      "/assets/Visiting-cards/400 GSM.jpg",
      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
    ],
    "sizes": [
      { "id": "standard", "label": "Standard Size (90x54mm)", "multiplier": 1 }
    ],
    "paper_types": [
      { "id": "400gsm", "label": "Imported 400 GSM Art Paper", "price": 0 }
    ],
    "color_options": [
      { "id": "single",      "label": "Single Side Printing + Single Side UV", "price": 0 },
      { "id": "both-single", "label": "Both Side Printing + Single Side UV",   "price": 0.040 },
      { "id": "both-both",   "label": "Both Side Printing + Both Side UV",     "price": 0.240 }
    ],
    "finishing_options": [
      { "id": "spot-uv", "label": "Spot UV", "price": 0 }
    ],
    "quantity_tiers": [{ "qty": 1000, "discount": 0 }],
    "product_details": {
      "code": "14",
      "lamination": "Available with Spot UV.",
      "uv": "Available",
      "production_time": "2 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },

  // ──────────────────────────────────────────────
  // 350 GSM Matt Lamination  (Product Code: 15)
  // RateList (per 1000): base ₹918 → 0.918/card
  // ──────────────────────────────────────────────
  {
    "id": "vcard-15",
    "slug": "regular-matt",
    "category_slug": "visiting-cards",
    "name": "MATT\nLAMINATION",
    "description": "Standard matt laminated visiting cards with a clean, professional finish.",
    "subcategory": "350 GSM CARDS (QTY. 1000 CARDS)",
    "features": [
      "Product Ref. : VC/11th Edition",
      "Product Class : Classic",
      "Product Core : Smooth Matte with Excellent printing",
      "Paper Quality : 350 GSM Art Paper",
      "Product has natural look"
    ],
    "coming_soon": false,
    "theme_color": "#0077c8",
    "base_price": 0.918,
    "images": [
      "/assets/Visiting-cards/350-GSM-Card.png",
      "/assets/Visiting-cards/350-GSM-Card2.png",
      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
    ],
    "sizes": [
      { "id": "standard", "label": "Standard Size", "multiplier": 1 }
    ],
    "paper_types": [
      { "id": "350gsm", "label": "350 GSM Art Paper", "price": 0 }
    ],
    "color_options": [
      { "id": "both", "label": "Both Side Printing", "price": 0 }
    ],
    "finishing_options": [],
    "quantity_tiers": [{ "qty": 1000, "discount": 0 }],
    "product_details": {
      "code": "15",
      "lamination": "Premium Thermal Matt Lamination",
      "production_time": "2 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },

  // ──────────────────────────────────────────────
  // 350 GSM Matt + Texture  (Product Code: 16)
  // RateList (per 1000): base ₹1258 → 1.258/card
  // ──────────────────────────────────────────────
  {
    "id": "vcard-16",
    "slug": "regular-matt-texture",
    "category_slug": "visiting-cards",
    "name": "MATT LAMINATION\n+\nTEXTURE",
    "description": "Premium matt laminated visiting cards with a unique textured feel.",
    "subcategory": "350 GSM CARDS (QTY. 1000 CARDS)",
    "features": [
      "Product Ref. : VC/11th Edition",
      "Product Class : Premium",
      "Product Core : Smooth Matt with Unique Texture",
      "Paper Quality : High Bulk 350 GSM Paper",
      "Product has elegant look with texture feel"
    ],
    "coming_soon": false,
    "theme_color": "#0077c8",
    "base_price": 1.258,
    "images": [
      "/assets/Visiting-cards/matt+texture1.png",
      "/assets/Visiting-cards/matt+texture2.png",
      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
    ],
    "sizes": [
      { "id": "standard", "label": "Standard Size", "multiplier": 1 }
    ],
    "paper_types": [
      { "id": "350gsm", "label": "High Bulk 350 GSM Paper", "price": 0 }
    ],
    "color_options": [
      { "id": "both", "label": "Both Side Printing", "price": 0 }
    ],
    "finishing_options": [
      { "id": "texture", "label": "Texture Finish", "price": 0 }
    ],
    "quantity_tiers": [{ "qty": 1000, "discount": 0 }],
    "product_details": {
      "code": "16",
      "lamination": "Texture Option: Available (8 Types)",
      "texture": "Available (8 Types)",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },

  // ──────────────────────────────────────────────
  // 180 Micron NT Card  (Code: NT-STD / NT-UV / NT-DRIP)
  // RateList (per 1000):
  //   NT Plain   Single: base ₹568 → 0.568/card  (base_price)
  //   NT Plain   Both  : base ₹648 → color "both" delta = 0.080
  //   NT+GlossUV Single: base ₹628 → finishing "gloss-uv" delta = 0.060
  //   NT+GlossUV Both  : base ₹708 → 0.568+0.080+0.060 = 0.708 ✓
  //   NT+DripOff Single: base ₹688 → finishing "drip-off" delta = 0.120
  //   NT+DripOff Both  : base ₹768 → 0.568+0.080+0.120 = 0.768 ✓
  // ──────────────────────────────────────────────
  {
    "id": "vcard-12",
    "slug": "nt-pvc-180-micron",
    "category_slug": "visiting-cards",
    "name": "180 Micron NT Card + Gloss UV Coating",
    "description": "Durable PVC card with vibrant look and glossy UV coating.",
    "subcategory": "NT / PVC VISITING CARDS (Qty. 1000 Cards)",
    "features": [
      "Product Ref. : VC/11th Edition",
      "Product Class : Classic",
      "Product Core : PVC with shiny Gloss",
      "Paper Quality : PVC 180 Micron",
      "Product has vibrant look",
      "Both Side Printing Option Available"
    ],
    "coming_soon": false,
    "theme_color": "#009933",
    "base_price": 0.568,
    "images": [
      "/assets/Visiting-cards/nt.png",
      "/assets/Visiting-cards/nt-back.png",
      "/assets/Visiting-cards/nt01.png",
      "/assets/Visiting-cards/nt01-back.png",
      "/assets/Visiting-cards/nt03.png",
      "/assets/Visiting-cards/nt03-2.png",
      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
    ],
    "sizes": [
      { "id": "standard", "label": "Standard Size (90x54mm)", "multiplier": 1 }
    ],
    "paper_types": [
      { "id": "pvc180", "label": "PVC 180 Micron", "price": 0 }
    ],
    "color_options": [
      { "id": "single", "label": "Single Side",        "price": 0 },
      { "id": "both",   "label": "Both Side Printing", "price": 0.080 }
    ],
    "finishing_options": [
      { "id": "gloss-uv", "label": "Gloss UV Coating", "price": 0.040 },
      { "id": "drip-off", "label": "Drip-Off",         "price": 0.120 }
    ],
    "quantity_tiers": [{ "qty": 1000, "discount": 0 }],
    "product_details": {
      "code": "12",
      "lamination": "180 Micron White NT Sheet",
      "uv": "Available (Gloss UV Coating)",
      "production_time": "2 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },

  // ──────────────────────────────────────────────
  // Gloss Lamination  (Product Code: 18)
  // RateList (per 1000):
  //   1 Side                         : base ₹448 → 0.448/card (base_price)
  //   1 Side with Black Back Printing: base ₹460 → delta 0.012
  //   2 Side                         : base ₹608 → delta 0.160
  // ──────────────────────────────────────────────
  {
    "id": "vcard-18",
    "slug": "regular-gloss",
    "category_slug": "visiting-cards",
    "name": "GLOSS\nLAMINATION",
    "description": "Standard gloss laminated visiting cards with a clean, professional finish.",
    "subcategory": "REGULAR VISITING CARDS (QTY. 1000 CARDS)",
    "features": [
      "Product Ref. : VC/11th Edition",
      "Product Class : Regular",
      "Paper Quality : 350 GSM Art Paper",
      "Product has shiny look"
    ],
    "coming_soon": false,
    "theme_color": "#c00060",
    "base_price": 0.448,
    "images": [
      "/assets/Visiting-cards/Gloss-lamination1.png",
      "/assets/Visiting-cards/Gloss-lamination.png",
      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
    ],
    "sizes": [
      { "id": "standard", "label": "Standard Size (90x54mm)", "multiplier": 1 }
    ],
    "paper_types": [
      { "id": "gloss", "label": "Gloss Paper", "price": 0 }
    ],
    "color_options": [
      { "id": "single",     "label": "1 Side",                          "price": 0 },
      { "id": "black-back", "label": "1 Side with Black Back Printing", "price": 0.012 },
      { "id": "both",       "label": "2 Side",                          "price": 0.160 }
    ],
    "finishing_options": [],
    "quantity_tiers": [{ "qty": 1000, "discount": 0 }],
    "product_details": {
      "code": "18",
      "lamination": "(Premium Thermal Gloss Lamination)",
      "production_time": "1 day"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },

  // ──────────────────────────────────────────────
  // Gloss UV Coated  (Product Code: 19)
  // RateList (per 1000):
  //   1 Side                         : base ₹428 → 0.428/card (base_price)
  //   1 Side with Black Back Printing: base ₹440 → delta 0.012
  //   2 Side                         : base ₹588 → delta 0.160
  // ──────────────────────────────────────────────
  {
    "id": "vcard-19",
    "slug": "regular-gloss-coated",
    "category_slug": "visiting-cards",
    "name": "GLOSS\nUV COATED",
    "description": "Premium visiting cards with Gloss UV coating for a brilliant shiny look and excellent print quality.",
    "subcategory": "REGULAR VISITING CARDS (QTY. 1000 CARDS)",
    "features": [
      "Product Ref. : VC/11th Edition",
      "Product Class : Regular",
      "Product Core : Gloss Coat with Excellent printing",
      "Product has shiny look"
    ],
    "coming_soon": false,
    "theme_color": "#c00060",
    "base_price": 0.428,
    "images": [
      "/assets/Visiting-cards/Gloss uv Coted.png",
      "/assets/Visiting-cards/Gloss-uv-Coted2.png",
      "/assets/Visiting-cards/GLOSS-COTED.jpg",
      "/assets/Visiting-cards/GLOSS-COTED1.jpg",
      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
    ],
    "sizes": [
      { "id": "standard", "label": "Standard Size (90x54mm)", "multiplier": 1 }
    ],
    "paper_types": [
      { "id": "gloss-coat", "label": "Gloss Coated Paper", "price": 0 }
    ],
    "color_options": [
      { "id": "single",     "label": "1 Side",                          "price": 0 },
      { "id": "black-back", "label": "1 Side with Black Back Printing", "price": 0.012 },
      { "id": "both",       "label": "2 Side",                          "price": 0.160 }
    ],
    "finishing_options": [],
    "quantity_tiers": [{ "qty": 1000, "discount": 0 }],
    "product_details": {
      "code": "19",
      "lamination": "Gloss UV Coating",
      "production_time": "12 hours"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },

  // ──────────────────────────────────────────────
  // With Lamination - Without Coated (Economy)  (Product Code: 20)
  // RateList (per 1000):
  //   Single Side                        : base ₹408 → 0.408/card (base_price)
  //   Single Side + Black Back Printing  : base ₹420 → delta 0.012
  //   Both Side                          : base ₹528 → delta 0.120
  // ──────────────────────────────────────────────
  {
    "id": "vcard-20",
    "slug": "regular-without",
    "category_slug": "visiting-cards",
    "name": "WITHOUT\nLAMINATION",
    "description": "Standard regular visiting cards without lamination.",
    "subcategory": "REGULAR VISITING CARDS (QTY. 1000 CARDS)",
    "features": [
      "Product Ref. : VC/11th Edition",
      "Product Class : Regular",
      "Product Core : Excellent printing (No Gloss coating)",
      "Product has regular look"
    ],
    "coming_soon": false,
    "theme_color": "#c00060",
    "base_price": 0.408,
    "images": [
      "/assets/Visiting-cards/Without-lamination.png",
      "/assets/Visiting-cards/Without-lamination1.png",
      "/assets/Visiting-cards/SIZE-CHART-ALL-CARD.png"
    ],
    "sizes": [
      { "id": "standard", "label": "Standard Size (90x54mm)", "multiplier": 1 }
    ],
    "paper_types": [
      { "id": "art-paper", "label": "Art Paper", "price": 0 }
    ],
    "color_options": [
      { "id": "single",     "label": "Single Side",                          "price": 0 },
      { "id": "black-back", "label": "Single Side + Black Back Printing",    "price": 0.012 },
      { "id": "both",       "label": "Both Side",                            "price": 0.120 }
    ],
    "finishing_options": [],
    "quantity_tiers": [{ "qty": 1000, "discount": 0 }],
    "product_details": {
      "code": "20",
      "lamination": "Without Lamination Card",
      "production_time": "2 day"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  }
];
