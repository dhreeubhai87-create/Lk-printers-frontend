/**
 * PREMIUM RECENT ORDERS COMPONENT
 * -------------------------------
 * This component provides a professional, high-end order management interface
 * for B2B e-commerce clients. It features responsive design, real-time filtering,
 * CSV export, and detailed order modal views showing customer registration details (Name, Gmail, Phone).
 */

import { useState, useEffect } from "react";
import { formatINR } from "@/lib/pricing";
import {
  Order,
  OrderStatus,
  apiGetMyOrders,
  generateInvoicePDF
} from "@/lib/orders";
import { api, UserProfile } from "@/lib/api";
import { TaxInvoiceModal } from "@/components/tax-invoice-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Receipt,
  Download,
  Printer,
  Eye,
  Clock,
  CheckCircle2,
  Truck,
  Package,
  ChevronRight,
  Search,
  Filter,
  Mail,
  Phone,
  User
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

/**
 * StatusBadge Component
 * Renders a stylized badge based on the order status with matching icons.
 */
const StatusBadge = ({ status }: { status: OrderStatus }) => {
  switch (status) {
    case "Under Process":
      return (
        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 gap-1 font-bold">
          <Clock className="w-3 h-3" /> Under Process
        </Badge>
      );
    case "Confirmed":
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 gap-1 font-bold">
          <CheckCircle2 className="w-3 h-3" /> Confirmed
        </Badge>
      );
    case "Shipped":
      return (
        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 gap-1 font-bold">
          <Truck className="w-3 h-3" /> Shipped
        </Badge>
      );
    case "Delivered":
      return (
        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1 font-bold">
          <Package className="w-3 h-3" /> Delivered
        </Badge>
      );
    default:
      return <Badge>{status}</Badge>;
  }
};

