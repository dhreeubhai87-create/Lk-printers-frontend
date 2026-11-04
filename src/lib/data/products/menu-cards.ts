import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const menuCardsProducts: Product[] = [
  {
    "id": "p19-1",
    "slug": "single-sheet-menu-card",
    "category_slug": "menu-cards",
    "name": "Restaurant Menu",
    "description": "Waterproof and laminated menu cards with QR code integration.",
    "subcategory": "MENU CARDS",
    "size_label": "Menu Style",
    "paper_label": "Material",
    "color_label": "Design Template",
    "finishing_label": "Special Features",
    "theme_color": "#dc2626",
    "base_price": 45,
    "images": [
      "https://images.unsplash.com/photo-1546241072-48010ad2862c?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "single",
        "label": "Single Page",
        "multiplier": 1
      },
      {
        "id": "folded",
        "label": "Folded Menu",
        "multiplier": 1.5
      }
    ],
    "paper_types": [
      {
        "id": "laminated",
        "label": "Laminated Card",
        "price": 0
      },
      {
        "id": "waterproof",
        "label": "Waterproof Synthetic",
        "price": 25
      }
    ],
    "color_options": [
      {
        "id": "restaurant",
        "label": "Restaurant Template",
        "price": 0
      },
      {
        "id": "cafe",
        "label": "Cafe Template",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "qr-code",
        "label": "Add QR Code",
        "price": 10
      },
      {
        "id": "food-photos",
        "label": "Food Images Upload",
        "price": 0
      },
      {
        "id": "uv",
        "label": "Spot UV",
        "price": 15
      },
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 20
      },
      {
        "id": "die-cut",
        "label": "Any Shape Die Cut",
        "price": 10
      }
    ],
    "features": [
      "Waterproof & Durable",
      "QR Code Integration",
      "Food Images Upload",
      "Custom Templates",
      "Laminated Finish"
    ],
    "quantity_tiers": [
      {
        "qty": 10,
        "discount": 0
      },
      {
        "qty": 50,
        "discount": 0.1
      },
      {
        "qty": 100,
        "discount": 0.2
      }
    ],
    "product_details": {
      "code": "MN-QR",
      "lamination": "Gloss / Matt Thermal Lamination",
      "uv": "Spot UV on Main Headings",
      "foil": "Silver/Gold Foil for Logo",
      "die_cut": "Rounded Corners Included",
      "production_time": "3-4 Working Days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
