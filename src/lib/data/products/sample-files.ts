import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const sampleFilesProducts: Product[] = [
  {
    "id": "p14",
    "slug": "sample-kit",
    "category_slug": "sample-files",
    "name": "Print Reference Kit",
    "description": "Demo print samples and reference packs to help clients compare papers, finish, and quality.",
    "subcategory": "SELECT PRODUCT",
    "theme_color": "#1d4ed8",
    "base_price": 500,
    "images": [
      "/assets/Print/prf.jpg",
      "/assets/Files/sbs (1).png",
      "/assets/Files/sbs (2).png",
      "/assets/Files/pvc.png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Box Kit",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "mixed",
        "label": "All Papers Mix",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "mixed",
        "label": "CMYK + Spot Demo",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "all",
        "label": "Comprehensive Finishes Demo",
        "price": 0
      }
    ],
    "quantity_tiers": [
      {
        "qty": 1,
        "discount": 0
      },
      {
        "qty": 5,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "REF-14",
      "lamination": "Mixed Samples Pack",
      "uv": "Available (All Types)",
      "foil": "Available (All Types)",
      "die_cut": "Available (All Types)",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
