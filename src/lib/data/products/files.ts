import type { Product } from "../../types";
import { defaultDelivery } from "../default-delivery";

export const filesProducts: Product[] = [
  {
    "id": "p5-5",
    "slug": "files-pvc-small",
    "category_slug": "files",
    "name": "PVC FILE",
    "description": "Durable PVC file with 300 Micron PP Sheet.",
    "subcategory": "PVC FILE",
    "features": [
      "Product Ref. : DF-1/2nd Edition (Sample File)",
      "SMALL SIZE",
      "Size (In inch): 9\"x12\"",
      "Production Time : 3 Working days",
      "Paper Quality : 300 Micron PP Sheet",
      "Lamination Type : Gloss Coated",
      "Pocket Option : Not Available",
      "Number of creases at the center fold : One",
      "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
      "Note: Please note that the \"PVC Clip\" is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
    ],
    "is_new": true,
    "theme_color": "#1d4ed8",
    "base_price": 25,
    "images": [
      "/assets/Files/pvc.png",
      "/assets/Files/pvc (2).png",
      "/assets/Files/pcb (4).png"
    ],
    "sizes": [
      {
        "id": "small",
        "label": "Small (9\"x12\")",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "pvc-gloss-small",
        "label": "PVC File (Gloss Coated, Small Size)",
        "price": 0
      },
      {
        "id": "pvc-matt-small",
        "label": "PVC File (Without Coated - Matt Finish, Small Size)",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "single",
        "label": "Single Side",
        "price": 0
      }
    ],
    "finishing_options": [],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      },
      {
        "qty": 2000,
        "discount": 0.05
      },
      {
        "qty": 5000,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "DF-1",
      "lamination": "Gloss Coated",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Single Crease Folding",
      "production_time": "3 Working Days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p5-6",
    "slug": "files-pvc-big",
    "category_slug": "files",
    "name": "PVC FILE",
    "description": "Durable PVC file with 300 Micron PP Sheet.",
    "subcategory": "PVC FILE",
    "features": [
      "Product Ref. : DF-3/2nd Edition (Sample File)",
      "BIG SIZE",
      "Size (In inch): 9.5\"x12.5\"",
      "Production Time : 4 Working days",
      "Paper Quality : 300 Micron PP Sheet",
      "Lamination Type : Gloss Coated",
      "Pocket Option : Available",
      "Number of creases at the center fold : Two",
      "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
      "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
    ],
    "is_new": true,
    "theme_color": "#1d4ed8",
    "base_price": 30,
    "images": [
      "/assets/Files/pvc.png",
      "/assets/Files/pvc (2).png",
      "/assets/Files/pcb (4).png"
    ],
    "sizes": [
      {
        "id": "big",
        "label": "Big (9.5\"x12.5\")",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "pvc-gloss-big",
        "label": "PVC File (Gloss Coated, Big Size)",
        "price": 0
      },
      {
        "id": "pvc-matt-big",
        "label": "PVC File (Without Coated - Matt Finish, Big Size)",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "single",
        "label": "Single Side",
        "price": 0
      }
    ],
    "finishing_options": [],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      },
      {
        "qty": 2000,
        "discount": 0.05
      },
      {
        "qty": 5000,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "DF-3",
      "lamination": "Gloss Coated",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Two Crease Folding",
      "production_time": "4 Working Days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p5-7",
    "slug": "files-sbs-small",
    "category_slug": "files",
    "name": "SBS FILE",
    "description": "Premium SBS paper file with multiple lamination options.",
    "subcategory": "SBS FILE",
    "features": [
      "Product Ref. : DF-5/2nd Edition (Sample File)",
      "SMALL SIZE",
      "Size (In inch): 9\"x12\"",
      "Production Time : 3 Working days",
      "Paper Quality : 260 Gsm SBS Paper",
      "Lamination Type : Gloss Lamination",
      "Pocket Option : Not Available",
      "Number of creases at the center fold : One",
      "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
      "Note: Please note that the PVC file clip is not included with this order. To purchase it, kindly place a separate order. Due to packaging limitations, the clip will not be attached to the doctor's file and will be delivered separately."
    ],
    "theme_color": "#1d4ed8",
    "base_price": 20,
    "images": [
      "/assets/Files/sbs (1).png",
      "/assets/Files/sbs (2).png",
      "/assets/Files/sbs (3).png",
      "/assets/Files/sbs (4).png",
      "/assets/Files/sbs (5).png"
    ],
    "sizes": [
      {
        "id": "small",
        "label": "Small (9\"x12\")",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "sbs-gloss-small",
        "label": "SBS File (Gloss Lamination, Small Size)",
        "price": 0
      },
      {
        "id": "sbs-matt-small",
        "label": "SBS File (Matt Lamination, Small Size)",
        "price": 2
      }
    ],
    "color_options": [
      {
        "id": "single",
        "label": "Single Side",
        "price": 0
      }
    ],
    "finishing_options": [],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      },
      {
        "qty": 2000,
        "discount": 0.05
      },
      {
        "qty": 5000,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "DF-5",
      "lamination": "Gloss Lamination",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Single Crease Folding",
      "production_time": "3 Working Days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p5-8",
    "slug": "files-sbs-big",
    "category_slug": "files",
    "name": "SBS FILE",
    "description": "Premium SBS paper file (Big Size) with pocket option and multiple laminations.",
    "subcategory": "SBS FILE",
    "features": [
      "Product Ref. : DF-7/2nd Edition (Sample File)",
      "BIG SIZE",
      "Size (In inch): 9.5\"x12.5\"",
      "Production Time : 4 Working days",
      "Paper Quality : 320 Gsm SBS Paper",
      "Lamination Type : Gloss / Matt Lamination",
      "Pocket Option : Available",
      "Number of creases at the center fold : Two",
      "Uses : For Doctor Files, Hospital Use and Corporate Purposes",
      "Note: Order eligible for free delivery"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 25,
    "images": [
      "/assets/Files/sbs (1).png",
      "/assets/Files/sbs (2).png",
      "/assets/Files/sbs (3).png",
      "/assets/Files/sbs (4).png",
      "/assets/Files/sbs (5).png"
    ],
    "sizes": [
      {
        "id": "big",
        "label": "Big (9.5\"x12.5\")",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "sbs-gloss-big",
        "label": "SBS File (Gloss Lamination, Big Size)",
        "price": 0
      },
      {
        "id": "sbs-matt-big",
        "label": "SBS File (Matt Lamination, Big Size)",
        "price": 3
      }
    ],
    "color_options": [
      {
        "id": "multicolor-outer",
        "label": "Multicolor Outer Side Only",
        "price": 0
      },
      {
        "id": "multicolor-outer-black-inner",
        "label": "Multicolor Outer Side + Black Color Inner Side",
        "price": 5
      }
    ],
    "finishing_options": [
      {
        "id": "pocket",
        "label": "Add Inner Pocket",
        "price": 5
      },
      {
        "id": "pvc-clip",
        "label": "Include PVC File Clip",
        "price": 3
      }
    ],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      },
      {
        "qty": 2000,
        "discount": 0.05
      },
      {
        "qty": 5000,
        "discount": 0.1
      }
    ],
    "product_details": {
      "code": "5-8",
      "lamination": "Matt",
      "uv": "Not Available",
      "foil": "Not Available",
      "die_cut": "Not Available",
      "production_time": "4 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  },
  {
    "id": "p5-9",
    "slug": "files-pvc-clip",
    "category_slug": "files",
    "name": "PVC CLIP",
    "description": "Durable PVC clips for files.",
    "subcategory": "PVC CLIP",
    "features": [
      "Available in 3 Varieties",
      "Dispatch Time : 2 Working days"
    ],
    "theme_color": "#1d4ed8",
    "base_price": 5,
    "images": [
      "/assets/Files/pcb (4).png"
    ],
    "sizes": [
      {
        "id": "standard",
        "label": "Standard",
        "multiplier": 1
      }
    ],
    "paper_types": [
      {
        "id": "standard",
        "label": "Standard PVC",
        "price": 0
      }
    ],
    "color_options": [
      {
        "id": "mix",
        "label": "Mixed Colors",
        "price": 0
      }
    ],
    "finishing_options": [
      {
        "id": "foil",
        "label": "Foil Stamping",
        "price": 5
      },
      {
        "id": "die-cut",
        "label": "Custom Die Cut",
        "price": 10
      }
    ],
    "quantity_tiers": [
      {
        "qty": 1000,
        "discount": 0
      },
      {
        "qty": 2000,
        "discount": 0
      },
      {
        "qty": 4000,
        "discount": 0
      },
      {
        "qty": 6000,
        "discount": 0
      },
      {
        "qty": 8000,
        "discount": 0
      },
      {
        "qty": 10000,
        "discount": 0
      }
    ],
    "product_details": {
      "code": "5-9",
      "lamination": "Not Available",
      "uv": "Not Available",
      "foil": "Available",
      "die_cut": "Available",
      "production_time": "2 days"
    },
    "delivery_days": 3,
    "shipping_cost": 99,
    "express_extra": 150
  }
];
