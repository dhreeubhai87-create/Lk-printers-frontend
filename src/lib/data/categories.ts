export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  slug: string;
  image: string;
  coming_soon: boolean;
}

export const HARDCODED_CATEGORIES: CategoryItem[] = [
  { id: "1", name: "Visiting Cards", description: "Premium visiting cards in velvet, matt, gloss, textured, PVC.", slug: "visiting-cards", image: "/assets/Visiting-cards/Vist.jpg", coming_soon: false },
  { id: "4", name: "Garments Tags", description: "Hang tags for garments and retail packaging.", slug: "garments-tags", image: "/assets/garments-tags/Tag.webp", coming_soon: false },
  { id: "5", name: "Files", description: "Doctor files, office files, and branded folders.", slug: "files", image: "/assets/Files/pvc (2).png", coming_soon: false },
  { id: "6", name: "Letter Heads", description: "A-grade letterhead printing for business communication.", slug: "letter-heads", image: "/assets/Letter head/lh.png", coming_soon: false },
  { id: "7", name: "Envelopes", description: "Custom envelopes in multiple sizes.", slug: "envelopes", image: "/assets/Envelopes/Ev.png", coming_soon: false },
  { id: "8", name: "Digital Paper Printing", description: "High-speed digital printing for documents and reports.", slug: "digital-printing", image: "/assets/Digital/Dg.webp", coming_soon: false },
  { id: "9", name: "ATM Pouches", description: "Compact printed ATM pouches and sleeves.", slug: "atm-pouches", image: "/assets/ATM/ATM (2).png", coming_soon: false },
  { id: "10", name: "Bill Books", description: "Numbered bill books and invoice pads.", slug: "bill-books", image: "/assets/Bill Book/B.webp", coming_soon: false },
  { id: "11", name: "Stickers & Labels", description: "Brand label solutions for packaging.", slug: "stickers-labels", image: "/assets/Sticker WithRound cut/stk (4).png", coming_soon: false },
  { id: "12", name: "Pens", description: "Printed pens for promotional kits.", slug: "pens", image: "/assets/Pen/pn.jpg", coming_soon: false },
  { id: "3", name: "PAMPHLET / POSTERS", description: "Promotional pamphlets, brochures and posters in various sizes.", slug: "pamphlets-posters", image: "/assets/Pamplate/Pamplate (11).png", coming_soon: false },
  { id: "16", name: "Brochures", description: "Professional multi-fold brochures for business marketing.", slug: "brochures", image: "/assets/Broucher/br.jpg", coming_soon: false },
  { id: "17", name: "ID Cards & Lanyards", description: "Corporate and school ID cards with custom lanyards.", slug: "id-cards", image: "/assets/Id/id.jpg", coming_soon: false },
  { id: "18", name: "Certificates", description: "High-quality certificates for awards and recognition.", slug: "certificates", image: "/assets/Certificate/cer.jpg", coming_soon: false },
  { id: "19", name: "Menu Cards", description: "Durable and elegant menu cards for restaurants and cafes.", slug: "menu-cards", image: "/assets/Menu/menu.jpg", coming_soon: false },
  { id: "20", name: "Wedding & Invitation Cards", description: "Premium personalized invitation cards for special events.", slug: "invitations", image: "/assets/Wedding/wedd.jpg", coming_soon: false },
  { id: "21", name: "Calendars", description: "Custom wall and table calendars for corporate gifting.", slug: "calendars", image: "/assets/Calender/cl.jpg", coming_soon: false },
  { id: "22", name: "Banners & Flex", description: "Large format outdoor banners and flex printing.", slug: "banners", image: "/assets/Banner/bnr.jpg", coming_soon: false },
  { id: "14", name: "Print Reference Kit", description: "Sample packs to compare paper quality and finishes.", slug: "sample-files", image: "/assets/Print/prf.jpg", coming_soon: false },
];
