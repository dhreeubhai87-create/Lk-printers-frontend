import { format } from "date-fns";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { apiRequest } from "@/lib/api-client";

export type OrderStatus = "Under Process" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  options: any;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;

  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerPAN?: string;
  customerGSTIN?: string;

  items: OrderItem[];

  totalAmount: number;

  status: OrderStatus;

  invoiceUrl?: string;

  artworkUrl?: string;

  artworkFileName?: string;
}

const STORAGE_KEY = "lk-printer-orders";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://lk-printers-backend-zzox.onrender.com";

export const getOrders = (): Order[] => {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved);
  } catch (e) {
    console.error("Error parsing orders:", e);
    return [];
  }
};

export const saveOrder = async (
  order: Order,
  email?: string,
  phone?: string,
  artworkUrl?: string,
  artworkFileName?: string
): Promise<boolean> => {
  let finalEmail = email || order.customerEmail || "";
  let finalPhone = phone || order.customerPhone || "";
  let finalName = order.customerName;
  let finalPan = (order as any).customerPAN || "";
  let finalGstin = (order as any).customerGSTIN || "";
  let finalAddress = (order as any).customerAddress || (order as any).address || "";

  try {
    const saved = localStorage.getItem("lk-printer-profile") || localStorage.getItem("lk-user-profile");
    if (saved) {
      const p = JSON.parse(saved);
      const isInvalid = !finalName || finalName.toLowerCase() === "guest customer" || finalName.toLowerCase() === "not selected" || finalName.toLowerCase() === "undefined";
      if (isInvalid) finalName = p.name || p.yourName || p.businessName || "Guest Customer";
      if (!finalEmail) finalEmail = p.email || "";
      if (!finalPhone) finalPhone = p.phone || p.whatsappNo || "";
      if (!finalPan) finalPan = p.pan || p.panNumber || "";
      if (!finalGstin) finalGstin = p.gstin || p.gstNumber || "";
      if (!finalAddress) finalAddress = p.address || p.fullAddress || (p.city ? [p.address, p.city, p.district, p.state, p.pinCode].filter(Boolean).join(", ") : "") || "";
    }
  } catch (e) { }

  order.customerName = finalName;
  order.customerEmail = finalEmail;
  order.customerPhone = finalPhone;
  (order as any).customerPAN = finalPan;
  (order as any).customerGSTIN = finalGstin;
  (order as any).customerAddress = finalAddress;

  // Save to local storage
  const existing = getOrders();
  const updated = [order, ...existing.filter(o => o.id !== order.id)];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  // Save to API (Non-blocking so order completion always succeeds)
  const token = localStorage.getItem("lk-auth-token");
  if (token) {
    try {
      await apiSaveOrder(order, finalEmail, finalPhone, artworkUrl, artworkFileName);
    } catch (err) {
      console.warn("API Order save failed in background, local order saved successfully:", err);
    }
  }
  return true;
};

export const apiSaveOrder = async (
  order: Order,
  email?: string,
  phone?: string,
  artworkUrl?: string,
  artworkFileName?: string
): Promise<boolean> => {
  try {
    const token = localStorage.getItem("lk-auth-token");

    if (!token) {
      throw new Error("Please login again");
    }

    const response = await apiRequest(
      "/api/orders",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          orderNumber: order.orderNumber,

          customerName: order.customerName,

          customerEmail: email || order.customerEmail || "",

          customerPhone: phone || order.customerPhone || "",

          customerAddress: (order as any).customerAddress || (order as any).address || "",

          customerPAN: (order as any).customerPAN || (order as any).pan || "",

          customerGSTIN: (order as any).customerGSTIN || (order as any).gstin || "",

          items: order.items,

          totalAmount: order.totalAmount,

          status: order.status,

          date: order.date,

          artworkUrl: artworkUrl || "",

          artworkFileName: artworkFileName || ""
        })
      }
    );

    return !!response;

  } catch (error) {
    console.error(
      "API Order save failed:",
      error
    );

    return false;
  }
};

