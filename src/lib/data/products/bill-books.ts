import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const billBooksProducts: Product[] = [
  {
    "id": "p10-1",
    "slug": "a4-bill-book-2-copy",
    "category_slug": "bill-books",
    "name": "A4 Bill Book - 2 Copy",
    "description": "Premium A4 size bill book with duplicate copies.",
    "subcategory": "SELECT PRODUCT",
    "theme_color": "#1e40af",
    "base_price": 250,
    "images": [
      "/assets/Bill Book/Bill (1).jpg",
      "/assets/Bill Book/Bill (2).jpg",
      "/assets/Bill Book/Bill (3).jpg",
      "/assets/Bill Book/Bill (4).jpg",
      "/assets/Bill Book/Bill (5).jpg"
    ],
    "sizes": [
      {
        "id": "a4",
        "label": "A4 Size",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "100gsm-deo",
        "label": "100 GSM Deo",
        "price": 0
      },
      {
        "id": "90gsm-sun",
        "label": "90 GSM Sunshine",
        "price": -10
      }
    ],
    "color_options": [
      {
        "id": "pink",
        "label": "Pink",
        "price": 0
      },
      {
        "id": "yellow",
        "label": "Yellow",
        "price": 0
      },
      {
        "id": "blue",
        "label": "Blue",
        "price": 0
      },
      {
        "id": "green",
        "label": "Green",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "standard-binding",
        "label": "Standard Binding",
        "price": 0
      },
      {
        "id": "premium-binding",
        "label": "Premium Binding",
        "price": 20
      },
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 50
      }
    ],
    "features": [
      "Size: A4 (8.27\" x 11.69\")",
      "Format: Duplicate (1+1)",
      "Binding & Perforation"
    ],
    "quantity_tiers": [
      {
        "qty": 10,
        "discount": 0
      },
      {
        "qty": 20,
        "discount": 0.1
      },
      {
        "qty": 50,
        "discount": 0.2
      }
    ],
    "product_details": {
      "code": "BB-2C",
      "lamination": "Not Required",
      "uv": "Not Available",
      "foil": "Available on Cover",
      "die_cut": "Perforation for Easy Tearing",
      "production_time": "4-5 Working Days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p10-2",
    "slug": "a4-bill-book-3-copy",
    "category_slug": "bill-books",
    "name": "A4 Bill Book - 3 Copy",
    "description": "Premium A4 size bill book with triplicate copies.",
    "subcategory": "SELECT PRODUCT",
    "theme_color": "#1e40af",
    "base_price": 350,
    "images": [
      "/assets/Bill Book/Bill (1).jpg",
      "/assets/Bill Book/Bill (2).jpg",
      "/assets/Bill Book/Bill (3).jpg",
      "/assets/Bill Book/Bill (4).jpg",
      "/assets/Bill Book/Bill (5).jpg"
    ],
    "sizes": [
      {
        "id": "a4",
        "label": "A4 Size",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "100gsm-deo",
        "label": "100 GSM Deo",
        "price": 0
      },
      {
        "id": "90gsm-sun",
        "label": "90 GSM Sunshine",
        "price": -10
      }
    ],
    "color_options": [
      {
        "id": "pink-yellow",
        "label": "Pink & Yellow",
        "price": 0
      },
      {
        "id": "pink-blue",
        "label": "Pink & Blue",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "standard-binding",
        "label": "Standard Binding",
        "price": 0
      },
      {
        "id": "premium-binding",
        "label": "Premium Binding",
        "price": 20
      },
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 50
      }
    ],
    "features": [
      "Size: A4 (8.27\" x 11.69\")",
      "Format: Triplicate (1+2)",
      "Binding & Perforation"
    ],
    "quantity_tiers": [
      {
        "qty": 10,
        "discount": 0
      },
      {
        "qty": 20,
        "discount": 0.1
      },
      {
        "qty": 50,
        "discount": 0.2
      }
    ],
    "product_details": {
      "code": "BB-3C",
      "lamination": "Not Required",
      "uv": "Not Available",
      "foil": "Available on Cover",
      "die_cut": "Perforation for Easy Tearing",
      "production_time": "4-5 Working Days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
