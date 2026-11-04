import React from "react";
import type { Product } from "@/lib/types";

// Visiting Cards
import { Gsm500Customizer } from "./visiting-cards/gsm500-customizer";
import {
  Velvet800GsmCustomizer,
  Matt800GsmCustomizer,
  CraftSheet800GsmCustomizer,
  Texture800GsmCustomizer,
} from "./visiting-cards/gsm800-customizers";
import {
  NT180MicronCustomizer,
  NT800MicronCustomizer,
} from "./visiting-cards/nt-pvc-customizers";
import {
  MattUVRegularCustomizer,
  RegularGlossCustomizer,
  GlossCoatedCustomizer,
  RegularGlossSmallCustomizer,
  RegularWithoutSmallCustomizer,
  MattLaminationCustomizer,
  MattTextureCustomizer,
  GlossTextureCustomizer,
  WithoutLaminationCustomizer,
} from "./visiting-cards/regular-customizers";
import { MetalCardCustomizer } from "./visiting-cards/metal-card-customizer";
import { GenericVisitingCardCustomizer } from "./visiting-cards/generic-visiting-card-customizer";

// Garments Tags
import {
  GlossCoatedTagCustomizer,
  MattLaminationTagCustomizer,
  MattUVTagCustomizer,
  GarmentTagCustomizer,
  ThreadCustomizer,
  PVCClipCustomizer,
} from "./garments-tags/garments-tags-customizers";

// Files & Folders
import { FilesCustomizer } from "./files/files-customizer";

// Letterheads
import {
  LetterheadCustomizer,
  DeoPaperCustomizer,
  TexturePaperCustomizer,
} from "./letter-heads/letterhead-customizers";

// Envelopes
import { EnvelopeCustomizer } from "./envelopes/envelope-customizer";

// Digital Printing
import { DigitalPaperPrintingCustomizer } from "./digital-printing/digital-printing-customizer";

// ATM Pouches
import { ATMPouchCustomizer } from "./atm-pouches/atm-pouch-customizer";

// Bill Books
import { BillBookCustomizer } from "./bill-books/bill-book-customizer";

// Stickers & Labels
import {
  StickerCustomizer,
  GummingCustomizer,
} from "./stickers-labels/stickers-customizer";

// Pens
import { PenCustomizer } from "./pens/pen-customizer";

// Pamphlets & Posters
import {
  PamphletPosterCustomizer,
  TargetCustomizer,
  PamphletCustomizer,
  PosterCustomizer,
} from "./pamphlets-posters/pamphlets-posters-customizers";

// Shared Fallback Renderer for general products
import { DefaultProductCustomizer } from "./shared/default-customizer";

interface CustomizerRegistryProps {
  product: Product;
}

