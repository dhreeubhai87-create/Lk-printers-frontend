import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const bannersProducts: Product[] = [
  {
    "id": "p22-1",
    "slug": "star-flex-banner",
    "category_slug": "banners",
    "name": "Banner & Flex",
    "description": "HD print banners for indoor/outdoor with same day delivery.",
    "subcategory": "BANNERS & FLEX",
    "size_label": "Banner Size",
    "paper_label": "Material",
    "color_label": "Quality",
    "finishing_label": "Installation",
    "theme_color": "#111827",
    "base_price": 18,
    "images": [
      "https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "indoor",
        "label": "Indoor Type",
        "multiplier": 1
      },
      {
        "id": "outdoor",
        "label": "Outdoor Type",
        "multiplier": 1.2
      }
    ],
    "paper_types": [
      {
        "id": "flex",
        "label": "Standard Flex",
        "price": 0
      },
      {
        "id": "star",
        "label": "Star Flex (HD)",
        "price": 10
      },
      {
        "id": "backlit",
        "label": "Backlit Material",
        "price": 35
      }
    ],
    "color_options": [
      {
        "id": "hd",
        "label": "HD Print",
        "price": 5
      },
      {
        "id": "standard",
        "label": "Standard Print",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "eyelets",
        "label": "Eyelets Option",
        "price": 5
      },
      {
        "id": "same-day",
        "label": "Same Day Delivery",
        "price": 150
      },
      {
        "id": "die-cut",
        "label": "Any Shape Die Cut",
        "price": 100
      }
    ],
    "features": [
      "Size Customization",
      "Indoor / Outdoor Types",
      "HD Print Quality",
      "Same Day Delivery",
      "Design Preview"
    ],
    "quantity_tiers": [
      {
        "qty": 1,
        "discount": 0
      },
      {
        "qty": 10,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "22-1",
      "lamination": "Not Available",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Available (Any Shape)",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
