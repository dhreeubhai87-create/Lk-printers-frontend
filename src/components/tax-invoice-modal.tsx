import React from "react";
import { Printer, Download, X, FileText, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateInvoicePDF } from "@/lib/orders";
import { toast } from "sonner";

interface TaxInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
}

export const TaxInvoiceModal: React.FC<TaxInvoiceModalProps> = ({ isOpen, onClose, order }) => {
  if (!isOpen || !order) return null;

  // Fallback to local profile if missing from order
  let savedProfile: any = {};
  try {
    const s = localStorage.getItem("lk-printer-profile") || localStorage.getItem("lk-user-profile");
    if (s) savedProfile = JSON.parse(s);
  } catch (e) {}

  const getSafeStr = (val: any) => {
    if (typeof val !== 'string') return "";
    const t = val.trim();
    const tLow = t.toLowerCase();
    if (tLow === "undefined" || tLow === "null" || tLow === "not selected" || tLow === "guest customer" || tLow === "loading...") return "";
    return t;
  };
  const contactName = getSafeStr(order.customerName) || getSafeStr(order.customerProfile?.name) || getSafeStr(order.profile?.name) || getSafeStr(savedProfile.name) || getSafeStr(savedProfile.username) || getSafeStr(savedProfile.yourName) || "Retail Customer";
  const businessName = getSafeStr(order.customerProfile?.businessName) || getSafeStr(order.profile?.businessName) || getSafeStr(savedProfile.businessName) || getSafeStr(order.company) || getSafeStr(savedProfile.company);
  
  let primaryName = businessName ? businessName : contactName;
  let secondaryName = (businessName && contactName && businessName !== contactName) ? contactName : "";

  const customerPan = order.customerPAN || order.pan || order.panNumber || order.profile?.pan || order.profile?.panNumber || savedProfile.pan || savedProfile.panNumber || "-";
  const customerEmail = order.customerEmail || order.email || order.profile?.email || savedProfile.email || "-";
  const customerPhone = order.customerPhone || order.phone || order.profile?.phone || order.profile?.whatsappNo || savedProfile.phone || savedProfile.whatsappNo || savedProfile.phoneNumber || "-";
  const customerGstin = order.customerGSTIN || order.gstin || order.gstNumber || order.profile?.gstin || order.profile?.gstNumber || savedProfile.gstin || savedProfile.gstNumber || savedProfile.gstTax || "-";
  const customerId = order.customerId || order.customerProfile?._id || savedProfile._id || savedProfile.id;
  
  let resolvedAddress = order.customerAddress || order.fullAddress || order.address || order.profile?.address || order.profile?.fullAddress || order.customerProfile?.address || order.customerProfile?.fullAddress || savedProfile.address || savedProfile.fullAddress || savedProfile.deliveryAddress || "";
  if (!resolvedAddress && (savedProfile.city || savedProfile.state || savedProfile.pinCode)) {
    resolvedAddress = [savedProfile.address, savedProfile.city, savedProfile.district, savedProfile.state, savedProfile.pinCode].filter(Boolean).join(", ");
  }
  const customerAddress = resolvedAddress || "-";

  const invNo = order.orderNumber || order.id || "LKP-1001";
  const invDate = order.date || new Date().toLocaleDateString("en-IN");

  const handleDownloadPDF = async () => {
    try {
      toast.loading("Generating Tax Invoice PDF...", { id: "pdf-toast" });
      const enrichedOrder = {
        ...order,
        customerName: primaryName !== "Retail Customer" ? primaryName : order.customerName,
        customerPAN: customerPan !== "-" ? customerPan : (order.customerPAN || order.pan || ""),
        customerGSTIN: customerGstin !== "-" ? customerGstin : (order.customerGSTIN || order.gstin || ""),
        customerEmail: customerEmail !== "-" ? customerEmail : (order.customerEmail || order.email || ""),
        customerPhone: customerPhone !== "-" ? customerPhone : (order.customerPhone || order.phone || ""),
        customerAddress: customerAddress !== "-" ? customerAddress : (order.customerAddress || order.fullAddress || order.address || ""),
        items: itemsList
      };

      const pdfBytes = await generateInvoicePDF(enrichedOrder);
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Tax_Invoice_${order.orderNumber || order.id || "LKP"}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Tax Invoice downloaded successfully!", { id: "pdf-toast" });
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF", { id: "pdf-toast" });
    }
  };

  const handlePrint = () => {
    window.print();
  };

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

  let totalTaxable = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let grandTotal = 0;

  const processedItems = itemsList.map((item) => {
    const qty = item.quantity || 1;
    const totPrice = item.price || 0;
    const taxable = totPrice / 1.18;
    const cgst = taxable * 0.09;
    const sgst = taxable * 0.09;
    const unitPrice = taxable / qty;

    totalTaxable += taxable;
    totalCgst += cgst;
    totalSgst += sgst;
    grandTotal += totPrice;

    return {
      name: item.name || "Printed Item",
      options: item.options,
      qty,
      unitPrice,
      cgst,
      sgst,
      totPrice
    };
  });

  if (order.totalAmount && Math.abs(order.totalAmount - grandTotal) > 0.01) {
    grandTotal = order.totalAmount;
    totalTaxable = grandTotal / 1.18;
    totalCgst = totalTaxable * 0.09;
    totalSgst = totalTaxable * 0.09;
  }

  const totalTax = totalCgst + totalSgst;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 sm:p-8 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white text-black w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-8 print:shadow-none print:m-0 print:w-full print:max-w-none">
        
        {/* Modal Action Bar (Hidden in Print) */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <Button onClick={onClose} variant="secondary" className="bg-white/10 hover:bg-white/20 text-white shrink-0 font-bold rounded-xl">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-400 shrink-0" />
              <h3 className="font-bold text-lg">Tax Invoice Preview (L.K. PRINTERS)</h3>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handlePrint} variant="outline" size="sm" className="bg-white/10 text-white hover:bg-white/20 border-white/20">
              <Printer className="w-4 h-4 mr-2" /> Print Bill
            </Button>
            <Button onClick={handleDownloadPDF} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
              <Download className="w-4 h-4 mr-2" /> Download PDF
            </Button>
            <Button onClick={onClose} variant="ghost" size="icon" className="text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Printable Tax Invoice Content */}
        <div className="p-6 md:p-8 text-black bg-white font-sans text-xs sm:text-sm leading-tight select-none">
          {/* Main Outer Box matching exact photo layout */}
          <div className="border-2 border-black p-0">
            
            {/* Top Bar: GSTIN and Original Copy */}
            <div className="border-b border-black flex justify-between items-center px-3 py-1 font-bold text-[11px]">
              <span>GSTIN : 08BUAPSS028P1ZZ</span>
              <span className="italic font-serif font-normal">Original Copy</span>
            </div>

            {/* Company Header */}
            <div className="border-b border-black text-center py-2 px-4 bg-white">
              <h2 className="font-extrabold text-base tracking-wider uppercase">TAX INVOICE</h2>
              <h1 className="font-extrabold text-2xl tracking-wide my-0.5">L.K.PRINTERS</h1>
              <p className="text-xs">Inside Sojati Gate,, Shri Ram Market,</p>
              <p className="text-xs">Jodhpur-342001(Raj.), Ph. 9799332288, 9351777177</p>
              <p className="font-bold text-xs mt-0.5">PAN : BUAPSS028P</p>
              <p className="text-[11px] italic mt-0.5">Tel. : 0291-2433777 email : pramodsolankhi2@gmail.com</p>
            </div>

            {/* Party Details & Invoice Info (2 Columns) */}
            <div className="border-b border-black grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-black">
              {/* Left Column */}
              <div className="p-2 space-y-1">
                <div className="font-bold text-xs sm:text-sm">Party Details : <span className="font-semibold">{primaryName}</span></div>
                {secondaryName && secondaryName !== "Retail Customer" && secondaryName !== "Customer" && secondaryName !== "Guest Customer" && (
                  <div className="grid grid-cols-[110px_1fr] text-xs">
                    <span className="font-medium">Contact Person</span>
                    <span>: {secondaryName}</span>
                  </div>
                )}
                <div className="grid grid-cols-[110px_1fr] text-xs">
                  <span className="font-medium">Party PAN</span>
                  <span>: {customerPan}</span>
                </div>
                <div className="grid grid-cols-[110px_1fr] text-xs">
                  <span className="font-medium">Party E-Mail ID</span>
                  <span>: {customerEmail}</span>
                </div>
                <div className="grid grid-cols-[110px_1fr] text-xs">
                  <span className="font-medium">Party Mobile No</span>
                  <span>: {customerPhone}</span>
                </div>
                <div className="grid grid-cols-[110px_1fr] text-xs">
                  <span className="font-medium">GSTIN / UIN</span>
                  <span>: {customerGstin}</span>
                </div>
                <div className="grid grid-cols-[110px_1fr] text-xs items-start">
                  <span className="font-medium">Delivery Address</span>
                  <span className="leading-snug">: {customerAddress}</span>
                </div>
              </div>

              {/* Right Column */}
              <div className="p-2 space-y-1">
                <div className="grid grid-cols-[120px_1fr] text-xs">
                  <span className="font-medium">Invoice No.</span>
                  <span className="font-bold">: {invNo}</span>
                </div>
                {customerId && (
                  <div className="grid grid-cols-[120px_1fr] text-xs">
                    <span className="font-medium">Customer ID</span>
                    <span className="font-bold">: CUST-{customerId.toString().slice(-6).toUpperCase()}</span>
                  </div>
                )}
                <div className="grid grid-cols-[120px_1fr] text-xs">
                  <span className="font-medium">Dated</span>
                  <span>: {invDate}</span>
                </div>
                <div className="grid grid-cols-[120px_1fr] text-xs">
                  <span className="font-medium">Place of Supply</span>
                  <span>: Rajasthan (08)</span>
                </div>
                <div className="grid grid-cols-[120px_1fr] text-xs">
                  <span className="font-medium">Reverse Charge</span>
                  <span>: N</span>
                </div>
              </div>
            </div>

            {/* Items Grid Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-black bg-gray-50 text-center font-bold text-[11px]">
                    <th className="border-r border-black p-1.5 w-10">S.N.</th>
                    <th className="border-r border-black p-1.5 text-left">Description of Goods</th>
                    <th className="border-r border-black p-1.5 w-16">HSN/SAC Code</th>
                    <th className="border-r border-black p-1.5 w-16">Qty. Unit</th>
                    <th className="border-r border-black p-1.5 w-16">Price</th>
                    <th className="border-r border-black p-1.5 w-12">CGST Rate</th>
                    <th className="border-r border-black p-1.5 w-16">CGST Amount</th>
                    <th className="border-r border-black p-1.5 w-12">SGST Rate</th>
                    <th className="border-r border-black p-1.5 w-16">SGST Amount</th>
                    <th className="p-1.5 w-24">Amount(₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 min-h-[220px]">
                  {processedItems.map((item, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="border-r border-black p-1.5 text-center font-medium">{idx + 1}</td>
                      <td className="border-r border-black p-1.5">
                        <div className="font-bold">{item.name}</div>
                      </td>
                      <td className="border-r border-black p-1.5 text-center">4911</td>
                      <td className="border-r border-black p-1.5 text-center">{item.qty} Pcs</td>
                      <td className="border-r border-black p-1.5 text-right">
                        ₹{item.unitPrice < 10 && !item.unitPrice.toFixed(3).endsWith("0") ? item.unitPrice.toFixed(3) : item.unitPrice.toFixed(2)}
                      </td>
                      <td className="border-r border-black p-1.5 text-center">9%</td>
                      <td className="border-r border-black p-1.5 text-right">₹{item.cgst.toFixed(2)}</td>
                      <td className="border-r border-black p-1.5 text-center">9%</td>
                      <td className="border-r border-black p-1.5 text-right">₹{item.sgst.toFixed(2)}</td>
                      <td className="p-1.5 text-right font-bold">₹{item.totPrice.toFixed(2)}</td>
                    </tr>
                  ))}
                  {/* Empty rows to mimic pre-printed bill book pad */}
                  {Array.from({ length: Math.max(0, 5 - processedItems.length) }).map((_, i) => (
                    <tr key={`empty-${i}`} className="h-8">
                      <td className="border-r border-black p-1"></td>
                      <td className="border-r border-black p-1"></td>
                      <td className="border-r border-black p-1"></td>
                      <td className="border-r border-black p-1"></td>
                      <td className="border-r border-black p-1"></td>
                      <td className="border-r border-black p-1"></td>
                      <td className="border-r border-black p-1"></td>
                      <td className="border-r border-black p-1"></td>
                      <td className="border-r border-black p-1"></td>
                      <td className="p-1"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Grand Total Bar */}
            <div className="border-t border-b border-black flex justify-between items-center px-4 py-1.5 bg-gray-50">
              <div className="font-bold text-sm">Grand Total</div>
              <div className="border border-black px-3 py-1 bg-white font-extrabold text-sm">
                ₹ {grandTotal.toFixed(2)}
              </div>
            </div>

            {/* Tax Breakdown Table */}
            <div className="border-b border-black p-2 bg-white">
              <table className="w-full max-w-lg text-left text-xs border border-gray-300">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300 font-bold">
                    <th className="p-1">Tax Rate</th>
                    <th className="p-1 text-right">Taxable Amt</th>
                    <th className="p-1 text-right">CGST Amt</th>
                    <th className="p-1 text-right">SGST Amt</th>
                    <th className="p-1 text-right">Total Tax</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-1 font-semibold">18%</td>
                    <td className="p-1 text-right">₹{totalTaxable.toFixed(2)}</td>
                    <td className="p-1 text-right">₹{totalCgst.toFixed(2)}</td>
                    <td className="p-1 text-right">₹{totalSgst.toFixed(2)}</td>
                    <td className="p-1 text-right font-bold">₹{totalTax.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer Section: Terms & Conditions + Authorised Signatory */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-black">
              {/* Left Column: Terms */}
              <div className="p-3 text-[11px] space-y-1">
                <div className="font-bold text-xs">Terms & Conditions</div>
                <div className="font-semibold text-[10px]">E & O.E.</div>
                <ol className="list-decimal list-inside space-y-0.5 text-gray-800 text-[10.5px]">
                  <li>Goods once sold will not be taken back.</li>
                  <li>Interest @ 18% p.a. will be charged if the payment is not made within the stipulated time.</li>
                  <li>Subject to 'Jodhpur' Jurisdiction only.</li>
                </ol>
              </div>

              {/* Right Column: Signatures */}
              <div className="p-3 grid grid-cols-2 gap-2 min-h-[140px]">
                {/* Receiver's Signature */}
                <div className="flex flex-col justify-start">
                  <div className="font-bold text-xs">Receiver's Signature :</div>
                </div>

                {/* For L.K.PRINTERS & Stamp & Signatory */}
                <div className="flex flex-col items-center justify-between text-center">
                  <div className="font-bold text-xs tracking-wide">For L.K.PRINTERS</div>
                  <div className="relative flex justify-center items-center my-1">
                    <img
                      src="/stamp.png"
                      alt="L.K. Printing Udhyog Stamp & Signature"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.src.endsWith("/D.png")) {
                          target.src = "/D.png";
                        }
                      }}
                      className="w-28 h-28 object-contain select-none pointer-events-none"
                    />
                  </div>
                  <div className="font-bold text-xs">Authorised Signatory</div>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