export const RecentOrders = ({
  filterStatus = "All Orders",
  userProfile: propProfile
}: {
  filterStatus?: string;
  userProfile?: UserProfile;
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(propProfile || null);
  const [modalOrder, setModalOrder] = useState<any | null>(null);

  useEffect(() => {
    if (propProfile) {
      setProfile(propProfile);
    } else {
      const loadProfile = async () => {
        try {
          const p = await api.getProfile();
          setProfile(p);
        } catch (e) {
          console.error("Error fetching profile in RecentOrders:", e);
        }
      };
      loadProfile();
    }
  }, [propProfile]);

  // Load orders and listen for storage changes (updates when new orders are placed)
  useEffect(() => {
    const loadOrders = async () => {
      const myOrders = await apiGetMyOrders();
      setOrders(myOrders);
    };

    loadOrders();

    const handleStorage = () => {
      loadOrders();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [profile]);

  /**
   * Helper to resolve customer name, email, and phone for an order
   */
  const getCustomerDetails = (order: Order) => {
    let name = order.customerName;
    const cleanName = (typeof name === 'string' ? name.trim().toLowerCase() : "");
    const isInvalid = !cleanName || cleanName === "guest customer" || cleanName === "not selected" || cleanName === "undefined" || cleanName === "null" || cleanName === "loading...";
    if (isInvalid) {
      name = (order as any).customerProfile?.businessName || (order as any).customerProfile?.name || (order as any).profile?.name || profile?.businessName || profile?.name || profile?.username || "Guest Customer";
    }

    let email = order.customerEmail || profile?.email || "";
    let phone = order.customerPhone || profile?.phone || profile?.whatsappNo || "";
    let address = order.customerAddress || (order as any).fullAddress || (order as any).address || profile?.address || (profile as any)?.fullAddress || "";
    if (!address && (profile?.city || profile?.state || profile?.pinCode)) {
      address = [profile?.address, profile?.city, profile?.district, profile?.state, profile?.pinCode].filter(Boolean).join(", ");
    }

    return { name, email, phone, address };
  };

  /**
   * Export orders to CSV format including customer name, email, phone
   */
  const downloadCSV = () => {
    const headers = ["Order No", "Date", "Customer Name", "Email", "Phone", "Total", "Status"];
    const rows = orders.map(o => {
      const details = getCustomerDetails(o);
      return [
        o.orderNumber,
        o.date,
        details.name,
        details.email,
        details.phone,
        o.totalAmount,
        o.status
      ];
    });

    const content = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([content], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders_export_${new Date().getTime()}.csv`;
    a.click();
    toast.success("CSV Export successful!");
  };

  /**
   * Generates and triggers a direct PDF invoice download
   */
  const handleDirectDownloadPDF = async (order: Order) => {
    try {
      toast.loading("Generating Tax Invoice PDF...", { id: "pdf-toast" });
      const details = getCustomerDetails(order);
      const orderWithDetails = {
        ...order,
        customerName: details.name,
        customerEmail: details.email,
        customerPhone: details.phone,
        customerAddress: details.address || order.customerAddress || (order as any).fullAddress || (order as any).address || profile?.address || (profile as any)?.fullAddress || "",
        customerPAN: (order as any).customerPAN || (order as any).pan || (order as any).panNumber || (profile as any)?.panNumber || (profile as any)?.pan || "",
        customerGSTIN: (order as any).customerGSTIN || (order as any).gstin || (order as any).gstNumber || (profile as any)?.gstNumber || (profile as any)?.gstin || ""
      };

      const pdfBytes = await generateInvoicePDF(orderWithDetails);
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Tax_Invoice_${order.orderNumber || order.id || "LKP"}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Tax Invoice downloaded successfully!", { id: "pdf-toast" });
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Download failed. Please try again.", { id: "pdf-toast" });
    }
  };

  const handleDownloadInvoice = (order: Order) => {
    const details = getCustomerDetails(order);
    const orderWithDetails = {
      ...order,
      customerName: details.name,
      customerEmail: details.email,
      customerPhone: details.phone,
      customerAddress: details.address || order.customerAddress || (order as any).fullAddress || (order as any).address || profile?.address || (profile as any)?.fullAddress || "",
      customerPAN: (order as any).customerPAN || (order as any).pan || (order as any).panNumber || (profile as any)?.panNumber || (profile as any)?.pan || "",
      customerGSTIN: (order as any).customerGSTIN || (order as any).gstin || (order as any).gstNumber || (profile as any)?.gstNumber || (profile as any)?.gstin || ""
    };
    setModalOrder(orderWithDetails);
  };

  // Filter logic for search and status tabs
  const filteredOrders = orders.filter(o => {
    const details = getCustomerDetails(o);
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(searchLower) ||
      details.name.toLowerCase().includes(searchLower) ||
      details.email.toLowerCase().includes(searchLower) ||
      details.phone.toLowerCase().includes(searchLower);

    if (filterStatus === "Processing") {
      return matchesSearch && (o.status === "Under Process" || o.status === "Confirmed");
    }
    if (filterStatus === "Completed") {
      return matchesSearch && (o.status === "Delivered" || o.status === "Shipped");
    }
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* SEARCH AND CONTROL BAR */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by Order #, Name, Gmail or Phone..."
            className="pl-10 rounded-xl bg-gray-50/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="rounded-xl flex-1 md:flex-none border-gray-200 hover:bg-gray-50">
            <Filter className="w-4 h-4 mr-2 text-gray-500" /> Filters
          </Button>
          <Button
            variant="outline"
            className="rounded-xl flex-1 md:flex-none border-gray-200 hover:bg-gray-50 font-bold"
            onClick={downloadCSV}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block bg-white border rounded-[2rem] overflow-hidden shadow-xl shadow-gray-100">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-500">Order No.</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-500">Date</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-500">Order Name / Registration</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-500">Order Detail</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-500">Total</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-500">Status</th>
              <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-500 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredOrders.length > 0 ? filteredOrders.map((order) => {
              const details = getCustomerDetails(order);
              return (
                <tr key={order.id} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-6 py-5 font-mono text-sm font-bold text-blue-700">{order.orderNumber}</td>
                  <td className="px-6 py-5 text-sm text-gray-600">{order.date}</td>
                  <td className="px-6 py-5">
                    <div className="space-y-1">
                      <div className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{details.name}</span>
                      </div>
                      {details.email && (
                        <div className="text-xs text-gray-600 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span>{details.email}</span>
                        </div>
                      )}
                      {details.phone && (
                        <div className="text-xs text-gray-600 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{details.phone}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex -space-x-2">
                      {order.items.map((item, i) => (
                        <div key={i} title={item.name} className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 overflow-hidden shadow-sm">
                          <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-5 font-bold text-primary">{formatINR(order.totalAmount)}</td>
                  <td className="px-6 py-5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* 1. ORDER SUMMARY / RECEIPT MODAL */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100" title="View Order Summary / Receipt">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl w-[95vw] max-h-[90vh] overflow-y-auto rounded-[2.5rem] p-0 border-none shadow-2xl bg-white">
                          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 md:p-8 text-white">
                            <div className="flex items-center justify-between">
                              <div>
                                <DialogTitle className="text-2xl md:text-3xl font-serif font-bold">Order Details & Receipt</DialogTitle>
                                <p className="opacity-90 text-sm mt-1 font-mono">Order Ref: {order.orderNumber}</p>
                              </div>
                              <StatusBadge status={order.status} />
                            </div>
                          </div>

                          <div className="p-6 md:p-8 space-y-6">
                            {/* CUSTOMER & ORDER OVERVIEW GRID */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-2xl bg-gray-50 border border-gray-100">
                              <div className="space-y-3">
                                <div>
                                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest block">Customer & Party Details</label>
                                  <div className="font-bold text-base text-gray-900 mt-1 flex items-center gap-1.5">
                                    <User className="w-4 h-4 text-blue-600 shrink-0" />
                                    <span>{details.name}</span>
                                  </div>
                                  {details.email && (
                                    <div className="text-xs text-gray-600 flex items-center gap-1.5 mt-1">
                                      <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                      <span>{details.email}</span>
                                    </div>
                                  )}
                                  {details.phone && (
                                    <div className="text-xs text-gray-600 flex items-center gap-1.5 mt-0.5">
                                      <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                      <span>{details.phone}</span>
                                    </div>
                                  )}
                                </div>

                                {((order as any).customerPAN || (order as any).pan || (profile as any)?.panNumber || (profile as any)?.pan) && (
                                  <div className="pt-2 border-t border-gray-200/60">
                                    <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider block">Party PAN</span>
                                    <span className="font-mono font-bold text-xs text-gray-900">
                                      {(order as any).customerPAN || (order as any).pan || (profile as any)?.panNumber || (profile as any)?.pan}
                                    </span>
                                  </div>
                                )}

                                {((order as any).customerGSTIN || (order as any).gstin || (profile as any)?.gstNumber || (profile as any)?.gstin) && (
                                  <div>
                                    <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider block">GSTIN / Tax ID</span>
                                    <span className="font-mono font-bold text-xs text-gray-900">
                                      {(order as any).customerGSTIN || (order as any).gstin || (profile as any)?.gstNumber || (profile as any)?.gstin}
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div className="space-y-3 md:border-l md:border-gray-200/60 md:pl-6">
                                <div>
                                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest block">Placement Date</label>
                                  <div className="text-sm font-semibold text-gray-800 mt-1">{order.date}</div>
                                </div>

                                <div>
                                  <label className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest block">Grand Total (Incl. 18% GST)</label>
                                  <div className="text-2xl font-bold text-blue-600 mt-0.5">{formatINR(order.totalAmount)}</div>
                                </div>

                                {((order as any).customerAddress || (profile as any)?.address || (profile as any)?.fullAddress) && (
                                  <div className="pt-2 border-t border-gray-200/60">
                                    <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider block">Delivery Address</span>
                                    <p className="text-xs text-gray-700 mt-0.5 leading-relaxed">
                                      {(order as any).customerAddress || (profile as any)?.address || (profile as any)?.fullAddress}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* COMPLETE PRODUCT SPECIFICATIONS BREAKDOWN */}
                            <div className="border rounded-2xl overflow-hidden bg-white shadow-sm">
                              <div className="bg-gray-100/70 px-5 py-3 text-xs font-bold uppercase tracking-wider text-gray-700 border-b flex items-center justify-between">
                                <span>Product & Custom Specifications</span>
                                <span className="text-[11px] text-muted-foreground font-normal">{order.items?.length || 1} Item(s)</span>
                              </div>

                              <div className="divide-y divide-gray-100">
                                {order.items && order.items.map((item, i) => (
                                  <div key={i} className="p-5 space-y-3">
                                    <div className="flex gap-4 items-start justify-between">
                                      <div className="flex gap-3.5 items-center">
                                        <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl border object-cover shadow-sm shrink-0" />
                                        <div>
                                          <h4 className="font-bold text-base text-gray-900">{item.name}</h4>
                                          <p className="text-xs font-semibold text-muted-foreground mt-0.5">Quantity: <strong className="text-foreground">{item.quantity} Pcs</strong></p>
                                        </div>
                                      </div>
                                      <div className="font-bold text-lg text-primary text-right">{formatINR(item.price)}</div>
                                    </div>

                                    {/* All Custom Options List */}
                                    {item.options && typeof item.options === 'object' && Object.keys(item.options).length > 0 && (
                                      <div className="pt-2 border-t border-gray-50">
                                        <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wider mb-2">Customizations & Options:</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                          {Object.entries(item.options)
                                            .filter(([k, v]) => v && k !== 'detectedFields' && typeof v !== 'object')
                                            .map(([key, val], idx) => (
                                              <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-gray-50/80 border border-gray-100">
                                                <span className="text-muted-foreground capitalize font-medium">{key.replace(/([A-Z])/g, ' $1')}:</span>
                                                <span className="font-semibold text-gray-900 text-right">{String(val)}</span>
                                              </div>
                                            ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* ARTWORK ATTACHMENT */}
                            {order.artworkUrl ? (
                              <div className="p-4 rounded-2xl border border-blue-100 bg-blue-50/50 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                                    <FileText className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-gray-900">Print Artwork Uploaded</p>
                                    <p className="text-[11px] text-muted-foreground truncate max-w-xs">{order.artworkFileName || "Design file attached"}</p>
                                  </div>
                                </div>
                                <a
                                  href={order.artworkUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-bold text-xs shadow-sm transition-all active:scale-95"
                                >
                                  <Eye className="w-3.5 h-3.5" /> View Artwork
                                </a>
                              </div>
                            ) : (
                              <div className="p-3 rounded-xl border border-gray-100 bg-gray-50 text-xs text-muted-foreground text-center">
                                No custom artwork file attached to this order.
                              </div>
                            )}

                            {/* FOOTER ACTIONS */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t">
                              <Button
                                className="h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-md active:scale-95"
                                onClick={() => toast.info(`Tracking Order: ${order.orderNumber}`, {
                                  description: "Your shipment is in transit. Expected delivery in 2-3 business days."
                                })}
                              >
                                <Truck className="w-4 h-4 mr-2" /> Track Shipment
                              </Button>

                              <Button
                                variant="outline"
                                className="h-12 rounded-xl border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold transition-all shadow-sm active:scale-95"
                                onClick={() => handleDownloadInvoice(order)}
                              >
                                <Receipt className="w-4 h-4 mr-2 text-amber-600" /> GST Tax Invoice
                              </Button>

                              <Button
                                className="h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-md active:scale-95"
                                onClick={() => handleDirectDownloadPDF(order)}
                              >
                                <Download className="w-4 h-4 mr-2" /> Download PDF
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {/* 2. AUTHENTIC GST TAX INVOICE BILL MODAL */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-9 h-9 rounded-full bg-amber-50 text-amber-700 hover:bg-amber-100 transition-all border border-amber-100 shadow-sm"
                        title="View Authentic GST Tax Invoice (Bill Book)"
                        onClick={() => handleDownloadInvoice(order)}
                      >
                        <Receipt className="w-4 h-4" />
                      </Button>

                      {/* 3. DIRECT DOWNLOAD PDF INVOICE */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-all border border-emerald-100 shadow-sm"
                        title="Direct Download PDF Tax Invoice"
                        onClick={() => handleDirectDownloadPDF(order)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan={7} className="px-6 py-20 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Search className="w-10 h-10 text-muted-foreground opacity-20" />
                    <div className="text-lg font-bold text-gray-400">No matching orders found</div>
                    <p className="text-sm text-gray-400">Adjust your filters or search terms.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* RESPONSIVE MOBILE VIEW (CARDS) */}
      <div className="md:hidden space-y-4">
        {filteredOrders.length > 0 ? filteredOrders.map((order) => {
          const details = getCustomerDetails(order);
          return (
            <div key={order.id} className="bg-white border rounded-3xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="font-mono text-sm font-bold text-blue-700">{order.orderNumber}</div>
                  <div className="text-[11px] text-muted-foreground font-medium uppercase tracking-widest">{order.date}</div>
                </div>
                <StatusBadge status={order.status} />
              </div>

              {/* Customer Registration Details for mobile */}
              <div className="bg-gray-50/80 rounded-2xl p-3 space-y-1 border text-xs">
                <div className="font-bold text-gray-900 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{details.name}</span>
                </div>
                {details.email && (
                  <div className="text-gray-600 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{details.email}</span>
                  </div>
                )}
                {details.phone && (
                  <div className="text-gray-600 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{details.phone}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 py-2 border-y border-gray-50">
                <div className="flex -space-x-3">
                  {order.items.slice(0, 3).map((item, i) => (
                    <img key={i} src={item.image} className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover" />
                  ))}
                </div>
                <div className="flex-1">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Order Amount</div>
                  <div className="font-bold text-lg text-primary">{formatINR(order.totalAmount)}</div>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 rounded-xl h-10 border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 font-bold text-xs"
                  onClick={() => handleDownloadInvoice(order)}
                >
                  <Receipt className="w-4 h-4 mr-1.5" /> GST Bill
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 rounded-xl h-10 bg-emerald-600 text-white hover:bg-emerald-700 font-bold text-xs"
                  onClick={() => handleDirectDownloadPDF(order)}
                >
                  <Download className="w-4 h-4 mr-1.5" /> Download PDF
                </Button>
              </div>
            </div>
          );
        }) : (
          <div className="bg-white border rounded-3xl p-10 text-center text-gray-400 font-bold">
            No orders found.
          </div>
        )}
      </div>
      <TaxInvoiceModal
        isOpen={!!modalOrder}
        onClose={() => setModalOrder(null)}
        order={modalOrder}
      />
    </div>
  );
};