const handleAuthRedirect = (status: number) => {
  if (status === 401 || status === 403) {
    localStorage.removeItem("lk-admin-token");
    localStorage.removeItem("lk-admin-profile");
    if (typeof window !== "undefined") {
      window.location.href = "/admin/login";
    }
  }
};
export const apiUploadArtwork = async (
  file: File
): Promise<{
  url: string;
  fileName: string;
  originalName: string;
}> => {
  const token = localStorage.getItem("lk-auth-token");

  if (!token) {
    throw new Error("Please login again");
  }

  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/upload/artwork`,
    {
      method: "POST",

      headers: {
        Authorization: `Bearer ${token}`
      },

      body: formData
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Artwork upload failed"
    );
  }

  return {
    url: data.response.url,
    fileName: data.response.fileName,
    originalName: data.response.originalName
  };
};
export const apiGetAllOrders = async (): Promise<any[]> => {
  try {
    const token = localStorage.getItem("lk-admin-token");
    const data = await apiRequest<{ response?: any[] }>("/api/orders", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    const remote = data.response || [];
    const local = getOrders();
    if (remote.length === 0 && local.length === 0) {
      initDemoOrders();
      return getOrders();
    }
    if (remote.length === 0) {
      return local;
    }
    return remote;
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (status === 401 || status === 403) {
      handleAuthRedirect(status);
    }
    console.error("API Get all orders failed, returning local storage orders:", e);
    const local = getOrders();
    if (local.length === 0) {
      initDemoOrders();
      return getOrders();
    }
    return local;
  }
};

export const apiUpdateOrder = async (id: string, updateData: any): Promise<boolean> => {
  try {
    const token = localStorage.getItem("lk-admin-token");
    await apiRequest(`/api/orders/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(updateData)
    });
    // Update local storage if present
    const local = getOrders();
    const updated = local.map(o => (o.id === id || (o as any)._id === id) ? { ...o, ...updateData } : o);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (status === 401 || status === 403) {
      handleAuthRedirect(status);
    }
    console.error("API Update order failed, updating local storage:", e);
    const local = getOrders();
    const updated = local.map(o => (o.id === id || (o as any)._id === id) ? { ...o, ...updateData } : o);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
  }
};

