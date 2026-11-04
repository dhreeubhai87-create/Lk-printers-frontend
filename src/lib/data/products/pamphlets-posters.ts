import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const pamphletsPostersProducts: Product[] = [
  {
    "id": "p3-3",
    "slug": "posters-15x20",
    "category_slug": "pamphlets-posters",
    "name": "Posters",
    "description": "High-quality offset printed posters for large-scale promotion.",
    "features": [
      "Product Ref. : PP/02nd Edition (Sample File)",
      "Product Name : Poster - 15X20",
      "Printing Size : 14.4\" X 19.4\"",
      "Product Core : Excellent Printing with Latest Machines",
      "Printing Options : Single / Both Side",
      "Paper Quality : 70 GSM Maplitho, 90 GSM Art Paper, 115 GSM Art Paper, 170 GSM Art Paper",
      "Price discount applicable (System auto calculate) with increase in Quantity"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 5.218,
    "images": [
      "/assets/Poster/poster (1).png",
      "/assets/Poster/poster (2).png",
      "/assets/Poster/poster (3).png",
      "/assets/Poster/poster (4).png"
    ],
    "sizes": [
      {
        "id": "15x20",
        "label": "15x20",
        "multiplier": 1
      },
      {
        "id": "18x23",
        "label": "18x23",
        "multiplier": 1.188
      },
      {
        "id": "20x30",
        "label": "20x30",
        "multiplier": 1.698
      }
    ],
    "paper_types": [
      {
        "id": "70gsm-maplitho",
        "label": "70 GSM Maplitho",
        "price": 0
      },
      {
        "id": "90gsm-art",
        "label": "90 GSM Art Paper",
        "price": 0.82
      },
      {
        "id": "115gsm-art",
        "label": "115 GSM Art Paper",
        "price": 1.68
      },
      {
        "id": "170gsm-art",
        "label": "170 GSM Art Paper",
        "price": 3.64
      }
    ],
    "color_options": [
      {
        "id": "single",
        "label": "Single Side",
        "price": 0
      },
      {
        "id": "both",
        "label": "Both Side",
        "price": 2.64
      }
    ],
    "finishing_options": [],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      },
      {
        "qty": 2000,
        "discount": 0
      },
      {
        "qty": 3000,
        "discount": 0
      },
      {
        "qty": 4000,
        "discount": 0
      },
      {
        "qty": 5000,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "3-1",
      "lamination": "Not Available",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Not Available",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  },
  {
    "id": "p3-4",
    "slug": "pamphlets-70gsm",
    "category_slug": "pamphlets-posters",
    "name": "Pamphlet",
    "description": "Regular pamphlets with excellent offset printing quality.",
    "features": [
      "Product Ref. : PP/02nd Edition (Sample File)",
      "Product Class : Regular",
      "Product Size : Letter Size (8.5\" X 11\")",
      "Product Core : Excellent Printing with Latest Machines",
      "Paper Quality : 70 GSM Maplitho Paper, 90 GSM Art Paper, 115 GSM Art Paper, 170 GSM Art Paper",
      "Printing Options : Single Side / Both Side",
      "Price discount applicable with increase in Quantity"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 0.899,
    "images": [
      "/assets/Pamplate/Pamplate (1).png",
      "/assets/Pamplate/Pamplate (2).png",
      "/assets/Pamplate/Pamplate (3).png",
      "/assets/Pamplate/Pamplate (4).png",
      "/assets/Pamplate/Pamplate (5).png",
      "/assets/Pamplate/Pamplate (6).png",
      "/assets/Pamplate/Pamplate (7).png",
      "/assets/Pamplate/Pamplate (8).png",
      "/assets/Pamplate/Pamplate (9).png",
      "/assets/Pamplate/Pamplate (10).png",
      "/assets/Pamplate/Pamplate (11).png",
      "/assets/Pamplate/Pamplate (12).png",
      "/assets/Pamplate/Pamplate (13).png"
    ],
    "sizes": [
      {
        "id": "letter",
        "label": "Letter Size (8.5\"x11\")",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "70gsm-maplitho",
        "label": "70 GSM Maplitho Paper",
        "price": 0
      },
      {
        "id": "90gsm-art",
        "label": "90 GSM Art Paper",
        "price": 1.199
      },
      {
        "id": "115gsm-art",
        "label": "115 GSM Art Paper",
        "price": 1.396
      },
      {
        "id": "170gsm-art",
        "label": "170 GSM Art Paper",
        "price": 2.081
      }
    ],
    "color_options": [
      {
        "id": "single",
        "label": "Single Side",
        "price": 0
      },
      {
        "id": "both",
        "label": "Both Side",
        "price": 0.72
      }
    ],
    "finishing_options": [],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      },
      {
        "qty": 2000,
        "discount": 0
      },
      {
        "qty": 3000,
        "discount": 0
      },
      {
        "qty": 4000,
        "discount": 0
      },
      {
        "qty": 8000,
        "discount": 0
      },
      {
        "qty": 12000,
        "discount": 0
      },
      {
        "qty": 16000,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "3-2",
      "lamination": "Not Available",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Not Available",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 0,
    "express_extra": 150
  }
];
