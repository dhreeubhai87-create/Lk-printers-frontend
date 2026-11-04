export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number; // Item price (tax inclusive amount in INR)
  unitPrice?: number;
  quantity: number;
  image: string;
  options: Record<string, any>;
  artworkUrl?: string;
  artworkFileName?: string;
  detectedFields?: Array<{ label: string; value: string }>;
  specialRemark?: string;
  createdAt: string;
}

export const CART_STORAGE_KEY = "lk-printer-cart";

const notifyCartChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cart-updated"));
    window.dispatchEvent(new Event("storage"));
  }
};

export const getCart = (): CartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading cart from localStorage:", err);
    return [];
  }
};

export const saveCart = (items: CartItem[]): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    notifyCartChange();
  } catch (err) {
    console.error("Error saving cart to localStorage:", err);
  }
};

export const addToCart = (
  itemData: Omit<CartItem, "id" | "createdAt"> & { id?: string; createdAt?: string }
): CartItem => {
  const currentCart = getCart();
  const newItem: CartItem = {
    ...itemData,
    id: itemData.id || `${itemData.productId || "item"}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: itemData.createdAt || new Date().toISOString(),
  };

  const updatedCart = [newItem, ...currentCart];
  saveCart(updatedCart);
  return newItem;
};

export const removeFromCart = (id: string): CartItem[] => {
  const currentCart = getCart();
  const updatedCart = currentCart.filter((item) => item.id !== id);
  saveCart(updatedCart);
  return updatedCart;
};

export const updateCartQuantity = (id: string, newQuantity: number): CartItem[] => {
  const currentCart = getCart();
  if (newQuantity <= 0) {
    return removeFromCart(id);
  }

  const updatedCart = currentCart.map((item) => {
    if (item.id === id) {
      const oldQty = item.quantity || 1;
      const unitRate = item.price / oldQty;
      return {
        ...item,
        quantity: newQuantity,
        price: Math.round(unitRate * newQuantity),
      };
    }
    return item;
  });

  saveCart(updatedCart);
  return updatedCart;
};

export const clearCart = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CART_STORAGE_KEY);
  notifyCartChange();
};

export const getCartTotals = (items: CartItem[]) => {
  const totalAmount = items.reduce((acc, item) => acc + (Number(item.price) || 0), 0);
  const taxableAmount = totalAmount / 1.18;
  const totalGst = totalAmount - taxableAmount;
  const cgst = totalGst / 2;
  const sgst = totalGst / 2;

  return {
    totalItems: items.length,
    totalQuantity: items.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0),
    taxableAmount: Math.round(taxableAmount * 100) / 100,
    cgst: Math.round(cgst * 100) / 100,
    sgst: Math.round(sgst * 100) / 100,
    totalGst: Math.round(totalGst * 100) / 100,
    grandTotal: Math.round(totalAmount),
  };
};
