import type { Product } from "../../types";
import { visitingCardsProducts } from "./visiting-cards";
import { garmentsTagsProducts } from "./garments-tags";
import { filesProducts } from "./files";
import { letterHeadsProducts } from "./letter-heads";
import { envelopesProducts } from "./envelopes";
import { atmPouchesProducts } from "./atm-pouches";
import { billBooksProducts } from "./bill-books";
import { stickersLabelsProducts } from "./stickers-labels";
import { pensProducts } from "./pens";
import { sampleFilesProducts } from "./sample-files";
import { digitalPrintingProducts } from "./digital-printing";
import { brochuresProducts } from "./brochures";
import { idCardsProducts } from "./id-cards";
import { certificatesProducts } from "./certificates";
import { menuCardsProducts } from "./menu-cards";
import { invitationsProducts } from "./invitations";
import { calendarsProducts } from "./calendars";
import { bannersProducts } from "./banners";
import { pamphletsPostersProducts } from "./pamphlets-posters";

export {
  visitingCardsProducts,
  garmentsTagsProducts,
  filesProducts,
  letterHeadsProducts,
  envelopesProducts,
  atmPouchesProducts,
  billBooksProducts,
  stickersLabelsProducts,
  pensProducts,
  sampleFilesProducts,
  digitalPrintingProducts,
  brochuresProducts,
  idCardsProducts,
  certificatesProducts,
  menuCardsProducts,
  invitationsProducts,
  calendarsProducts,
  bannersProducts,
  pamphletsPostersProducts,
};

export const ALL_FALLBACK_PRODUCTS: Product[] = [
  ...visitingCardsProducts,
  ...garmentsTagsProducts,
  ...filesProducts,
  ...letterHeadsProducts,
  ...envelopesProducts,
  ...atmPouchesProducts,
  ...billBooksProducts,
  ...stickersLabelsProducts,
  ...pensProducts,
  ...sampleFilesProducts,
  ...digitalPrintingProducts,
  ...brochuresProducts,
  ...idCardsProducts,
  ...certificatesProducts,
  ...menuCardsProducts,
  ...invitationsProducts,
  ...calendarsProducts,
  ...bannersProducts,
  ...pamphletsPostersProducts,
];