export const apiDeleteOrder = async (id: string): Promise<boolean> => {
  try {
    const token = localStorage.getItem("lk-admin-token");
    await apiRequest(`/api/orders/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    const local = getOrders();
    const updated = local.filter(o => o.id !== id && (o as any)._id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (status === 401 || status === 403) {
      handleAuthRedirect(status);
    }
    console.error("API Delete order failed, deleting from local storage:", e);
    const local = getOrders();
    const updated = local.filter(o => o.id !== id && (o as any)._id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
  }
};

export const createOrderFromCart = (items: OrderItem[], total: number): Order => {
  const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

  let name = items[0]?.options?.orderName || "Guest Customer";
  let email = "";
  let phone = "";
  let address = "";
  let pan = "";
  let gstin = "";

  try {
    const saved = localStorage.getItem("lk-printer-profile") || localStorage.getItem("lk-user-profile");
    if (saved) {
      const p = JSON.parse(saved);
      const isInvalidName = !name || name.toLowerCase() === "guest customer" || name.toLowerCase() === "not selected" || name.toLowerCase() === "undefined";
      if (isInvalidName && (p.name || p.yourName || p.businessName)) {
        name = p.name || p.yourName || p.businessName;
      }
      if (p.email) email = p.email;
      if (p.phone || p.whatsappNo) phone = p.phone || p.whatsappNo;
      if (p.address || p.fullAddress) {
        address = p.address || p.fullAddress;
      } else if (p.city || p.state || p.pinCode) {
        address = [p.address, p.city, p.district, p.state, p.pinCode].filter(Boolean).join(", ");
      }
      if (p.pan || p.panNumber) pan = p.pan || p.panNumber;
      if (p.gstin || p.gstNumber) gstin = p.gstin || p.gstNumber;
    }
  } catch (e) { }

  return {
    id: crypto.randomUUID(),
    orderNumber,
    date: format(new Date(), "dd MMM yyyy, hh:mm a"),
    customerName: name,
    customerEmail: email,
    customerPhone: phone,
    customerAddress: address,
    customerPAN: pan,
    customerGSTIN: gstin,
    items,
    totalAmount: total,
    status: "Confirmed",
    invoiceUrl: "#", // Mock PDF link
  };
};
export const apiGetAllUsers = async (): Promise<any[]> => {
  try {
    const token = localStorage.getItem("lk-admin-token");

    const data = await apiRequest<{ users?: any[]; response?: any[] }>("/api/user/users", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return data.users || data.response || [];
  } catch (e) {
    const status = (e as { status?: number }).status;

    if (status === 401 || status === 403) {
      handleAuthRedirect(status);
    }

    console.error("Failed to load users:", e);
    return [];
  }
};

export const initDemoOrders = () => {
  const orders = getOrders();
  if (orders.length === 0) {
  }
};

const pdfSafeText = (value: unknown): string => {
  return String(value ?? "")
    .replace(/₹/g, "Rs. ")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x20-\x7E]/g, "");
};

export const generateInvoicePDF = async (order: any): Promise<Uint8Array> => {
  const pdfDoc = await PDFDocument.create();
  // Standard A4 dimensions: [595.28, 841.89]
  const page = pdfDoc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const drawTextInBox = (text: string, x: number, y: number, size: number, fontRef = font, colorRef = rgb(0, 0, 0)) => {
    const safeStr = pdfSafeText(text);
    page.drawText(safeStr, { x, y, size, font: fontRef, color: colorRef });
  };

  // Outer Border Box
  const marginX = 30;
  const marginY = 30;
  const boxWidth = width - (marginX * 2); // 535.28
  const boxHeight = height - (marginY * 2); // 781.89
  const boxTop = height - marginY; // 811.89
  const boxBottom = marginY; // 30

  // 1. Outer Frame Border
  page.drawRectangle({
    x: marginX,
    y: boxBottom,
    width: boxWidth,
    height: boxHeight,
    borderWidth: 1.2,
    borderColor: rgb(0, 0, 0)
  });

  // Top GSTIN & Original Copy Header Line
  const headerTopBarY = boxTop - 20;
  page.drawLine({
    start: { x: marginX, y: headerTopBarY },
    end: { x: marginX + boxWidth, y: headerTopBarY },
    thickness: 0.8,
    color: rgb(0, 0, 0)
  });

  // Top Left: GSTIN
  drawTextInBox("GSTIN : 08BUAPSS028P1ZZ", marginX + 8, headerTopBarY + 5, 8.5, boldFont);
  // Top Right: Original Copy
  drawTextInBox("Original Copy", marginX + boxWidth - 75, headerTopBarY + 5, 8.5, italicFont);

  // Center Header Content
  let headerY = headerTopBarY - 14;

  const titleText = "TAX INVOICE";
  const titleWidth = boldFont.widthOfTextAtSize(titleText, 11);
  drawTextInBox(titleText, marginX + (boxWidth - titleWidth) / 2, headerY, 11, boldFont);
  headerY -= 16;

  const companyText = "L.K.PRINTERS";
  const companyWidth = boldFont.widthOfTextAtSize(companyText, 16);
  drawTextInBox(companyText, marginX + (boxWidth - companyWidth) / 2, headerY, 16, boldFont);
  headerY -= 13;

  const addr1 = "Inside Sojati Gate,, Shri Ram Market,";
  const addr1Width = font.widthOfTextAtSize(addr1, 8.5);
  drawTextInBox(addr1, marginX + (boxWidth - addr1Width) / 2, headerY, 8.5, font);
  headerY -= 11;

  const addr2 = "Jodhpur-342001(Raj.), Ph. 9799332288, 9351777177";
  const addr2Width = font.widthOfTextAtSize(addr2, 8.5);
  drawTextInBox(addr2, marginX + (boxWidth - addr2Width) / 2, headerY, 8.5, font);
  headerY -= 11;

  const panText = "PAN : BUAPSS028P";
  const panWidth = boldFont.widthOfTextAtSize(panText, 8.5);
  drawTextInBox(panText, marginX + (boxWidth - panWidth) / 2, headerY, 8.5, boldFont);
  headerY -= 11;

  const contactText = "Tel. : 0291-2433777  email : pramodsolankhi2@gmail.com";
  const contactWidth = italicFont.widthOfTextAtSize(contactText, 8);
  drawTextInBox(contactText, marginX + (boxWidth - contactWidth) / 2, headerY, 8, italicFont);

  // Horizontal line separating Header Box from Party Details
  const partyHeaderY = headerTopBarY - 95;
  page.drawLine({
    start: { x: marginX, y: partyHeaderY },
    end: { x: marginX + boxWidth, y: partyHeaderY },
    thickness: 1,
    color: rgb(0, 0, 0)
  });

  // Section 2: Party Details & Invoice Details (2 Columns)
  const partyBoxBottomY = partyHeaderY - 105;
  const midX = marginX + 275;

  // Vertical line splitting Left (Party) and Right (Invoice info)
  page.drawLine({
    start: { x: midX, y: partyBoxBottomY },
    end: { x: midX, y: partyHeaderY },
    thickness: 1,
    color: rgb(0, 0, 0)
  });

  // Horizontal line at bottom of Party Details box
  page.drawLine({
    start: { x: marginX, y: partyBoxBottomY },
    end: { x: marginX + boxWidth, y: partyBoxBottomY },
    thickness: 1,
    color: rgb(0, 0, 0)
  });

  // Populate Left Column (Party Details)
  let pY = partyHeaderY - 14;

  let savedP: any = {};
  try {
    const s = localStorage.getItem("lk-printer-profile") || localStorage.getItem("lk-user-profile");
    if (s) savedP = JSON.parse(s);
  } catch (e) { }

  const getSafeStr = (val: any) => {
    if (typeof val !== 'string') return "";
    const t = val.trim();
    const tLow = t.toLowerCase();
    if (tLow === "undefined" || tLow === "null" || tLow === "not selected" || tLow === "guest customer" || tLow === "loading...") return "";
    return t;
  };
  const contactName = getSafeStr(order.customerName) || getSafeStr(order.customerProfile?.name) || getSafeStr(order.profile?.name) || getSafeStr(savedP.name) || getSafeStr(savedP.username) || getSafeStr(savedP.yourName) || "Retail Customer";
  const businessName = getSafeStr(order.customerProfile?.businessName) || getSafeStr(order.profile?.businessName) || getSafeStr(savedP.businessName) || getSafeStr(order.company) || getSafeStr(savedP.company);
  
  let primaryName = businessName ? businessName : contactName;
  let secondaryName = (businessName && contactName && businessName !== contactName) ? contactName : "";

  drawTextInBox(`Party Details :  ${primaryName}`, marginX + 6, pY, 9, boldFont);
  pY -= 14;

  if (secondaryName && secondaryName !== "Retail Customer" && secondaryName !== "Customer" && secondaryName !== "Guest Customer") {
      drawTextInBox(`Contact Person:  ${secondaryName}`, marginX + 6, pY, 8.5, font);
      pY -= 13;
  }

  const partyPan = order.customerPAN || order.pan || order.panNumber || order.profile?.pan || order.profile?.panNumber || savedP.pan || savedP.panNumber || "-";
  drawTextInBox(`Party PAN       : ${partyPan}`, marginX + 6, pY, 8.5, font);
  pY -= 13;

  const partyEmail = order.customerEmail || order.email || order.profile?.email || savedP.email || "-";
  drawTextInBox(`Party E-Mail ID  : ${partyEmail}`, marginX + 6, pY, 8.5, font);
  pY -= 13;

  const partyMobile = order.customerPhone || order.phone || order.profile?.phone || order.profile?.whatsappNo || savedP.phone || savedP.whatsappNo || savedP.phoneNumber || "-";
  drawTextInBox(`Party Mobile No  : ${partyMobile}`, marginX + 6, pY, 8.5, font);
  pY -= 13;

  const partyGstin = order.customerGSTIN || order.gstin || order.gstNumber || order.profile?.gstin || order.profile?.gstNumber || savedP.gstin || savedP.gstNumber || savedP.gstTax || "-";
  drawTextInBox(`GSTIN / UIN       : ${partyGstin}`, marginX + 6, pY, 8.5, font);
  pY -= 13;

  let partyAddress = order.customerAddress || order.fullAddress || order.address || order.profile?.address || order.profile?.fullAddress || order.customerProfile?.address || order.customerProfile?.fullAddress || savedP.address || savedP.fullAddress || savedP.deliveryAddress || "";
  if (!partyAddress && (savedP.city || savedP.state || savedP.pinCode)) {
    partyAddress = [savedP.address, savedP.city, savedP.district, savedP.state, savedP.pinCode].filter(Boolean).join(", ");
  }
  if (!partyAddress) {
    partyAddress = "-";
  }

  const addrLabel = "Delivery Address";
  drawTextInBox(`${addrLabel}   : `, marginX + 6, pY, 8.5, font);
  
  // Wrap address properly to fit within party box
  const maxLineChars = 34;
  if (partyAddress.length <= maxLineChars) {
    drawTextInBox(partyAddress, marginX + 90, pY, 8, font);
  } else {
    const words = partyAddress.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      if ((cur + (cur ? " " : "") + w).length <= maxLineChars) {
        cur += (cur ? " " : "") + w;
      } else {
        if (cur) lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);

    lines.slice(0, 2).forEach((line, idx) => {
      drawTextInBox(line, marginX + 90, pY - (idx * 10), 8, font);
    });
  }

  // Populate Right Column (Invoice Details)
  let iY = partyHeaderY - 14;
  const invNo = order.orderNumber || order.id || `LKP-${Date.now().toString().slice(-6)}`;
  drawTextInBox(`Invoice No.`, midX + 8, iY, 8.5, font);
  drawTextInBox(`: ${invNo}`, midX + 90, iY, 8.5, boldFont);
  iY -= 14;

  const customerId = order.customerId || order.customerProfile?._id || savedP._id || savedP.id;
  if (customerId) {
    drawTextInBox(`Customer ID`, midX + 8, iY, 8.5, font);
    drawTextInBox(`: CUST-${customerId.toString().slice(-6).toUpperCase()}`, midX + 90, iY, 8.5, boldFont);
    iY -= 14;
  }

  const invDate = order.date || new Date().toLocaleDateString("en-IN");
  drawTextInBox(`Dated`, midX + 8, iY, 8.5, font);
  drawTextInBox(`: ${invDate}`, midX + 90, iY, 8.5, font);
  iY -= 14;

  drawTextInBox(`Place of Supply`, midX + 8, iY, 8.5, font);
  drawTextInBox(`: Rajasthan (08)`, midX + 90, iY, 8.5, font);
  iY -= 14;

  drawTextInBox(`Reverse Charge`, midX + 8, iY, 8.5, font);
  drawTextInBox(`: N`, midX + 90, iY, 8.5, font);


  // Section 3: Goods & Services Table
  const tableHeaderTopY = partyBoxBottomY;
  const tableHeaderHeight = 22;
  const tableHeaderBottomY = tableHeaderTopY - tableHeaderHeight;

  // Table header bottom horizontal line
  page.drawLine({
    start: { x: marginX, y: tableHeaderBottomY },
    end: { x: marginX + boxWidth, y: tableHeaderBottomY },
    thickness: 1,
    color: rgb(0, 0, 0)
  });

  const colX = [
    30,   // 0: S.N. start
    55,   // 1: Desc start
    220,  // 2: HSN start
    265,  // 3: Qty start
    310,  // 4: Price start
    355,  // 5: CGST Rate start
    387,  // 6: CGST Amt start
    430,  // 7: SGST Rate start
    462,  // 8: SGST Amt start
    505,  // 9: Amount start
    marginX + boxWidth // 10: End (565.28)
  ];

  // Draw Header Labels
  const thY = tableHeaderTopY - 14;
  drawTextInBox("S.N.", colX[0] + 3, thY, 8, boldFont);
  drawTextInBox("Description of Goods", colX[1] + 4, thY, 8, boldFont);
  drawTextInBox("HSN/SAC", colX[2] + 2, thY + 4, 7, boldFont);
  drawTextInBox("Code", colX[2] + 7, thY - 4, 7, boldFont);
  drawTextInBox("Qty. Unit", colX[3] + 3, thY, 7.5, boldFont);
  drawTextInBox("Price", colX[4] + 8, thY, 7.5, boldFont);
  drawTextInBox("CGST", colX[5] + 4, thY + 4, 7, boldFont);
  drawTextInBox("Rate", colX[5] + 4, thY - 4, 7, boldFont);
  drawTextInBox("CGST", colX[6] + 6, thY + 4, 7, boldFont);
  drawTextInBox("Amount", colX[6] + 2, thY - 4, 7, boldFont);
  drawTextInBox("SGST", colX[7] + 4, thY + 4, 7, boldFont);
  drawTextInBox("Rate", colX[7] + 4, thY - 4, 7, boldFont);
  drawTextInBox("SGST", colX[8] + 6, thY + 4, 7, boldFont);
  drawTextInBox("Amount", colX[8] + 2, thY - 4, 7, boldFont);
  drawTextInBox("Amount(Rs.)", colX[9] + 3, thY, 7.5, boldFont);

  // Table Grid Bottom Limit (where table ends and Grand Total starts)
  const grandTotalTopY = 240;

  // Draw Vertical Grid Lines for Table
  for (let c = 1; c < colX.length - 1; c++) {
    page.drawLine({
      start: { x: colX[c], y: grandTotalTopY },
      end: { x: colX[c], y: tableHeaderTopY },
      thickness: 0.8,
      color: rgb(0, 0, 0)
    });
  }

  // Populate Item Rows inside Table
  let rowY = tableHeaderBottomY - 14;
  let itemsList: any[] = [];
  if (order.items && Array.isArray(order.items) && order.items.length > 0) {
    itemsList = order.items;
  } else {
    itemsList = [{
      name: order.productName || order.name || "Printing & Stationery Services",
      price: order.totalAmount || order.price || 0,
      quantity: order.quantity || 1,
      options: order.options || {}
    }];
  }

  let totalTaxableAll = 0;
  let totalCgstAll = 0;
  let totalSgstAll = 0;
  let grandTotalAll = 0;

  itemsList.forEach((item, index) => {
    if (rowY < grandTotalTopY + 20) return;

    const itemQty = item.quantity || 1;
    const itemTotalPrice = (item.price || 0);
    const itemTaxable = itemTotalPrice / 1.18;
    const itemCgst = itemTaxable * 0.09;
    const itemSgst = itemTaxable * 0.09;
    const unitPriceBeforeTax = itemTaxable / itemQty;

    totalTaxableAll += itemTaxable;
    totalCgstAll += itemCgst;
    totalSgstAll += itemSgst;
    grandTotalAll += itemTotalPrice;

    // Col 0: S.N.
    drawTextInBox(String(index + 1), colX[0] + 6, rowY, 8, font);

    // Col 1: Description of Goods (Clean product name only)
    drawTextInBox(item.name || "Printed Item", colX[1] + 4, rowY, 8.5, boldFont);

    let currentY = rowY - 10;
    const optionsArr = item.options && typeof item.options === 'object'
      ? Object.entries(item.options)
          .filter(([k, v]) => v && k !== 'detectedFields' && typeof v !== 'object')
          .map(([k, v]) => {
            const key = k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();
            return `${key}: ${v}`;
          })
      : [];

    if (optionsArr.length > 0) {
      const optText = optionsArr.join(' | ');
      let optLines: string[] = [];
      const words = optText.split(' ');
      let currentLine = '';
      for (const word of words) {
        if (font.widthOfTextAtSize(currentLine + word, 7) > 155) {
          if (currentLine) optLines.push(currentLine.trim());
          currentLine = word + ' ';
        } else {
          currentLine += word + ' ';
        }
      }
      if (currentLine) optLines.push(currentLine.trim());

      optLines.forEach((line) => {
        drawTextInBox(line, colX[1] + 4, currentY, 7, font);
        currentY -= 9;
      });
    }

    // Col 2: HSN
    drawTextInBox("4911", colX[2] + 6, rowY, 8, font);

    // Col 3: Qty Unit
    drawTextInBox(`${itemQty} Pcs`, colX[3] + 4, rowY, 8, font);

    const formatUnitPrice = (rate: number) => {
      if (!rate || isNaN(rate)) return "0.00";
      const str3 = rate.toFixed(3);
      if (rate < 10 && !str3.endsWith("0")) {
        return str3;
      }
      return rate.toFixed(2);
    };

    // Col 4: Price
    drawTextInBox(formatUnitPrice(unitPriceBeforeTax), colX[4] + 4, rowY, 8, font);

    // Col 5: CGST Rate
    drawTextInBox("9%", colX[5] + 8, rowY, 8, font);

    // Col 6: CGST Amt
    drawTextInBox(itemCgst.toFixed(2), colX[6] + 4, rowY, 8, font);

    // Col 7: SGST Rate
    drawTextInBox("9%", colX[7] + 8, rowY, 8, font);

    // Col 8: SGST Amt
    drawTextInBox(itemSgst.toFixed(2), colX[8] + 4, rowY, 8, font);

    // Col 9: Amount
    drawTextInBox(itemTotalPrice.toFixed(2), colX[9] + 6, rowY, 8.5, boldFont);

    const rowHeight = Math.max(20, rowY - currentY + 5);
    rowY -= rowHeight;
  });

  if (order.totalAmount && Math.abs(order.totalAmount - grandTotalAll) > 0.01) {
    grandTotalAll = order.totalAmount;
    totalTaxableAll = grandTotalAll / 1.18;
    totalCgstAll = totalTaxableAll * 0.09;
    totalSgstAll = totalTaxableAll * 0.09;
  }

  // Horizontal line separating Table from Grand Total
  page.drawLine({
    start: { x: marginX, y: grandTotalTopY },
    end: { x: marginX + boxWidth, y: grandTotalTopY },
    thickness: 1,
    color: rgb(0, 0, 0)
  });


  // Section 4: Grand Total Row Box
  const grandTotalBottomY = 215;

  drawTextInBox("Grand Total", colX[1] + 120, grandTotalTopY - 17, 10, boldFont);

  page.drawRectangle({
    x: colX[9],
    y: grandTotalBottomY,
    width: colX[10] - colX[9],
    height: grandTotalTopY - grandTotalBottomY,
    borderWidth: 0.8,
    borderColor: rgb(0, 0, 0)
  });

  drawTextInBox(`Rs. ${grandTotalAll.toFixed(2)}`, colX[9] + 4, grandTotalBottomY + 7, 10, boldFont);

  page.drawLine({
    start: { x: marginX, y: grandTotalBottomY },
    end: { x: marginX + boxWidth, y: grandTotalBottomY },
    thickness: 1,
    color: rgb(0, 0, 0)
  });


  // Section 5: Tax Breakdown Table
  const taxBreakdownBottomY = 155;
  let tY = grandTotalBottomY - 14;

  drawTextInBox("Tax Rate", marginX + 8, tY, 8, boldFont);
  drawTextInBox("Taxable Amt", marginX + 75, tY, 8, boldFont);
  drawTextInBox("CGST Amt", marginX + 160, tY, 8, boldFont);
  drawTextInBox("SGST Amt", marginX + 240, tY, 8, boldFont);
  drawTextInBox("Total Tax", marginX + 320, tY, 8, boldFont);

  page.drawLine({
    start: { x: marginX, y: tY - 4 },
    end: { x: marginX + boxWidth, y: tY - 4 },
    thickness: 0.5,
    color: rgb(0, 0, 0)
  });

  tY -= 16;
  const totalTaxAll = totalCgstAll + totalSgstAll;
  drawTextInBox("18%", marginX + 8, tY, 8.5, font);
  drawTextInBox(`Rs. ${totalTaxableAll.toFixed(2)}`, marginX + 75, tY, 8.5, font);
  drawTextInBox(`Rs. ${totalCgstAll.toFixed(2)}`, marginX + 160, tY, 8.5, font);
  drawTextInBox(`Rs. ${totalSgstAll.toFixed(2)}`, marginX + 240, tY, 8.5, font);
  drawTextInBox(`Rs. ${totalTaxAll.toFixed(2)}`, marginX + 320, tY, 8.5, boldFont);

  page.drawLine({
    start: { x: marginX, y: taxBreakdownBottomY },
    end: { x: marginX + boxWidth, y: taxBreakdownBottomY },
    thickness: 1,
    color: rgb(0, 0, 0)
  });


  // Section 6: Footer (Terms & Conditions + Authorised Signatory)
  page.drawLine({
    start: { x: midX, y: boxBottom },
    end: { x: midX, y: taxBreakdownBottomY },
    thickness: 1,
    color: rgb(0, 0, 0)
  });

  let termsY = taxBreakdownBottomY - 14;
  drawTextInBox("Terms & Conditions", marginX + 6, termsY, 8.5, boldFont);
  termsY -= 13;
  drawTextInBox("E & O.E.", marginX + 6, termsY, 8, boldFont);
  termsY -= 13;
  drawTextInBox("1. Goods once sold will not be taken back.", marginX + 6, termsY, 7.5, font);
  termsY -= 12;
  drawTextInBox("2. Interest @ 18% p.a. will be charged if the payment", marginX + 6, termsY, 7.5, font);
  termsY -= 11;
  drawTextInBox("   is not made with in the stipulated time.", marginX + 6, termsY, 7.5, font);
  termsY -= 12;
  drawTextInBox("3. Subject to 'Jodhpur' Jurisdiction only.", marginX + 6, termsY, 7.5, font);

  const rightMarginX = marginX + boxWidth - 12;
  const sigY = taxBreakdownBottomY - 14;

  // Left side: Receiver's Signature
  drawTextInBox("Receiver's Signature :", midX + 8, sigY, 8.5, boldFont);

  // Right side signatory column center
  const signatoryCenterX = rightMarginX - 45;

  // Right side: For L.K.PRINTERS (centered above stamp)
  const forLkText = "For L.K.PRINTERS";
  const forLkWidth = boldFont.widthOfTextAtSize(forLkText, 9);
  drawTextInBox(forLkText, signatoryCenterX - (forLkWidth / 2), sigY, 9, boldFont);

  // Right side: Authorised Signatory (centered below stamp)
  const authText = "Authorised Signatory";
  const authWidth = boldFont.widthOfTextAtSize(authText, 9);
  const authY = boxBottom + 8;
  drawTextInBox(authText, signatoryCenterX - (authWidth / 2), authY, 9, boldFont);

  // --- Stamp & Signature: Embed /stamp.png or /D.png with fallback ---
  const stampWidth = 78;
  const stampHeight = 78;
  const stampCenterX = signatoryCenterX;
  const stampX = stampCenterX - (stampWidth / 2);
  const stampY = boxBottom + 18;

  let stampEmbedded = false;
  const stampSources = ["/stamp.png", "/D.png", "/D%20.png"];
  for (const src of stampSources) {
    try {
      const stampRes = await fetch(src);
      if (stampRes.ok) {
        const stampBytes = await stampRes.arrayBuffer();
        let stampImage;
        try {
          stampImage = await pdfDoc.embedPng(stampBytes);
        } catch {
          stampImage = await pdfDoc.embedJpg(stampBytes);
        }
        if (stampImage) {
          page.drawImage(stampImage, {
            x: stampX,
            y: stampY,
            width: stampWidth,
            height: stampHeight,
            opacity: 1.0,
          });
          stampEmbedded = true;
          break;
        }
      }
    } catch {
      // try next source
    }
  }

  if (!stampEmbedded) {
    console.warn("Could not embed stamp image in PDF, drawing vector stamp");
    const stampCX = stampCenterX;
    const stampCY = stampY + (stampHeight / 2);
    const stampR  = 34;

    page.drawEllipse({ x: stampCX, y: stampCY, xScale: stampR, yScale: stampR, borderWidth: 2.2, borderColor: rgb(0.357, 0.176, 0.557), color: rgb(1,1,1) });
    page.drawEllipse({ x: stampCX, y: stampCY, xScale: stampR - 5, yScale: stampR - 5, borderWidth: 0.8, borderColor: rgb(0.357, 0.176, 0.557), color: rgb(1,1,1) });

    const topText = "L.K. PRINTING UDHYOG";
    const totalTopAngle = Math.PI * 0.78;
    const startTopAngle = Math.PI + (Math.PI - totalTopAngle) / 2;
    const textR = stampR - 8;
    topText.split("").forEach((ch, i) => {
      const angle = startTopAngle + (i / (topText.length - 1)) * totalTopAngle;
      const cx = stampCX + textR * Math.cos(angle);
      const cy = stampCY + textR * Math.sin(angle);
      page.drawText(ch, { x: cx - 2.5, y: cy - 3, size: 5.5, font: boldFont, color: rgb(0.357, 0.176, 0.557) });
    });

    const botText = "★ JODHPUR ★";
    const totalBotAngle = Math.PI * 0.65;
    const startBotAngle = -(totalBotAngle / 2);
    botText.split("").forEach((ch, i) => {
      const angle = startBotAngle + (i / (botText.length - 1)) * totalBotAngle;
      const cx = stampCX + textR * Math.cos(angle);
      const cy = stampCY + textR * Math.sin(angle);
      page.drawText(ch, { x: cx - 2.5, y: cy - 3, size: 5.5, font: boldFont, color: rgb(0.357, 0.176, 0.557) });
    });
  }

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
};

export const apiGetMyOrders = async (): Promise<Order[]> => {
  const localOrders = getOrders();
  try {
    const token = localStorage.getItem("lk-auth-token");

    if (!token) {
      return localOrders;
    }

    const data = await apiRequest<{ response?: any[] }>(
      "/api/orders/my-orders",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const remoteOrders: Order[] = (data.response || []).map((order: any) => ({
      id: order._id || order.id,
      orderNumber: order.orderNumber,
      date: order.date,
      customerName: order.customerName,
      customerEmail: order.customerEmail || "",
      customerPhone: order.customerPhone || "",
      customerPAN: order.customerPAN || order.pan || "",
      customerGSTIN: order.customerGSTIN || order.gstin || "",
      items: order.items || [],
      totalAmount: order.totalAmount,
      status: order.status,
      invoiceUrl: order.invoiceUrl,
      artworkUrl: order.artworkUrl || "",
      artworkFileName: order.artworkFileName || ""
    }));

    // Merge remote + local orders, prioritizing remote while retaining local orders
    const combined: Order[] = [...remoteOrders];
    for (const local of localOrders) {
      if (!combined.some(o => o.orderNumber === local.orderNumber || o.id === local.id)) {
        combined.push(local);
      }
    }

    return combined.length > 0 ? combined : localOrders;
  } catch (error) {
    console.error("Failed to load my orders from API, using local storage:", error);
    return localOrders;
  }
};