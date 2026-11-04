import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const digitalPrintingProducts: Product[] = [
  {
    "id": "art-paper",
    "slug": "art-paper",
    "category_slug": "digital-printing",
    "name": "Digital Paper Printing",
    "description": "Smooth art paper printing with rich color reproduction.",
    "subcategory": "DIGITAL PAPER PRINTING",
    "features": [
      "Printed by latest Xerox 3100 Digital Press"
    ],
    "coming_soon": false,
    "color_label": "Printing",
    "theme_color": "#0f766e",
    "base_price": 35,
    "images": [
      "https://images.unsplash.com/photo-1557682250-0a6a9aa0bdc7?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "13x19",
        "label": "13x19 Size",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "170gsm",
        "label": "170 GSM Digital Paper",
        "price": 0
      },
      {
        "id": "250gsm",
        "label": "250 GSM Digital Paper",
        "price": 10
      },
      {
        "id": "300gsm",
        "label": "300 GSM Digital Paper",
        "price": 20
      },
      {
        "id": "350gsm",
        "label": "350 GSM Digital Paper",
        "price": 30
      }
    ],
    "color_options": [
      {
        "id": "oneside",
        "label": "One Side",
        "price": 0
      },
      {
        "id": "bothside",
        "label": "Both Side",
        "price": 15
      }
    ],
    "finishing_options": [
      {
        "id": "none",
        "label": "None",
        "price": 0
      },
      {
        "id": "matt",
        "label": "Matt Finish",
        "price": 15
      },
      {
        "id": "glossy",
        "label": "Glossy Finish",
        "price": 15
      }
    ],
    "quantity_tiers": [
      {
        "qty": 25,
        "discount": 0
      },
      {
        "qty": 100,
        "discount": 5
      },
      {
        "qty": 500,
        "discount": 12
      }
    ],
    "product_details": {
      "code": "DP-2",
      "lamination": "Matt / Gloss",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Not Available",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "paper-gumming",
    "slug": "paper-gumming",
    "category_slug": "digital-printing",
    "name": "PAPER GUMMING",
    "description": "Paper gumming services for labels and stickers.",
    "subcategory": "DIGITAL PAPER PRINTING",
    "features": [
      "Printed by latest Xerox 3100 Digital Press"
    ],
    "coming_soon": false,
    "theme_color": "#dc2626",
    "base_price": 40,
    "images": [
      "https://images.unsplash.com/photo-1517089958527-56c4d6ed9de7?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "13x19",
        "label": "13x19 Size",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "normal",
        "label": "Normal Gumming",
        "price": 0
      },
      {
        "id": "fasson",
        "label": "Fasson Gumming",
        "price": 15
      },
      {
        "id": "vinyl",
        "label": "Vinyl Gumming",
        "price": 25
      },
      {
        "id": "silver",
        "label": "Silver Gumming",
        "price": 30
      },
      {
        "id": "transparent",
        "label": "Transparent Gumming",
        "price": 25
      },
      {
        "id": "Gold",
        "label": "Gold Gumming",
        "price": 25
      }
    ],
    "color_options": [
      {
        "id": "color",
        "label": "Full Color",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "none",
        "label": "Not Required",
        "price": 0
      },
      {
        "id": "matt",
        "label": "Matt Finish",
        "price": 10
      },
      {
        "id": "gloss",
        "label": "Gloss Finish",
        "price": 10
      }
    ],
    "quantity_tiers": [
      {
        "qty": 25,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "DP-3",
      "lamination": "Matt / Gloss",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Not Available",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
