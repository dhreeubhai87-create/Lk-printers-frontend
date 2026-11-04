import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const brochuresProducts: Product[] = [
  {
    "id": "p16-1",
    "slug": "a4-bi-fold-brochure",
    "category_slug": "brochures",
    "name": "Classic Brochure",
    "description": "Bi-fold and Tri-fold brochures on premium glossy or matte paper.",
    "subcategory": "BROCHURES",
    "size_label": "Fold Type",
    "paper_label": "Paper Quality",
    "color_label": "Color Printing",
    "finishing_label": "Add-ons",
    "theme_color": "#1d4ed8",
    "base_price": 15,
    "images": [
      "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "a4",
        "label": "A4 Size",
        "multiplier": 1
      },
      {
        "id": "a5",
        "label": "A5 Size",
        "multiplier": 0.7
      },
      {
        "id": "dl",
        "label": "DL Size",
        "multiplier": 0.5
      }
    ],
    "paper_types": [
      {
        "id": "glossy",
        "label": "Glossy Art Paper",
        "price": 0
      },
      {
        "id": "matte",
        "label": "Matte Premium Paper",
        "price": 2
      }
    ],
    "color_options": [
      {
        "id": "single",
        "label": "Single Side Color",
        "price": 0
      },
      {
        "id": "double",
        "label": "Double Side Color",
        "price": 8
      }
    ],
    "finishing_options": [
      {
        "id": "bi-fold",
        "label": "Bi-Fold",
        "price": 0
      },
      {
        "id": "tri-fold",
        "label": "Tri-Fold Upgrade",
        "price": 5
      },
      {
        "id": "uv",
        "label": "Spot UV Coating",
        "price": 15
      }
    ],
    "features": [
      "Size: A4, A5, DL Available",
      "Paper: Glossy / Matte",
      "Design Upload Supported",
      "Express Delivery Available",
      "Professional HD Print"
    ],
    "quantity_tiers": [
      {
        "qty": 100,
        "discount": 0
      },
      {
        "qty": 500,
        "discount": 0.1
      },
      {
        "qty": 1000,
        "discount": 0.2
      }
    ],
    "product_details": {
      "code": "16-1",
      "lamination": "Matt / Gloss",
      "uv": "Available",
      "foil": "Available (5 Types)",
      "die_cut": "Not Available",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
