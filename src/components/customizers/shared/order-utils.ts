import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { apiUploadArtwork, apiSaveOrder, saveOrder, generateInvoicePDF } from "@/lib/orders";
import type { Product } from "@/lib/types";

const uint8ArrayToBase64 = (arr: Uint8Array): string => {
  let binary = "";
  const len = arr.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(arr[i]);
  }
  return typeof window !== "undefined" ? window.btoa(binary) : "";
};

const safeLocalStorageGet = (key: string): string | null => {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const showOrderSuccessModal = (orderNumber: string) => {
  if (typeof document === "undefined") return;

  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;";

  const card = document.createElement("div");
  card.style.cssText = "background:#fff;border-radius:24px;padding:32px;max-width:440px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.25);font-family:sans-serif;";

  const icon = document.createElement("div");
  icon.textContent = "✓";
  icon.style.cssText = "width:64px;height:64px;margin:0 auto 18px;border-radius:50%;background:#dcfce7;color:#16a34a;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;";

  const title = document.createElement("h2");
  title.textContent = "Order Placed Successfully!";
  title.style.cssText = "margin:0;color:#111827;font-size:24px;font-weight:700;";

  const text = document.createElement("p");
  text.textContent = "Your order has been placed and Tax Invoice PDF has been downloaded.";
  text.style.cssText = "margin:12px 0 20px;color:#6b7280;font-size:14px;line-height:1.5;";

  const numberBox = document.createElement("div");
  numberBox.style.cssText = "background:#f9fafb;border:1px solid #e5e7eb;border-radius:16px;padding:14px;margin-bottom:22px;";
  numberBox.innerHTML = `<div style="font-size:12px;color:#6b7280;margin-bottom:4px;">Order Number</div><div style="font-size:19px;font-weight:700;color:#111827;letter-spacing:0.5px;">${orderNumber}</div>`;

  const buttons = document.createElement("div");
  buttons.style.cssText = "display:flex;flex-direction:column;gap:10px;";

  const primaryRow = document.createElement("div");
  primaryRow.style.cssText = "display:flex;gap:10px;";

  const ordersBtn = document.createElement("button");
  ordersBtn.type = "button";
  ordersBtn.textContent = "View in My Orders";
  ordersBtn.style.cssText = "flex:1;border:0;background:#003366;color:#fff;border-radius:12px;padding:12px;font-weight:600;cursor:pointer;";
  ordersBtn.onclick = () => { window.location.href = "/account/orders"; };

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "Continue Shopping";
  closeBtn.style.cssText = "flex:1;border:1px solid #e5e7eb;background:#fff;color:#6b7280;border-radius:12px;padding:12px;font-weight:600;cursor:pointer;";
  closeBtn.onclick = () => overlay.remove();

  primaryRow.append(ordersBtn, closeBtn);
  buttons.append(primaryRow);
  card.append(icon, title, text, numberBox, buttons);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
};

// SHARED DIRECT ORDER / ADD-TO-CART HELPER - USED BY ALL PRODUCT CUSTOMIZERS
const createDirectOrder = async (
  product: Product,
  price: number,
  quantity: number,
  options: any,
  artworkFile?: File,
  isAddToCartOnly: boolean = false
) => {
  const toastId = toast.loading(
    isAddToCartOnly ? "Adding item to your cart..." : "Processing order and generating PDF Invoice..."
  );

  try {
    // Retrieve active session printer profile details from localStorage
    let profile: any = {
      id: "Guest / Not Registered",
      name: "Guest Customer",
      phone: "",
      email: "",
      whatsappNo: "",
      company: "",
      address: "",
      pan: "",
      gstin: ""
    };
    try {
      const savedProfile = safeLocalStorageGet("lk-printer-profile") || safeLocalStorageGet("lk-user-profile");
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        profile = {
          ...profile,
          ...parsed,
          name: parsed.name || parsed.yourName || parsed.businessName || "Guest Customer",
          email: parsed.email || "",
          phone: parsed.phone || parsed.whatsappNo || "",
          whatsappNo: parsed.whatsappNo || parsed.phone || "",
          address: parsed.address || parsed.fullAddress || "",
          pan: parsed.pan || parsed.panNumber || "",
          gstin: parsed.gstin || parsed.gstNumber || ""
        };
      }
    } catch (e) {
      console.error("Error reading printer profile:", e);
    }

    // 1. Detect Category, Product Name, Page URL, Order ID
    const category = product.category_slug || "General";
    const productName = product.name;
    const pageUrl = window.location.href;
    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const dateStr = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

    let artworkUrl = options?.artworkUrl || "";
    let artworkFileName = options?.artworkFileName || "";
    const detectedArtworkFile = artworkFile || (Array.from(document.querySelectorAll('input[type="file"]'))
      .map((input: any) => input.files?.[0])
      .find((file: File | undefined) => !!file));

    if (detectedArtworkFile && !artworkUrl) {
      try {
        const uploaded = await apiUploadArtwork(detectedArtworkFile);
        artworkUrl = uploaded.url;
        artworkFileName = uploaded.originalName;
      } catch (uploadErr) {
        console.warn("Artwork upload notice:", uploadErr);
        artworkFileName = detectedArtworkFile.name;
      }
    }

    // 2 & 3. Scan the current form dynamically
    const scannedFields: Array<{ label: string; value: string }> = [];

    // Find all input elements in the active form container
    const elements = Array.from(document.querySelectorAll("input, select, textarea"));

    elements.forEach((el: any) => {
      // Ignore buttons and submit inputs
      if (el.type === "submit" || el.type === "button") return;

      // Focus on customizer controls (avoid generic header search, theme toggle, mobile menus)
      const isCustomizerInput = el.closest(".bg-white") || el.closest("form") || el.closest("[class*='Customizer']") || el.closest(".space-y-6") || el.closest(".space-y-5");
      if (!isCustomizerInput) return;

      // Ignore hidden fields unless they represent file names
      if (el.type === "hidden" && el.name !== "file") return;

      // For radio buttons, only process the checked one
      if (el.type === "radio" && !el.checked) return;

      let labelText = "";

      // Find associated label text
      if (el.id) {
        const label = document.querySelector(`label[for="${el.id}"]`);
        if (label) labelText = label.textContent?.trim() || "";
      }

      if (!labelText) {
        const labelParent = el.closest("label");
        if (labelParent) labelText = labelParent.textContent?.trim() || "";
      }

      if (!labelText) {
        const row = el.closest(".grid") || el.closest(".flex") || el.parentElement;
        if (row) {
          const label = row.querySelector("label");
          if (label) labelText = label.textContent?.trim() || "";
        }
      }

      if (!labelText) {
        labelText = el.placeholder || el.name || el.id || "Option";
      }

      // Format/Clean label text
      labelText = labelText.replace(/[:*]/g, "").replace(/\s+/g, " ").trim();
      if (!labelText || (labelText.toLowerCase().includes("select detail") && !labelText.toLowerCase().includes("order name"))) {
        if (!labelText.toLowerCase().includes("order name")) {
          return;
        }
      }

      // Get field value
      let valText = "";
      if (el.type === "checkbox") {
        valText = el.checked ? "Yes" : "No";
      } else if (el.type === "file") {
        if (el.files && el.files.length > 0) {
          valText = Array.from(el.files).map((f: any) => f.name).join(", ");
        } else {
          // Fallback: check if there is a filename displayed near the input
          const fileSpan = el.parentElement?.parentElement?.querySelector("span");
          if (fileSpan && fileSpan.textContent && !fileSpan.textContent.includes("No file chosen")) {
            valText = fileSpan.textContent.trim();
          } else {
            valText = "No file uploaded";
          }
        }
      } else {
        valText = el.value?.trim();
      }

      if (valText === "--Select--" || !valText) {
        valText = "Not Selected";
      }

      // Prevent duplicates
      const existing = scannedFields.find(f => f.label === labelText);
      if (existing) {
        if (el.type === "radio" || el.type === "checkbox") {
          existing.value = valText;
        }
      } else {
        scannedFields.push({ label: labelText, value: valText });
      }
    });

    // Detect Sub Product (Variant)
    const subProductField = scannedFields.find(f => f.label.toLowerCase().includes("select product") || f.label.toLowerCase().includes("variant"));
    const subProduct = subProductField ? subProductField.value : (options?.variant || "Standard");

    // Add scanned fields to options metadata
    const finalOptions = {
      ...options,
      detectedFields: scannedFields
    };

    const totalAmt = Number(price.toFixed(2));

    const orderItem = {
      id: `${product.id}-${Date.now()}`,
      name: product.name,
      price: totalAmt,
      quantity,
      image: product.images?.[0] || "",
      options: finalOptions,
      artworkUrl,
      artworkFileName
    };

    // Extract scanned field inputs for party details override if user typed them in form
    const fieldMap: Record<string, string> = {};
    scannedFields.forEach(f => {
      if (f.label && f.value) {
        fieldMap[f.label.toLowerCase()] = f.value;
      }
    });

    const formPartyName = fieldMap["party name"] || fieldMap["customer name"] || fieldMap["party details"] || fieldMap["order name"] || fieldMap["name"];
    const formPartyPan = fieldMap["party pan"] || fieldMap["pan"] || fieldMap["pan number"] || fieldMap["party pan number"];
    const formGstin = fieldMap["gstin"] || fieldMap["gst number"] || fieldMap["gstin / uin"] || fieldMap["gst"] || fieldMap["tax number"];
    const formEmail = fieldMap["party email"] || fieldMap["email"] || fieldMap["email address"];
    const formPhone = fieldMap["party mobile"] || fieldMap["phone"] || fieldMap["mobile"] || fieldMap["whatsapp no"];
    const formAddress = fieldMap["party address"] || fieldMap["address"] || fieldMap["delivery address"] || fieldMap["full address"] || fieldMap["shipping address"] || fieldMap["billing address"];

    let savedP: any = {};
    try {
      const s = localStorage.getItem("lk-printer-profile") || localStorage.getItem("lk-user-profile");
      if (s) savedP = JSON.parse(s);
    } catch (e) { }

    const finalCustomerName = formPartyName || profile.name || profile.yourName || profile.businessName || savedP.name || savedP.yourName || savedP.businessName || "Guest Customer";
    const finalCustomerPan = formPartyPan || profile.pan || profile.panNumber || savedP.pan || savedP.panNumber || "";
    const finalCustomerGstin = formGstin || profile.gstin || profile.gstNumber || profile.gstTax || savedP.gstin || savedP.gstNumber || savedP.gstTax || "";
    const finalCustomerEmail = formEmail || profile.email || savedP.email || "";
    const finalCustomerPhone = formPhone || profile.phone || profile.whatsappNo || savedP.phone || savedP.whatsappNo || "";
    let finalCustomerAddress = formAddress || profile.address || profile.fullAddress || savedP.address || savedP.fullAddress || savedP.deliveryAddress || "";
    if (!finalCustomerAddress && (profile.city || savedP.city || profile.state || savedP.state)) {
      finalCustomerAddress = [profile.address || savedP.address, profile.city || savedP.city, profile.district || savedP.district, profile.state || savedP.state, profile.pinCode || savedP.pinCode].filter(Boolean).join(", ");
    }

    // 7. Generate PDF Invoice
    const fullOrderObject = {
      orderNumber,
      date: dateStr,
      customerName: finalCustomerName,
      customerEmail: finalCustomerEmail,
      customerPhone: finalCustomerPhone,
      customerAddress: finalCustomerAddress,
      customerPAN: finalCustomerPan,
      customerGSTIN: finalCustomerGstin,
      items: [{
        ...orderItem,
        price: totalAmt,  // tax-inclusive amount so PDF calculations are consistent
      }],
      totalAmount: totalAmt
    };

    const pdfBytes = await generateInvoicePDF(fullOrderObject);
    const pdfBase64 = uint8ArrayToBase64(pdfBytes);

    // 8. Upload PDF
    let pdfUrl = "";

    // Attempt local static directory upload first (100% reliable locally)
    try {
      const apiRes = await fetch("/api/upload-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfBase64, orderNumber })
      });
      const apiData = await apiRes.json();
      if (apiRes.ok && apiData.success) {
        pdfUrl = `${window.location.origin}/orders/${apiData.fileName}`;
      }
    } catch (apiErr) {
      console.error("Local PDF upload failed:", apiErr);
    }

    // Try Supabase Storage upload
    try {
      const fileBlob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const { data, error } = await supabase.storage.from("orders").upload(`${orderNumber}.pdf`, fileBlob, {
        cacheControl: "3600",
        upsert: true
      });

      if (!error) {
        const { data: urlData } = supabase.storage.from("orders").getPublicUrl(`${orderNumber}.pdf`);
        pdfUrl = urlData.publicUrl;
      }
    } catch (sbErr) {
      console.error("Supabase Storage upload failed:", sbErr);
    }

    // Ultimate Fallback: Inline base64 data URL
    if (!pdfUrl) {
      pdfUrl = `data:application/pdf;base64,${pdfBase64}`;
    }

    // Save the order directly through the backend.
    const newOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      orderNumber,
      date: dateStr,
      customerName: finalCustomerName,
      customerEmail: finalCustomerEmail,
      customerPhone: finalCustomerPhone,
      customerAddress: finalCustomerAddress,
      customerPAN: finalCustomerPan,
      customerGSTIN: finalCustomerGstin,
      items: [orderItem],
      totalAmount: totalAmt,
      status: "Confirmed",
      invoiceUrl: pdfUrl,
    };

    const saved = await saveOrder(
      newOrder as any,
      finalCustomerEmail,
      finalCustomerPhone,
      artworkUrl,
      artworkFileName
    );

    if (!saved) {
      throw new Error("Order could not be saved. Please try again.");
    }

    showOrderSuccessModal(orderNumber);
    console.log("DIRECT ORDER SUCCESS:", orderNumber);

    // Trigger PDF download automatically for the user
    try {
      const fileBlob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const downloadUrl = URL.createObjectURL(fileBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${orderNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
      console.log("PDF Invoice download triggered successfully.");
    } catch (downloadErr) {
      console.error("Auto-downloading PDF invoice failed:", downloadErr);
    }

    toast.dismiss(toastId);
    return true;

  } catch (err: any) {
    console.error("Direct order processing failed:", err);
    toast.dismiss(toastId);
    toast.error(err?.message || "Failed to place order");
    return false;
  }
};


export { safeLocalStorageGet, showOrderSuccessModal, createDirectOrder };
