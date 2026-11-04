import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const garmentsTagsProducts: Product[] = [
  {
    "id": "p4-1",
    "slug": "garments-tags-thread",
    "category_slug": "garments-tags",
    "name": "THREAD",
    "description": "Premium garment tag threads with secure locking mechanism.",
    "subcategory": "SELECT PRODUCT",
    "features": [
      "Dispatch Time : 2 day"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 0.7175,
    "images": [
      "/assets/garments-tags/thread1.png",
      "/assets/garments-tags/thread2.png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Length",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "type-a-thick",
        "label": "Type A - Thick",
        "price": 0
      },
      {
        "id": "type-b-slim",
        "label": "Type B - Slim",
        "price": 0.060
      },
      {
        "id": "type-c-pvc",
        "label": "Type C - PVC",
        "price": 0.120
      }
    ],
    "color_options": [
      {
        "id": "black",
        "label": "Black",
        "price": 0
      },
      {
        "id": "white",
        "label": "White",
        "price": 0
      }
    ],
    "finishing_options": [],
    "quantity_tiers": [
      { "qty": 2000, "discount": 0 },
      { "qty": 4000, "discount": 0 },
      { "qty": 6000, "discount": 0 },
      { "qty": 8000, "discount": 0 },
      { "qty": 10000, "discount": 0 }
    ],
    "product_details": {
      "code": "4-1",
      "lamination": "High Strength Thread",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Not Available",
      "production_time": "2 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },
  {
    "id": "p4-2",
    "slug": "garments-tags-gloss",
    "category_slug": "garments-tags",
    "name": "Gloss Coated Tags",
    "description": "High gloss UV coated garment tags with excellent printing quality.",
    "subcategory": "SELECT PRODUCT",
    "features": [
      "Product Ref. : TAG/1st Edition",
      "Product Class : Super Gloss Coated",
      "Product Core : Gloss Coat with Excellent printing",
      "Coated Type : Hi-Gloss",
      "Available in 10 different and unique die shapes",
      "Available in 3 Size ( Small , Medium , Large )"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 1,
    "images": [
      "/assets/garments-tags/gloss-coated1.png",
      "/assets/garments-tags/gloss-coated2.png"
    ],
    "sizes": [
      {
        "id": "small",
        "label": "Small Tags",
        "multiplier": 0.538
      },
      {
        "id": "medium",
        "label": "Medium Tags",
        "multiplier": 0.698
      },
      {
        "id": "large",
        "label": "Large Tags",
        "multiplier": 0.818
      }
    ],
    "paper_types": [
      {
        "id": "300gsm",
        "label": "300 GSM Art Card",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "front",
        "label": "Front Only",
        "price": 0
      },
      {
        "id": "both",
        "label": "Both Side",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "gloss-uv",
        "label": "Gloss UV Coating",
        "price": 0
      },
      {
        "id": "die-cut",
        "label": "Die Cut (10 Shapes)",
        "price": 0
      }
    ],
    "quantity_tiers": [
      {
        "qty": 2000,
        "discount": 0
      },
      {
        "qty": 4000,
        "discount": 0
      },
      {
        "qty": 6000,
        "discount": 0
      },
      {
        "qty": 8000,
        "discount": 0
      },
      {
        "qty": 10000,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "TG-GS",
      "lamination": "Hi-Gloss UV Coating",
      "uv": "Full Surface Gloss",
      "foil": "Silver/Gold Foil Available",
      "die_cut": "Available in 10 Shapes",
      "production_time": "3-4 Working Days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },
  {
    "id": "p4-3",
    "slug": "garments-tags-matt",
    "category_slug": "garments-tags",
    "name": "Matt Tags",
    "description": "",
    "subcategory": "SELECT PRODUCT",
    "features": [
      "Product Ref. : TAG/1st Edition",
      "Product Class : Premium",
      "Product Core : Smooth Matt",
      "Paper Quality : Imported 350 GSM Art Paper",
      "Available in 10 different and unique die shapes",
      "Available in 3 Size ( Small , Medium , Large )"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 0.8895,
    "images": [
      "/assets/garments-tags/matt-tags.png",
      "/assets/garments-tags/matt-tags2.png"
    ],
    "sizes": [
      {
        "id": "small",
        "label": "Small Tags",
        "multiplier": 1
      },
      {
        "id": "medium",
        "label": "Medium Tags",
        "multiplier": 1.2867
      },
      {
        "id": "large",
        "label": "Large Tags",
        "multiplier": 1.6802
      }
    ],
    "paper_types": [
      {
        "id": "350gsm",
        "label": "350 GSM Art Card",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "front",
        "label": "Front Only",
        "price": 0
      },
      {
        "id": "both",
        "label": "Both Side",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "die-cut",
        "label": "Die Cut (10 Shapes)",
        "price": 0
      }
    ],
    "quantity_tiers": [
      {
        "qty": 2000,
        "discount": 0
      },
      {
        "qty": 4000,
        "discount": 0
      },
      {
        "qty": 6000,
        "discount": 0
      },
      {
        "qty": 8000,
        "discount": 0
      },
      {
        "qty": 10000,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "TG-MT",
      "lamination": "Smooth Thermal Matt",
      "uv": "Spot UV Optional",
      "foil": "Silver/Gold Foil Available",
      "die_cut": "Available in 10 Shapes",
      "production_time": "4-5 Working Days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p4-4",
    "slug": "garments-tags-matt-uv",
    "category_slug": "garments-tags",
    "name": "Matt + UV Tags",
    "description": "Premium thick matt tags with embossed spot UV highlighting for a magnificent look.",
    "subcategory": "SELECT PRODUCT",
    "features": [
      "Product Ref. : TAG/1st Edition",
      "Product Class : Premium",
      "Product Core : Smooth Matt with Fine UV",
      "Paper Quality : Imported 400 GSM Art Paper",
      "Embossed Spot UV adds to the magnificence of the card",
      "Available in 10 different and unique die shapes",
      "Available in 3 Size ( Small , Medium , Large )"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 1.0945,
    "images": [
      "/assets/garments-tags/matt+uv.png",
      "/assets/garments-tags/matt+uv1.png"
    ],
    "sizes": [
      {
        "id": "small",
        "label": "Small Tags",
        "multiplier": 1
      },
      {
        "id": "medium",
        "label": "Medium Tags",
        "multiplier": 1.2831
      },
      {
        "id": "large",
        "label": "Large Tags",
        "multiplier": 1.6669
      }
    ],
    "paper_types": [
      {
        "id": "single-single",
        "label": "Single Side Printing + Single Side UV",
        "price": 0
      },
      {
        "id": "both-single",
        "label": "Both Side Printing + Single Side UV",
        "price": 0
      },
      {
        "id": "both-both",
        "label": "Both Side Printing + Both Side UV",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "full-color",
        "label": "Full Color Printing",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "spot-uv",
        "label": "Spot UV",
        "price": 0
      },
      {
        "id": "die-cut",
        "label": "Die Cut (10 Shapes)",
        "price": 0
      }
    ],
    "quantity_tiers": [
      {
        "qty": 2000,
        "discount": 0
      },
      {
        "qty": 4000,
        "discount": 0
      },
      {
        "qty": 6000,
        "discount": 0
      },
      {
        "qty": 8000,
        "discount": 0
      },
      {
        "qty": 10000,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "4-4",
      "lamination": "Matt",
      "uv": "Available",
      "foil": "Not Available",
      "die_cut": "Available (10 Shapes)",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p4-5",
    "slug": "garments-tags-800gsm-matt-texture",
    "category_slug": "garments-tags",
    "name": "800 GSM + MATT + TEXTURE",
    "description": "Ultra-thick luxury tags with textured finish.",
    "subcategory": "SELECT PRODUCT",
    "features": [
      "Available in 8 Texture"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 8,
    "images": [
      "/assets/garments-tags/matt-textured.png",
      "/assets/garments-tags/matt-textured2.png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Size",
        "multiplier": 1
      },
      {
        "id": "custom",
        "label": "Custom Shape",
        "multiplier": 1.5
      }
    ],
    "paper_types": [
      {
        "id": "800gsm-texture",
        "label": "800 GSM Textured (Pasted)",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "cmyk-both",
        "label": "Full Color Both Sides",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "punch",
        "label": "Punch Hole",
        "price": 0
      },
      {
        "id": "spot-uv",
        "label": "Spot UV",
        "price": 500
      },
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 800
      },
      {
        "id": "die-cut",
        "label": "Die Cut (36 Types)",
        "price": 500
      }
    ],
    "quantity_tiers": [
      {
        "qty": 500,
        "discount": 0
      },
      {
        "qty": 1000,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "4-5",
      "lamination": "Matt",
      "uv": "Available",
      "foil": "Available (5 Types)",
      "die_cut": "Available (36 Types)",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p4-6",
    "slug": "garments-tags-800gsm-matt",
    "category_slug": "garments-tags",
    "name": "800 GSM + MATT",
    "description": "Ultra-thick, sturdy luxury garment tags with a smooth matt finish.",
    "subcategory": "SELECT PRODUCT",
    "features": [],
    "theme_color": "#1d4ed8",
    "base_price": 7.5,
    "images": [
      "/assets/garments-tags/800-gsm-matt.png",
      "/assets/garments-tags/800-gsm-matt1.png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Size",
        "multiplier": 1
      },
      {
        "id": "custom",
        "label": "Custom Shape",
        "multiplier": 1.5
      }
    ],
    "paper_types": [
      {
        "id": "800gsm-matt",
        "label": "800 GSM Matt (Pasted)",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "cmyk-both",
        "label": "Full Color Both Sides",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "punch",
        "label": "Punch Hole",
        "price": 0
      },
      {
        "id": "spot-uv",
        "label": "Spot UV",
        "price": 500
      },
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 800
      },
      {
        "id": "die-cut",
        "label": "Die Cut (36 Types)",
        "price": 500
      }
    ],
    "quantity_tiers": [
      {
        "qty": 500,
        "discount": 0
      },
      {
        "qty": 1000,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "4-6",
      "lamination": "Matt",
      "uv": "Available",
      "foil": "Available (5 Types)",
      "die_cut": "Available (36 Types)",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p4-7",
    "slug": "garments-tags-800gsm-matt-uv",
    "category_slug": "garments-tags",
    "name": "800 GSM + MATT + UV",
    "description": "The ultimate luxury tag: ultra-thick with spot UV contrast.",
    "subcategory": "SELECT PRODUCT",
    "features": [
      "MATT + UV"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 9,
    "images": [
      "/assets/garments-tags/800-gsm-matt-uv.png",
      "/assets/garments-tags/800-gsm-matt-uv1.png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Size",
        "multiplier": 1
      },
      {
        "id": "custom",
        "label": "Custom Shape",
        "multiplier": 1.5
      }
    ],
    "paper_types": [
      {
        "id": "800gsm-uv",
        "label": "800 GSM Matt (Pasted)",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "cmyk-both",
        "label": "Full Color Both Sides",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "punch",
        "label": "Punch Hole",
        "price": 0
      },
      {
        "id": "spot-uv",
        "label": "Spot UV",
        "price": 500
      },
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 800
      },
      {
        "id": "die-cut",
        "label": "Die Cut (36 Types)",
        "price": 500
      }
    ],
    "quantity_tiers": [
      {
        "qty": 500,
        "discount": 0
      },
      {
        "qty": 1000,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "4-7",
      "lamination": "Matt",
      "uv": "Available",
      "foil": "Available (5 Types)",
      "die_cut": "Available (36 Types)",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p4-8",
    "slug": "garments-tags-pvc",
    "category_slug": "garments-tags",
    "name": "PVC TAG",
    "description": "Durable, waterproof, transparent or frosted PVC tags.",
    "subcategory": "SELECT PRODUCT",
    "features": [],
    "theme_color": "#1d4ed8",
    "base_price": 6,
    "images": [
      "/assets/garments-tags/pvc-tags.png",
      "/assets/garments-tags/pvc-tags1.png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Size",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "pvc",
        "label": "Frosted PVC",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "screen",
        "label": "Screen Printing (1 Color)",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "punch",
        "label": "Punch Hole",
        "price": 0
      },
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 800
      }
    ],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      },
      {
        "qty": 5000,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "4-8",
      "lamination": "Frosted PVC",
      "uv": "Not Available",
      "foil": "Available",
      "die_cut": "Available",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
