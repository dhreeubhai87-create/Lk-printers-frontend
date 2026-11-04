import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const stickersLabelsProducts: Product[] = [
  {
    "id": "p11",
    "slug": "paper-stickers",
    "category_slug": "stickers-labels",
    "name": "Paper Sticker",
    "description": "Half-cut, laminated, and brand label solutions for packaging and promotions.",
    "subcategory": "SELECT PRODUCT",
    "theme_color": "#1d4ed8",
    "base_price": 3.518,
    "images": [
      "/assets/Sticker Without half/st.png",
      "/assets/Sticker WithRound cut/stk (1).png",
      "/assets/Sticker WithRound cut/stk (2).png",
      "/assets/Sticker Straight cut/sk (1).png",
      "/assets/Sticker Straight cut/sk (2).png"
    ],
    "sizes": [
      {
        "id": "7x9.5",
        "label": "7\"X9.5\"",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "paper",
        "label": "Paper Sticker",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "cmyk",
        "label": "Full Color",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "not-required",
        "label": "Not Required",
        "price": 0
      },
      {
        "id": "gloss",
        "label": "Gloss Lamination",
        "price": 0.40
      }
    ],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      }
    ],
    "features": [
      "Product Ref. : ST/ 2nd Edition (Sample File)",
      "Product Code : ST-1, ST-2, ST-3",
      "Product Size : Available with ⇒ 7\"X9.5\"",
      "Production Time : Within 7 days from file upload"
    ],
    "product_details": {
      "code": "ST-1",
      "lamination": "Gloss Lamination / Not Required",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Available",
      "production_time": "Within 7 days"
    },
    "delivery_days": 7,
    "shipping_cost": 0,
    "express_extra": 0
  }
];
