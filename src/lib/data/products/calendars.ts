import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const calendarsProducts: Product[] = [
  {
    "id": "p21-1",
    "slug": "tent-table-calendar",
    "category_slug": "calendars",
    "name": "Custom Calendar",
    "description": "Wall and Table calendars with monthly/yearly views and spiral binding.",
    "subcategory": "CALENDARS",
    "size_label": "Calendar Type",
    "paper_label": "View Options",
    "color_label": "Binding Type",
    "finishing_label": "Customization",
    "theme_color": "#1e40af",
    "base_price": 150,
    "images": [
      "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "table",
        "label": "Table Calendar",
        "multiplier": 1
      },
      {
        "id": "wall",
        "label": "Wall Calendar",
        "multiplier": 1.8
      }
    ],
    "paper_types": [
      {
        "id": "monthly",
        "label": "Monthly View",
        "price": 0
      },
      {
        "id": "yearly",
        "label": "Yearly View",
        "price": -50
      }
    ],
    "color_options": [
      {
        "id": "spiral",
        "label": "Spiral Binding",
        "price": 0
      },
      {
        "id": "tinning",
        "label": "Tinning Binding",
        "price": 5
      }
    ],
    "finishing_options": [
      {
        "id": "logo",
        "label": "Company Logo Add",
        "price": 0
      },
      {
        "id": "date-high",
        "label": "Date Highlighting",
        "price": 15
      }
    ],
    "features": [
      "Wall / Table Types",
      "Monthly / Yearly Views",
      "Spiral & Tinning Binding",
      "Company Logo & Photos",
      "Date Highlighting"
    ],
    "quantity_tiers": [
      {
        "qty": 50,
        "discount": 0
      },
      {
        "qty": 250,
        "discount": 0.15
      },
      {
        "qty": 1000,
        "discount": 0.3
      }
    ],
    "product_details": {
      "code": "BN-FX",
      "lamination": "Not Required (UV Protected)",
      "uv": "HD UV Ink Printing",
      "foil": "Not Available",
      "die_cut": "Eyelets & Hemming Included",
      "production_time": "Same Day / 24 Hours"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
