import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const atmPouchesProducts: Product[] = [
  {
    "id": "p9-1",
    "slug": "atm-pouch-matt",
    "category_slug": "atm-pouches",
    "name": "ATM Pouch - Matt",
    "description": "Premium ATM pouch with smooth matt finish.",
    "subcategory": "SELECT PRODUCT",
    "theme_color": "#1d4ed8",
    "base_price": 2.558,
    "images": [
      "/assets/ATM/ATM (1).png",
      "/assets/ATM/ATM (2).png",
      "/assets/ATM/ATM (3).png",
      "/assets/ATM/ATM (4).png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Pouch",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "170gsm",
        "label": "170 GSM Art Paper",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "2-side",
        "label": "2 Side",
        "price": 0
      }
    ],
    "finishing_options": [],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "ATM",
      "lamination": "Matt Lamination",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Available",
      "production_time": "3-7 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 0
  },
  {
    "id": "p9-2",
    "slug": "atm-pouch-gloss",
    "category_slug": "atm-pouches",
    "name": "ATM Pouch - Gloss",
    "description": "Premium ATM pouch with shiny gloss finish.",
    "subcategory": "SELECT PRODUCT",
    "theme_color": "#1d4ed8",
    "base_price": 2.458,
    "images": [
      "/assets/ATM/ATM (1).png",
      "/assets/ATM/ATM (2).png",
      "/assets/ATM/ATM (3).png",
      "/assets/ATM/ATM (4).png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Pouch",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "170gsm",
        "label": "170 GSM Art Paper",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "2-side",
        "label": "2 Side",
        "price": 0
      }
    ],
    "finishing_options": [],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "ATM",
      "lamination": "Gloss Lamination",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Available",
      "production_time": "3-7 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 0
  }
];
