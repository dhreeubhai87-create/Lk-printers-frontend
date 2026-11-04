import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const certificatesProducts: Product[] = [
  {
    "id": "p18-1",
    "slug": "merit-certificate-card",
    "category_slug": "certificates",
    "name": "Excellence Certificate",
    "description": "Premium certificates with gold foil, name printing, and framing options.",
    "subcategory": "CERTIFICATES",
    "size_label": "Paper Quality",
    "paper_label": "Border Design",
    "color_label": "Foil & Framing",
    "finishing_label": "Personalization",
    "theme_color": "#b45309",
    "base_price": 25,
    "images": [
      "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "a4",
        "label": "A4 Size",
        "multiplier": 1
      },
      {
        "id": "a3",
        "label": "A3 Size",
        "multiplier": 2
      }
    ],
    "paper_types": [
      {
        "id": "standard",
        "label": "300 GSM Art Paper",
        "price": 0
      },
      {
        "id": "textured",
        "label": "Textured Premium",
        "price": 15
      },
      {
        "id": "parchment",
        "label": "Traditional Parchment",
        "price": 20
      }
    ],
    "color_options": [
      {
        "id": "border-classic",
        "label": "Classic Border Design",
        "price": 0
      },
      {
        "id": "border-modern",
        "label": "Modern Border Design",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "gold-foil",
        "label": "Gold Foil Option",
        "price": 30
      },
      {
        "id": "name-print",
        "label": "Individual Name Printing",
        "price": 10
      },
      {
        "id": "frame",
        "label": "Premium Frame Option",
        "price": 250
      },
      {
        "id": "uv",
        "label": "UV Coating",
        "price": 15
      }
    ],
    "features": [
      "Gold Foil & Embossing",
      "Signature Upload Supported",
      "Individual Name Printing",
      "Frame Options Available",
      "High Quality Paper"
    ],
    "quantity_tiers": [
      {
        "qty": 50,
        "discount": 0
      },
      {
        "qty": 100,
        "discount": 0.1
      },
      {
        "qty": 500,
        "discount": 0.25
      }
    ],
    "product_details": {
      "code": "18-1",
      "lamination": "Not Available",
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
