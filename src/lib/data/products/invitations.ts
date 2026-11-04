import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const invitationsProducts: Product[] = [
  {
    "id": "p20-1",
    "slug": "classic-wedding-invitation",
    "category_slug": "invitations",
    "name": "Wedding & Event Invitation",
    "description": "Royal, Floral, and Modern themed invitations with RSVP QR codes.",
    "subcategory": "WEDDING & INVITATION CARDS",
    "size_label": "Theme Selection",
    "paper_label": "Material",
    "color_label": "Language",
    "finishing_label": "Add-ons",
    "theme_color": "#991b1b",
    "base_price": 85,
    "images": [
      "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=600&q=80"
    ],
    "sizes": [
      {
        "id": "royal",
        "label": "Royal Theme",
        "multiplier": 1.2
      },
      {
        "id": "floral",
        "label": "Floral Theme",
        "multiplier": 1
      },
      {
        "id": "modern",
        "label": "Modern Theme",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "metallic",
        "label": "Metallic Card",
        "price": 0
      },
      {
        "id": "velvet",
        "label": "Velvet Material",
        "price": 30
      },
      {
        "id": "handmade",
        "label": "Handmade Paper",
        "price": 20
      }
    ],
    "color_options": [
      {
        "id": "english",
        "label": "English Language",
        "price": 0
      },
      {
        "id": "hindi",
        "label": "Hindi Language",
        "price": 0
      },
      {
        "id": "regional",
        "label": "Regional Language",
        "price": 10
      }
    ],
    "finishing_options": [
      {
        "id": "envelope",
        "label": "Premium Envelope",
        "price": 15
      },
      {
        "id": "rsvp-qr",
        "label": "RSVP QR Code",
        "price": 10
      },
      {
        "id": "video",
        "label": "Video Invitation Link",
        "price": 50
      },
      {
        "id": "uv",
        "label": "Spot UV",
        "price": 20
      },
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 25
      },
      {
        "id": "die-cut",
        "label": "Any Shape Die Cut",
        "price": 15
      }
    ],
    "features": [
      "Themes: Royal/Floral/Modern",
      "Custom Names & RSVP QR",
      "Video Invitation Option",
      "Multi-Language Selection",
      "Premium Material"
    ],
    "quantity_tiers": [
      {
        "qty": 100,
        "discount": 0
      },
      {
        "qty": 500,
        "discount": 0.15
      },
      {
        "qty": 1000,
        "discount": 0.25
      }
    ],
    "product_details": {
      "code": "20-1",
      "lamination": "Not Available",
      "uv": "Available",
      "foil": "Available (5 Types)",
      "die_cut": "Any Shape Available",
      "production_time": "3 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
