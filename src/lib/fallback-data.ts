import type { Product } from "./types";
import { HARDCODED_CATEGORIES, type CategoryItem } from "./data/categories";
import { ALL_FALLBACK_PRODUCTS } from "./data/products";

export { HARDCODED_CATEGORIES, type CategoryItem };
export const FALLBACK_PRODUCTS: Product[] = ALL_FALLBACK_PRODUCTS;
export default FALLBACK_PRODUCTS;