export function CustomizerRegistry({ product }: CustomizerRegistryProps) {
  // 1. Visiting Cards 500 GSM
  if (product.slug === "500-gsm-velvet") {
    return <Gsm500Customizer key={product.id} product={product} type="velvet" />;
  }
  if (product.slug === "500-gsm-matt") {
    return <Gsm500Customizer key={product.id} product={product} type="matt" />;
  }
  if (product.slug === "500-gsm-drip-off") {
    return <Gsm500Customizer key={product.id} product={product} type="drip-off" />;
  }

  // 2. Visiting Cards 800 GSM
  if (product.slug === "800-gsm-velvet") {
    return <Velvet800GsmCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "800-gsm-matt") {
    return <Matt800GsmCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "800-gsm-craft-paper") {
    return <CraftSheet800GsmCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "800-gsm-texture") {
    return <Texture800GsmCustomizer key={product.id} product={product} />;
  }

  // 3. NT PVC Cards
  if (product.slug === "nt-pvc-180-micron") {
    return <NT180MicronCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "nt-pvc-800-micron") {
    return <NT800MicronCustomizer key={product.id} product={product} />;
  }

  // 4. Metal Cards
  if (
    product.slug === "metal-card-gold" ||
    product.slug === "metal-card-silver" ||
    product.slug === "metal-card-black" ||
    product.slug.startsWith("metal-card-")
  ) {
    return <MetalCardCustomizer key={product.id} product={product} />;
  }

  // 5. Regular Visiting Cards
  if (product.slug === "regular-matt-uv") {
    return <MattUVRegularCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "regular-gloss") {
    return <RegularGlossCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "regular-gloss-small") {
    return <RegularGlossSmallCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "regular-without-small") {
    return <RegularWithoutSmallCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "regular-gloss-coated") {
    return <GlossCoatedCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "regular-without") {
    return <WithoutLaminationCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "regular-matt") {
    return <MattLaminationCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "regular-matt-texture") {
    return <MattTextureCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "regular-gloss-texture") {
    return <GlossTextureCustomizer key={product.id} product={product} />;
  }

  // 6. Posters & Pamphlets
  if (product.slug === "posters-15x20" || product.slug.startsWith("posters-")) {
    return <PosterCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "pamphlets-70gsm" || product.slug.startsWith("pamphlets-")) {
    return <PamphletCustomizer key={product.id} product={product} />;
  }

  // 7. Files & PVC Clip
  if (product.slug === "files-pvc-clip") {
    return <PVCClipCustomizer key={product.id} product={product} />;
  }
  if (
    product.slug.startsWith("presentation-files-") ||
    product.slug.startsWith("files-pvc-") ||
    product.slug.startsWith("files-sbs-") ||
    product.category_slug === "files"
  ) {
    return <FilesCustomizer key={product.id} product={product} />;
  }

  // 8. Letterheads
  if (
    product.slug === "deo-paper" ||
    product.slug === "letterheads-paper" ||
    product.slug === "letter-head-paper"
  ) {
    return <DeoPaperCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "texture-paper") {
    return <TexturePaperCustomizer key={product.id} product={product} />;
  }
  if (product.slug.startsWith("letterheads-") || product.category_slug === "letter-heads") {
    return <LetterheadCustomizer key={product.id} product={product} />;
  }

  // 9. Gumming & Stickers
  if (product.slug === "paper-gumming" || product.slug === "pvc-gumming") {
    return <GummingCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "paper-stickers" || product.category_slug === "stickers-labels") {
    return <StickerCustomizer key={product.id} product={product} />;
  }

  // 10. Digital Paper Printing
  if (product.slug === "art-paper" || product.category_slug === "digital-printing") {
    return <DigitalPaperPrintingCustomizer key={product.id} product={product} />;
  }

  // 11. Envelopes
  if (
    product.slug.startsWith("envelopes-") ||
    product.slug === "gift-envelopes" ||
    product.category_slug === "envelopes"
  ) {
    return <EnvelopeCustomizer key={product.id} product={product} />;
  }

  // 12. ATM Pouches
  if (product.slug.startsWith("atm-pouch-") || product.category_slug === "atm-pouches") {
    return <ATMPouchCustomizer key={product.id} product={product} />;
  }

  // 13. Bill Books
  if (product.slug.startsWith("a4-bill-book-") || product.category_slug === "bill-books") {
    return <BillBookCustomizer key={product.id} product={product} />;
  }

  // 14. Pens
  if (
    product.slug === "laser-printed-pen" ||
    product.slug === "single-color-pen" ||
    product.category_slug === "pens"
  ) {
    return <PenCustomizer key={product.id} product={product} />;
  }

  // 15. Shooting Targets
  if (product.slug === "pistol-target" || product.slug === "rifle-target") {
    return <TargetCustomizer key={product.id} product={product} />;
  }

  // 16. Garments Tags
  if (product.slug === "garments-tags-gloss") {
    return <GlossCoatedTagCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "garments-tags-matt") {
    return <MattLaminationTagCustomizer key={product.id} product={product} />;
  }
  if (
    product.slug === "garments-tags-matt-lamination-uv" ||
    product.slug === "garments-tags-matt-uv"
  ) {
    return <MattUVTagCustomizer key={product.id} product={product} />;
  }
  if (product.slug === "garments-tags-thread") {
    return <ThreadCustomizer key={product.id} product={product} />;
  }
  if (product.slug.startsWith("garments-tags-") || product.category_slug === "garments-tags") {
    return <GarmentTagCustomizer key={product.id} product={product} />;
  }

  // 17. Marketing & Display Categories (Brochures, ID cards, Certificates, Menus, Invitations, Calendars, Banners, Sample Files)
  if (
    product.category_slug === "brochures" ||
    product.category_slug === "id-cards" ||
    product.category_slug === "certificates" ||
    product.category_slug === "menu-cards" ||
    product.category_slug === "invitations" ||
    product.category_slug === "calendars" ||
    product.category_slug === "banners" ||
    product.category_slug === "sample-files" ||
    product.category_slug === "pamphlets-posters"
  ) {
    return <PamphletPosterCustomizer key={product.id} product={product} />;
  }

  // 18. Visiting card generic fallback
  if (product.category_slug === "visiting-cards") {
    return <GenericVisitingCardCustomizer key={product.id} product={product} />;
  }

  // 19. Default Universal Customizer
  return <DefaultProductCustomizer key={product.id} product={product} />;
}
