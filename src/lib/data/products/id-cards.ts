import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const idCardsProducts: Product[] = [
  {
    "id": "p17-1",
    "slug": "standard-pvc-id-card",
    "category_slug": "id-cards",
    "name": "Standard PVC ID Card",
    "description": "High-quality PVC cards with multiple lanyard and holder options.",
    "subcategory": "ID CARDS & LANYARDS",
    "size_label": "Card Type",
    "paper_label": "Orientation",
    "color_label": "Lanyard Color",
    "finishing_label": "Accessories",
    "theme_color": "#1e3a8a",
    "base_price": 45,
    "images": [
      "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "portrait",
        "label": "Portrait Orientation",
        "multiplier": 1
      },
      {
        "id": "landscape",
        "label": "Landscape Orientation",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "pvc",
        "label": "Standard PVC",
        "price": 0
      },
      {
        "id": "plastic",
        "label": "Eco-Plastic",
        "price": 5
      }
    ],
    "color_options": [
      {
        "id": "single",
        "label": "Single Side Print",
        "price": 0
      },
      {
        "id": "double",
        "label": "Double Side Print",
        "price": 20
      }
    ],
    "finishing_options": [
      {
        "id": "blue-lanyard",
        "label": "Blue Lanyard",
        "price": 15
      },
      {
        "id": "black-lanyard",
        "label": "Black Lanyard",
        "price": 15
      },
      {
        "id": "red-lanyard",
        "label": "Red Lanyard",
        "price": 15
      },
      {
        "id": "plastic-holder",
        "label": "Plastic Holder",
        "price": 10
      },
      {
        "id": "metal-holder",
        "label": "Metal Premium Holder",
        "price": 25
      }
    ],
    "features": [
      "PVC & Plastic Types",
      "Portrait / Landscape",
      "Employee Photo Upload",
      "Bulk Order Quantity",
      "Custom Lanyards"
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
      "code": "17-1",
      "lamination": "Not Available",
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
