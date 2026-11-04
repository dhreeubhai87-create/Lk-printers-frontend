import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const pensProducts: Product[] = [
  {
    "id": "p12-1",
    "slug": "laser-printed-pen",
    "category_slug": "pens",
    "name": "Laser Printed Pen",
    "description": "Premium metal pens with high-precision laser engraving for a permanent and professional finish.",
    "subcategory": "SELECT PRODUCT",
    "theme_color": "#1e3a8a",
    "features": [
      "Material: Premium Metal Body",
      "Finish: Laser Engraved"
    ],
    "base_price": 45,
    "images": [
      "https://images.unsplash.com/photo-1511447333015-45b65e60f6d1?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Pen",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "metal",
        "label": "Premium Metal Body",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "laser",
        "label": "Laser Engraving",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "box",
        "label": "Individual Gift Box",
        "price": 10
      }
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
      "code": "12-1",
      "lamination": "Not Available",
      "uv": "Not Available",
      "foil": "Laser Engraved",
      "die_cut": "Not Available",
      "production_time": "5 days"
    },
    "delivery_days": 5,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p12-2",
    "slug": "single-color-pen",
    "category_slug": "pens",
    "name": "Single Color Printed Pen",
    "description": "Standard plastic pens with durable single-color screen printing for brand promotions.",
    "subcategory": "SELECT PRODUCT",
    "theme_color": "#1e3a8a",
    "features": [
      "Material: Durable Plastic Body",
      "Print: Single Color"
    ],
    "base_price": 12,
    "images": [
      "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard Pen",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "plastic",
        "label": "Plastic Body",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "single",
        "label": "Single Color Print",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "box",
        "label": "Individual Gift Box",
        "price": 10
      }
    ],
    "quantity_tiers": [
      {
        "qty": 500,
        "discount": 0
      },
      {
        "qty": 1000,
        "discount": 0.1
      },
      {
        "qty": 5000,
        "discount": 0.2
      }
    ],
    "product_details": {
      "code": "12-2",
      "lamination": "Not Available",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Not Available",
      "production_time": "10 days"
    },
    "delivery_days": 10,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
