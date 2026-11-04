import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, ShoppingBag, Users, BarChart3,
  Settings, Search, Filter, CheckCircle2, Clock,
  Download, FileText, Loader2, ArrowUpDown, Trash2, Edit2, ChevronLeft, ChevronRight, X,
  Eye, RefreshCw, Layers, ShieldCheck, Database, DollarSign, TrendingUp, PackageCheck, AlertTriangle,
  Mail, Phone, MapPin, Building, Receipt, Hash
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useMemo } from "react";
import { apiGetAllOrders, apiGetAllUsers, apiUpdateOrder, apiDeleteOrder, generateInvoicePDF, OrderStatus } from "@/lib/orders";
import { TaxInvoiceModal } from "@/components/tax-invoice-modal";
import { formatINR } from "@/lib/pricing";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

type AdminTab = "dashboard" | "orders" | "customers" | "analytics" | "settings";

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [users, setUsers] = useState<any[]>([]);


  // Pagination & Sorting States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState<"date" | "amount">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Customers Tab States
  const [customerSearch, setCustomerSearch] = useState("");
  const [viewingCustomer, setViewingCustomer] = useState<any | null>(null);

  // Detail Modal State
  const [viewingOrder, setViewingOrder] = useState<any | null>(null);

  // Edit Modal States
  const [editingOrder, setEditingOrder] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    status: "Confirmed" as OrderStatus
  });

  // Delete Confirmation State
  const [deletingOrder, setDeletingOrder] = useState<any | null>(null);
  const [taxInvoiceModalOrder, setTaxInvoiceModalOrder] = useState<any | null>(null);

  const getOrderCustomerDetails = (order: any) => {
    if (!order) return { name: "Guest Customer", email: "", phone: "", address: "" };
    let name = order.customerName;
    let email = order.customerEmail;
    let phone = order.customerPhone;

    const isGuestOrEmptyName = !name || name === "Guest Customer";
    let matchedUser: any = null;

    if (isGuestOrEmptyName || !email || !phone || (!order.customerAddress && !order.fullAddress && !order.address)) {
      matchedUser = (users || []).find((u: any) =>
        (order.userId && (u._id === order.userId || u.id === order.userId)) ||
        (order.user && (u._id === order.user || u.id === order.user)) ||
        (email && u.email && u.email.toLowerCase() === email.toLowerCase()) ||
        (name && u.username && u.username.toLowerCase() === name.toLowerCase())
      );

      if (!matchedUser) {
        if (users && users.length > 0) {
          matchedUser = users[0];
        } else {
          try {
            const saved = localStorage.getItem("lk-printer-profile");
            if (saved) {
              const p = JSON.parse(saved);
              if (p.name || p.email || p.phone) {
                matchedUser = {
                  username: p.name || p.yourName,
                  email: p.email,
                  phoneNumber: p.phone || p.whatsappNo
                };
              }
            }
          } catch (e) {}
        }
      }

      if (matchedUser) {
        if (isGuestOrEmptyName) {
          name = matchedUser.username || matchedUser.name || matchedUser.businessName || "Guest Customer";
        }
        if (!email) {
          email = matchedUser.email || "";
        }
        if (!phone) {
          phone = matchedUser.phoneNumber || matchedUser.phone || matchedUser.whatsappNo || "";
        }
      }
    }

    let address = order.customerAddress || order.fullAddress || order.address || "";
    if (!address && matchedUser) {
      address = matchedUser.fullAddress || matchedUser.address || (matchedUser.city ? [matchedUser.address, matchedUser.city, matchedUser.district, matchedUser.state, matchedUser.pinCode].filter(Boolean).join(", ") : "") || "";
    }

    return {
      name: name || "Guest Customer",
      email: email || "",
      phone: phone || "",
      address: address || ""
    };
  };

  const loadUsers = async () => {
    if (!localStorage.getItem("lk-admin-token")) return;
    try {
      const data = await apiGetAllUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const checkAdminAuth = () => {
    const adminToken = localStorage.getItem("lk-admin-token");
    const adminProfileRaw = localStorage.getItem("lk-admin-profile");

    if (!adminToken) {
      toast.error("Authentication required. Redirecting to admin console.");
      navigate({ to: "/admin/login" });
      return false;
    }

    if (adminProfileRaw) {
      try {
        const adminProfile = JSON.parse(adminProfileRaw);
        if (adminProfile.role !== "admin") {
          throw new Error("Invalid admin profile");
        }
      } catch {
        localStorage.removeItem("lk-admin-token");
        localStorage.removeItem("lk-admin-profile");
        toast.error("Admin session is invalid. Please log in again.");
        navigate({ to: "/admin/login" });
        return false;
      }
    }

    return true;
  };

  const loadOrders = async (showToast = false) => {
    if (!checkAdminAuth()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setIsRefreshing(true);
    try {
      const data = await apiGetAllOrders();
      setOrders(data);
      if (showToast) {
        toast.success("Database records synchronized!");
      }
    } catch (e) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
    loadUsers();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("lk-admin-token");
    localStorage.removeItem("lk-admin-profile");
    toast.success("Logged out successfully");
    navigate({ to: "/admin/login" });
  };

  // Quick inline status change from table
  const handleQuickStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    const success = await apiUpdateOrder(orderId, { status: newStatus });
    if (success) {
      toast.success(`Order status updated to ${newStatus}`);
      setOrders(prev => prev.map(o => (o._id === orderId || o.id === orderId) ? { ...o, status: newStatus } : o));
      if (viewingOrder && (viewingOrder._id === orderId || viewingOrder.id === orderId)) {
        setViewingOrder({ ...viewingOrder, status: newStatus });
      }
    } else {
      toast.error("Failed to update order status");
    }
  };

  const handleEditClick = (order: any) => {
    const details = getOrderCustomerDetails(order);
    setEditingOrder(order);
    setEditForm({
      customerName: details.name,
      customerEmail: details.email,
      customerPhone: details.phone,
      status: order.status
    });
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;

    const targetId = editingOrder._id || editingOrder.id;
    const success = await apiUpdateOrder(targetId, editForm);
    if (success) {
      toast.success("Order details updated successfully");
      setEditingOrder(null);
      loadOrders();
    } else {
      toast.error("Failed to update order");
    }
  };

  const handleDeleteClick = (order: any) => {
    setDeletingOrder(order);
  };

  const handleConfirmDelete = async () => {
    if (!deletingOrder) return;
    const targetId = deletingOrder._id || deletingOrder.id;
    const success = await apiDeleteOrder(targetId);
    if (success) {
      toast.success(`Order ${deletingOrder.orderNumber} deleted successfully`);
      setDeletingOrder(null);
      if (viewingOrder && (viewingOrder._id === targetId || viewingOrder.id === targetId)) {
        setViewingOrder(null);
      }
      loadOrders();
    } else {
      toast.error("Failed to delete order");
    }
  };

  const handleDirectDownloadPDF = async (order: any) => {
    try {
      toast.loading("Generating Tax Invoice PDF...", { id: "pdf-toast" });
      const details = getOrderCustomerDetails(order);
      const fullOrder = {
        ...order,
        customerName: order.customerName || details.name,
        customerEmail: order.customerEmail || details.email,
        customerPhone: order.customerPhone || details.phone,
        customerAddress: order.customerAddress || details.address || order.fullAddress || order.address || "",
        customerPAN: order.customerPAN || order.pan || order.panNumber || "",
        customerGSTIN: order.customerGSTIN || order.gstin || order.gstNumber || ""
      };

      const pdfBytes = await generateInvoicePDF(fullOrder);
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Tax_Invoice_${order.orderNumber || order.id || "LKP"}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Tax Invoice downloaded successfully!", { id: "pdf-toast" });
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Failed to generate PDF Invoice", { id: "pdf-toast" });
    }
  };

  const handleDownloadInvoice = (order: any) => {
    const details = getOrderCustomerDetails(order);
    const fullOrder = {
      ...order,
      customerName: order.customerName || details.name,
      customerEmail: order.customerEmail || details.email,
      customerPhone: order.customerPhone || details.phone,
      customerAddress: order.customerAddress || details.address || order.fullAddress || order.address || "",
      customerPAN: order.customerPAN || order.pan || order.panNumber || "",
      customerGSTIN: order.customerGSTIN || order.gstin || order.gstNumber || ""
    };
    setTaxInvoiceModalOrder(fullOrder);
  };

  const downloadAllReport = () => {
    if (orders.length === 0) {
      toast.error("No orders to export");
      return;
    }
    const headers = ["Order No", "Date", "Customer Name", "Customer Email", "Customer Phone", "Total Amount", "Status"];
    const rows = orders.map(o => {
      const details = getOrderCustomerDetails(o);
      return [
        `"${o.orderNumber}"`,
        `"${o.date}"`,
        `"${details.name}"`,
        `"${details.email || "N/A"}"`,
        `"${details.phone || "N/A"}"`,
        o.totalAmount,
        `"${o.status}"`
      ];
    });

    const content = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lk_printers_orders_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast.success("CSV report exported!");
  };

  // Status Filter options
  const statuses = ["All", "Confirmed", "Under Process", "Shipped", "Delivered", "Cancelled"];

  // Filtering for Orders
  const filteredOrders = orders.filter(o => {
    const details = getOrderCustomerDetails(o);
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      (o.orderNumber && o.orderNumber.toLowerCase().includes(searchLower)) ||
      (details.name && details.name.toLowerCase().includes(searchLower)) ||
      (details.email && details.email.toLowerCase().includes(searchLower)) ||
      (details.phone && details.phone.toLowerCase().includes(searchLower)) ||
      (o.items && o.items.some((item: any) => item.name.toLowerCase().includes(searchLower)));

    const matchesStatus = filterStatus === "All" || o.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Sorting for Orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (sortBy === "date") {
      const dateA = new Date(a.createdAt || a.date).getTime() || 0;
      const dateB = new Date(b.createdAt || b.date).getTime() || 0;
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    } else if (sortBy === "amount") {
      return sortOrder === "asc" ? a.totalAmount - b.totalAmount : b.totalAmount - a.totalAmount;
    }
    return 0;
  });

  // Pagination calculations
  const totalItems = sortedOrders.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedOrders = sortedOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSort = (field: "date" | "amount") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  // Calculations for Advanced Stats
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => o.status === "Confirmed" || o.status === "Under Process").length;
  const completedOrdersCount = orders.filter(o => o.status === "Delivered").length;
  const cancelledOrdersCount = orders.filter(o => o.status === "Cancelled").length;

  // Total Revenue calculation
  const totalRevenue = useMemo(() => {
    return orders
      .filter(o => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  }, [orders]);

  // Average Order Value
  const avgOrderValue = useMemo(() => {
    const validOrders = orders.filter(o => o.status !== "Cancelled");
    return validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;
  }, [orders, totalRevenue]);

  // Today's Orders calculation
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todaysOrdersCount = orders.filter(o => {
    const dateObj = new Date(o.createdAt || o.date);
    return dateObj >= todayStart;
  }).length;

  // Aggregate Customer Directory
  const customersList = useMemo(() => {
    const map = new Map<string, any>();
    orders.forEach(o => {
      const details = getOrderCustomerDetails(o);
      const key = (details.email || details.name || "Unknown").toLowerCase().trim();
      if (!map.has(key)) {
        map.set(key, {
          name: details.name,
          email: details.email || "N/A",
          phone: details.phone || "N/A",
          totalSpent: o.totalAmount || 0,
          ordersCount: 1,
          lastOrderDate: o.date,
          orders: [o]
        });
      } else {
        const existing = map.get(key);
        existing.totalSpent += o.totalAmount || 0;
        existing.ordersCount += 1;
        existing.orders.push(o);
      }
    });
    return Array.from(map.values());
  }, [orders, users]);

  const filteredUsers = users.filter((u: any) => {
    const username = String(u.username || u.name || "");
    const email = String(u.email || "");
    const phone = String(u.phoneNumber || u.phone || u.mobile || "");
    const q = customerSearch.toLowerCase();

    return (
      username.toLowerCase().includes(q) ||
      email.toLowerCase().includes(q) ||
      phone.toLowerCase().includes(q)
    );
  });

  const navigateToFilteredOrders = (statusFilter: string) => {
    setFilterStatus(statusFilter);
    setActiveTab("orders");
  };
const formatOrderValue = (value: any): string => {
    if (value === null || value === undefined) {
        return "";
    }

    if (typeof value === "string") {
        return value;
    }

    if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
    }

    if (Array.isArray(value)) {
        return value
            .map((item) => formatOrderValue(item))
            .filter(Boolean)
            .join(", ");
    }

    if (typeof value === "object") {
        return Object.entries(value)
            .map(([key, val]) => {
                const formatted = formatOrderValue(val);

                return formatted
                    ? `${key}: ${formatted}`
                    : "";
            })
            .filter(Boolean)
            .join(" | ");
    }

    return String(value);
};
  return (
    <div className="min-h-dvh bg-muted/20 flex flex-col font-sans">
      <SiteHeader />

      <div className="flex-1 container mx-auto px-4 md:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 space-y-2 flex-shrink-0">
            <div className="p-4 bg-card border rounded-2xl shadow-sm mb-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground font-mono">Status</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live DB
                </span>
              </div>
              <p className="text-xs font-bold truncate">LK Printers Console</p>
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs font-bold h-8 rounded-xl justify-center gap-1.5 mt-1"
                onClick={() => loadOrders(true)}
                disabled={isRefreshing}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                Refresh Records
              </Button>
            </div>

            <h2 className="px-4 text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 font-mono">Main Console</h2>

            <AdminNavLink
              icon={<LayoutDashboard className="w-4 h-4" />}
              label="Dashboard"
              active={activeTab === "dashboard"}
              onClick={() => setActiveTab("dashboard")}
            />
            <AdminNavLink
              icon={<ShoppingBag className="w-4 h-4" />}
              label="Orders"
              badge={totalOrdersCount > 0 ? String(totalOrdersCount) : undefined}
              active={activeTab === "orders"}
              onClick={() => setActiveTab("orders")}
            />
            <AdminNavLink
              icon={<Users className="w-4 h-4" />}
              label="Customers"
              badge={users.length > 0 ? String(users.length) : undefined}
              active={activeTab === "customers"}
              onClick={() => setActiveTab("customers")}
            />
            <AdminNavLink
              icon={<BarChart3 className="w-4 h-4" />}
              label="Analytics"
              active={activeTab === "analytics"}
              onClick={() => setActiveTab("analytics")}
            />
            <AdminNavLink
              icon={<Settings className="w-4 h-4" />}
              label="Settings"
              active={activeTab === "settings"}
              onClick={() => setActiveTab("settings")}
            />

            <div className="pt-4 border-t mt-4">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all text-red-600 hover:bg-red-50 hover:shadow-soft"
              >
                <X className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 space-y-8 min-w-0">
            {/* Header section */}
            <div className="flex justify-between items-end flex-wrap gap-4 bg-card border rounded-[2rem] p-6 shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="font-mono text-[10px] uppercase font-bold tracking-wider">
                    Tab: {activeTab.toUpperCase()}
                  </Badge>
                </div>
                <h1 className="text-3xl font-serif font-bold mt-1">Admin Console</h1>
                <p className="text-sm text-muted-foreground mt-0.5">Real-time database records and print order checkout management.</p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  onClick={() => loadOrders(true)}
                  variant="outline"
                  className="rounded-xl font-bold h-10 border-muted"
                  disabled={isRefreshing}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} /> Refresh
                </Button>

                <Button onClick={downloadAllReport} className="rounded-xl shadow-lg shadow-primary/20 bg-primary font-bold h-10">
                  <Download className="w-4 h-4 mr-2" /> Export CSV Report
                </Button>
              </div>
            </div>

            {/* TAB CONTENT 1: DASHBOARD */}
            {activeTab === "dashboard" && (
              <div className="space-y-8">
                {/* Premium Stats Grid - All Clickable */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <StatCard
                    label="Total Orders"
                    value={String(totalOrdersCount)}
                    sub="Overall checkouts registered"
                    color="bg-blue-500/10 text-blue-600"
                    onClick={() => navigateToFilteredOrders("All")}
                  />
                  <StatCard
                    label="Pending Processing"
                    value={String(pendingOrdersCount)}
                    sub="Confirmed & under process"
                    color="bg-amber-500/10 text-amber-600"
                    onClick={() => navigateToFilteredOrders("Under Process")}
                  />
                  <StatCard
                    label="Completed Orders"
                    value={String(completedOrdersCount)}
                    sub="Successfully delivered shipments"
                    color="bg-green-500/10 text-green-600"
                    onClick={() => navigateToFilteredOrders("Delivered")}
                  />
                  <StatCard
                    label="Cancelled Orders"
                    value={String(cancelledOrdersCount)}
                    sub="Cancelled / void transactions"
                    color="bg-rose-500/10 text-rose-600"
                    onClick={() => navigateToFilteredOrders("Cancelled")}
                  />
                  <StatCard
                    label="Total Revenue"
                    value={formatINR(totalRevenue)}
                    sub={`Avg Order: ${formatINR(avgOrderValue)}`}
                    color="bg-violet-500/10 text-violet-600"
                    onClick={() => setActiveTab("analytics")}
                  />
                </div>

                {/* Dashboard Summary Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Status Breakdown Bar */}
                  <div className="p-6 bg-card border rounded-[2rem] shadow-sm space-y-4 lg:col-span-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif font-bold text-lg">Order Status Overview</h3>
                      <Button variant="ghost" size="sm" className="text-xs font-bold text-primary" onClick={() => setActiveTab("orders")}>
                        View All Orders →
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 cursor-pointer hover:bg-blue-100/60 transition-all" onClick={() => navigateToFilteredOrders("Confirmed")}>
                        <p className="text-xs font-bold text-blue-700">Confirmed</p>
                        <p className="text-2xl font-bold font-serif text-blue-900 mt-1">
                          {orders.filter(o => o.status === "Confirmed").length}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100 cursor-pointer hover:bg-amber-100/60 transition-all" onClick={() => navigateToFilteredOrders("Under Process")}>
                        <p className="text-xs font-bold text-amber-700">Under Process</p>
                        <p className="text-2xl font-bold font-serif text-amber-900 mt-1">
                          {orders.filter(o => o.status === "Under Process").length}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100 cursor-pointer hover:bg-purple-100/60 transition-all" onClick={() => navigateToFilteredOrders("Shipped")}>
                        <p className="text-xs font-bold text-purple-700">Shipped</p>
                        <p className="text-2xl font-bold font-serif text-purple-900 mt-1">
                          {orders.filter(o => o.status === "Shipped").length}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 cursor-pointer hover:bg-emerald-100/60 transition-all" onClick={() => navigateToFilteredOrders("Delivered")}>
                        <p className="text-xs font-bold text-emerald-700">Delivered</p>
                        <p className="text-2xl font-bold font-serif text-emerald-900 mt-1">
                          {orders.filter(o => o.status === "Delivered").length}
                        </p>
                      </div>
                    </div>

                    {/* Progress Visual */}
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-xs font-bold">
                        <span>Fulfillment Success Rate</span>
                        <span>{totalOrdersCount > 0 ? Math.round((completedOrdersCount / totalOrdersCount) * 100) : 0}%</span>
                      </div>
                      <div className="w-full h-3 bg-muted rounded-full overflow-hidden flex">
                        <div className="bg-emerald-500 h-full" style={{ width: `${totalOrdersCount > 0 ? (completedOrdersCount / totalOrdersCount) * 100 : 0}%` }} />
                        <div className="bg-purple-500 h-full" style={{ width: `${totalOrdersCount > 0 ? (orders.filter(o => o.status === 'Shipped').length / totalOrdersCount) * 100 : 0}%` }} />
                        <div className="bg-amber-500 h-full" style={{ width: `${totalOrdersCount > 0 ? (pendingOrdersCount / totalOrdersCount) * 100 : 0}%` }} />
                        <div className="bg-rose-500 h-full" style={{ width: `${totalOrdersCount > 0 ? (cancelledOrdersCount / totalOrdersCount) * 100 : 0}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* System & Store Quick Info */}
                  <div className="p-6 bg-card border rounded-[2rem] shadow-sm space-y-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <ShieldCheck className="w-5 h-5 text-primary" />
                        <h3 className="font-serif font-bold text-lg">System Readiness</h3>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between py-2 border-b">
                          <span className="text-muted-foreground font-semibold">Backend Engine:</span>
                          <span className="font-bold text-emerald-600">Online & Ready</span>
                        </div>
                        <div className="flex justify-between py-2 border-b">
                          <span className="text-muted-foreground font-semibold">Unique Customers:</span>
                          <span className="font-bold">{customersList.length} Accounts</span>
                        </div>
                        <div className="flex justify-between py-2 border-b">
                          <span className="text-muted-foreground font-semibold">PDF Invoice Engine:</span>
                          <span className="font-bold text-emerald-600">Active (pdf-lib)</span>
                        </div>
                      </div>
                    </div>

                    <Button
                      onClick={() => setActiveTab("customers")}
                      variant="outline"
                      className="w-full font-bold rounded-xl h-10 mt-4"
                    >
                      <Users className="w-4 h-4 mr-2" /> View Customer Directory
                    </Button>
                  </div>
                </div>

                {/* Recent Orders Section */}
                <div className="bg-card border rounded-[2.5rem] shadow-xl overflow-hidden">
                  <div className="p-6 border-b flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-bold font-serif">Recent Order Activity</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">Latest print orders placed across the store.</p>
                    </div>
                    <Button variant="outline" size="sm" className="rounded-xl font-bold" onClick={() => setActiveTab("orders")}>
                      Manage All Orders
                    </Button>
                  </div>

                  <OrdersTable
                    orders={orders.slice(0, 5)}
                    loading={loading}
                    onViewDetails={(o) => setViewingOrder(o)}
                    onEdit={(o) => handleEditClick(o)}
                    onDelete={(o) => handleDeleteClick(o)}
                    onDownloadInvoice={(o) => handleDownloadInvoice(o)}
                    onDirectDownloadPDF={(o) => handleDirectDownloadPDF(o)}
                    onQuickStatusChange={handleQuickStatusChange}
                  />
                </div>
              </div>
            )}

            {/* TAB CONTENT 2: ORDERS */}
            {activeTab === "orders" && (
              <div className="space-y-6">
                {/* Orders Table Container */}
                <div className="bg-card border rounded-[2.5rem] shadow-xl overflow-hidden">
                  <div className="p-8 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold font-serif">Customer Order Records</h3>
                      <p className="text-xs text-muted-foreground mt-1">Manage, update, and export all customer checkout records.</p>
                    </div>

                    {/* Search & Filtering Controls */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Search Name/Order No..."
                          className="pl-10 rounded-xl bg-muted/30 border-none w-56"
                          value={searchTerm}
                          onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                          }}
                        />
                      </div>

                      <select
                        className="rounded-xl border border-muted/50 bg-background px-3 py-2 text-sm font-bold outline-none cursor-pointer"
                        value={filterStatus}
                        onChange={(e) => {
                          setFilterStatus(e.target.value);
                          setCurrentPage(1);
                        }}
                      >
                        {statuses.map(st => (
                          <option key={st} value={st}>{st === "All" ? "All Statuses" : st}</option>
                        ))}
                      </select>

                      {(searchTerm || filterStatus !== "All") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-xl font-bold text-xs"
                          onClick={() => {
                            setSearchTerm("");
                            setFilterStatus("All");
                            setCurrentPage(1);
                          }}
                        >
                          Clear Filters
                        </Button>
                      )}
                    </div>
                  </div>

                  <OrdersTable
                    orders={paginatedOrders}
                    loading={loading}
                    getOrderCustomerDetails={getOrderCustomerDetails}
                    onViewDetails={(o) => setViewingOrder(o)}
                    onEdit={(o) => handleEditClick(o)}
                    onDelete={(o) => handleDeleteClick(o)}
                    onDownloadInvoice={(o) => handleDownloadInvoice(o)}
                    onDirectDownloadPDF={(o) => handleDirectDownloadPDF(o)}
                    onQuickStatusChange={handleQuickStatusChange}
                    toggleSort={toggleSort}
                  />

                  {/* Table Footer with Pagination & Items Per Page controls */}
                  {!loading && totalItems > 0 && (
                    <div className="p-6 border-t bg-muted/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground font-bold">Records per page:</span>
                        <select
                          className="rounded-lg border bg-background px-2 py-1 text-xs font-bold outline-none cursor-pointer"
                          value={itemsPerPage}
                          onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                          }}
                        >
                          <option value={5}>5</option>
                          <option value={10}>10</option>
                          <option value={20}>20</option>
                          <option value={50}>50</option>
                        </select>
                        <span className="text-xs text-muted-foreground font-mono">
                          Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="w-8 h-8 rounded-lg"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(prev => prev - 1)}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <span className="text-xs font-bold px-3">
                          Page {currentPage} of {totalPages || 1}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="w-8 h-8 rounded-lg"
                          disabled={currentPage === totalPages || totalPages === 0}
                          onClick={() => setCurrentPage(prev => prev + 1)}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT 3: CUSTOMERS */}
            {activeTab === "customers" && (
              <div className="space-y-6">
                <div className="bg-card border rounded-[2.5rem] shadow-xl overflow-hidden">
                  <div className="p-8 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold font-serif">Customer Directory</h3>
                      <p className="text-xs text-muted-foreground mt-1">Aggregated profiles of all buyers and order placement statistics.</p>
                    </div>

                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search Customer Name/Email..."
                        className="pl-10 rounded-xl bg-muted/30 border-none w-64"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                     <thead>
  <tr className="bg-muted/30 text-muted-foreground uppercase text-[10px] font-bold tracking-widest border-b">
    <th className="px-6 py-4">Username</th>
    <th className="px-6 py-4">Contact Information</th>
    <th className="px-6 py-4">Business Name</th>
    <th className="px-6 py-4">Location</th>
    <th className="px-6 py-4">Registered On</th>
    <th className="px-6 py-4 text-right">Actions</th>
  </tr>
</thead>
                      <tbody className="divide-y">
                        {filteredUsers.length > 0 ? (
                          filteredUsers.map((user: any, idx: number) => (
                            <tr key={user._id || idx} className="hover:bg-muted/10">

                              {/* User */}
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                                    {user.username?.charAt(0).toUpperCase()}
                                  </div>

                                  <div>
                                    <p className="font-bold">{user.username}</p>

                                    <Badge variant="outline" className="text-[10px]">
{user.role || "Customer"}                                    </Badge>
                                  </div>
                                </div>
                              </td>

                              {/* Contact */}
                              <td className="px-6 py-5">
                                <p>{user.email}</p>
                                <p className="text-xs text-muted-foreground">
                                  {user.phoneNumber}
                                </p>
                              </td>

                              {/* Business */}
                              <td className="px-6 py-5">
{user.businessName || "N/A"}                              </td>

                              {/* Address */}
                              <td className="px-6 py-5">
                                {user.city}, {user.state}
                              </td>

                              {/* Registered Date */}
                              <td className="px-6 py-5">
{user.createdAt
  ? new Date(user.createdAt).toLocaleDateString()
  : "N/A"}                              </td>

                              {/* Button */}
                              <td className="px-6 py-5 text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setViewingCustomer(user)}
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                              </td>

                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="px-6 py-16 text-center">
                              <div className="font-bold text-gray-500">No customers found.</div>
                              <p className="text-xs text-gray-400 mt-1">No registered customers are available.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT 4: ANALYTICS */}
            {activeTab === "analytics" && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <AnalyticsCard title="Total Revenue" value={formatINR(totalRevenue)} icon={<DollarSign className="w-5 h-5 text-emerald-600" />} change="Gross checkouts" />
                  <AnalyticsCard title="Average Order Value" value={formatINR(avgOrderValue)} icon={<TrendingUp className="w-5 h-5 text-blue-600" />} change="Based on active checkouts" />
                  <AnalyticsCard title="Total Customers" value={String(users.length)} icon={<Users className="w-5 h-5 text-purple-600" />} change="Registered accounts" />
                  <AnalyticsCard title="Completed Fulfillment" value={`${totalOrdersCount > 0 ? Math.round((completedOrdersCount / totalOrdersCount) * 100) : 0}%`} icon={<PackageCheck className="w-5 h-5 text-violet-600" />} change={`${completedOrdersCount} orders delivered`} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Status Breakdown Chart */}
                  <div className="p-8 bg-card border rounded-[2.5rem] shadow-sm space-y-6">
                    <h3 className="font-serif font-bold text-xl">Order Status Breakdown</h3>
                    <div className="space-y-4">
                      {[
                        { label: "Delivered", count: completedOrdersCount, color: "bg-emerald-500", text: "text-emerald-700" },
                        { label: "Shipped", count: orders.filter(o => o.status === "Shipped").length, color: "bg-purple-500", text: "text-purple-700" },
                        { label: "Under Process", count: orders.filter(o => o.status === "Under Process").length, color: "bg-amber-500", text: "text-amber-700" },
                        { label: "Confirmed", count: orders.filter(o => o.status === "Confirmed").length, color: "bg-blue-500", text: "text-blue-700" },
                        { label: "Cancelled", count: cancelledOrdersCount, color: "bg-rose-500", text: "text-rose-700" },
                      ].map(item => {
                        const pct = totalOrdersCount > 0 ? Math.round((item.count / totalOrdersCount) * 100) : 0;
                        return (
                          <div key={item.label} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-bold">
                              <span className={item.text}>{item.label}</span>
                              <span>{item.count} orders ({pct}%)</span>
                            </div>
                            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                              <div className={`${item.color} h-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Revenue by Top Items Summary */}
                  <div className="p-8 bg-card border rounded-[2.5rem] shadow-sm space-y-6">
                    <h3 className="font-serif font-bold text-xl">Top Print Products Ordered</h3>
                    <div className="space-y-3">
                      {orders.length > 0 ? (
                        orders.flatMap(o => o.items || []).slice(0, 5).map((item: any, i: number) => (
                          <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-muted/20 border">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                                #{i + 1}
                              </div>
                              <div>
                                <p className="text-xs font-bold">{item.name}</p>
                                <p className="text-[10px] text-muted-foreground">Qty: {item.quantity || 1}</p>
                              </div>
                            </div>
                            <span className="font-bold text-sm text-primary">{formatINR(item.price || 0)}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-muted-foreground py-8 text-center">No items recorded yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT 5: SETTINGS */}
            {activeTab === "settings" && (
              <div className="p-8 bg-card border rounded-[2.5rem] shadow-sm space-y-6 max-w-2xl">
                <div className="space-y-1">
                  <h3 className="font-serif font-bold text-2xl">Admin & Store Settings</h3>
                  <p className="text-xs text-muted-foreground">Configure preferences and test system connections.</p>
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <div className="p-4 rounded-2xl bg-muted/20 border flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">Database Sync Mode</p>
                      <p className="text-xs text-muted-foreground">Live MongoDB + Local Storage Fallback Sync</p>
                    </div>
                    <Badge className="bg-emerald-600 text-white font-bold">Enabled</Badge>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/20 border flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">Invoice Generator</p>
                      <p className="text-xs text-muted-foreground">Automatic Client-side PDF Invoice Compilation</p>
                    </div>
                    <Badge className="bg-blue-600 text-white font-bold">PDF Engine Ready</Badge>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/20 border flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">CSV Report Exporter</p>
                      <p className="text-xs text-muted-foreground">Export full customer order history in CSV format</p>
                    </div>
                    <Badge className="bg-violet-600 text-white font-bold">Ready</Badge>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <Button onClick={() => loadOrders(true)} className="rounded-xl font-bold bg-primary">
                    <RefreshCw className="w-4 h-4 mr-2" /> Re-test API Connection
                  </Button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* VIEW ORDER DETAILS DIALOG */}
<Dialog open={!!viewingOrder} onOpenChange={() => setViewingOrder(null)}>
  <DialogContent className="max-w-6xl w-[95vw] max-h-[92vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <div className="flex justify-between items-center pr-4">
              <div>
                <DialogTitle className="text-2xl font-serif font-bold">Order Details</DialogTitle>
                <p className="text-xs text-muted-foreground mt-1">Ref: <span className="font-mono font-bold text-foreground">{viewingOrder?.orderNumber}</span></p>
              </div>
              <StatusBadge status={viewingOrder?.status} />
            </div>
          </DialogHeader>

          {viewingOrder && (() => {
            const details = getOrderCustomerDetails(viewingOrder);
            return (
              <div className="space-y-5 text-sm">

                {/* TOP: Customer + Order Summary */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                  {/* Customer Information */}
                  <div className="lg:col-span-2 p-4 rounded-2xl bg-muted/30 border">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Customer Information
                      </p>

                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
                        {viewingOrder.status}
                      </span>
                    </div>

                    <p className="font-bold text-lg">
                      {details.name}
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-xs">
                      <div>
                        <p className="text-muted-foreground">Email</p>
                        <p className="font-semibold text-foreground truncate">
                          {details.email || "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-muted-foreground">Phone</p>
                        <p className="font-semibold text-foreground">
                          {details.phone || "N/A"}
                        </p>
                      </div>

          <div>
            <p className="text-muted-foreground">Date</p>
            <p className="font-semibold text-foreground">
              {viewingOrder.date || "N/A"}
            </p>
          </div>

          <div>
            <p className="text-muted-foreground">Total</p>
            <p className="font-bold text-primary text-base">
              {formatINR(viewingOrder.totalAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Order Number */}
      <div className="p-4 rounded-2xl border bg-card flex flex-col justify-center">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Order Number
        </p>

        <p className="text-xl font-black mt-1">
          #{viewingOrder.orderNumber}
        </p>

        <p className="text-xs text-muted-foreground mt-2">
          {viewingOrder.items?.length || 0} product
          {viewingOrder.items?.length === 1 ? "" : "s"}
        </p>
      </div>
    </div>

    {/* MAIN LANDSCAPE CONTENT */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

      {/* LEFT: Product Details */}
      <div className="rounded-2xl border bg-card overflow-hidden">

        <div className="px-4 py-3 border-b bg-muted/20">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Print Items & Specifications
          </p>
        </div>

        <div className="p-4 space-y-4 max-h-[55vh] overflow-y-auto">

          {viewingOrder.items?.map((item: any, i: number) => (
            <div
              key={i}
              className="rounded-2xl border bg-background overflow-hidden"
            >

              {/* Product Header */}
              <div className="flex items-center justify-between gap-4 p-4 border-b bg-muted/20">

                <div className="min-w-0">
                  <p className="font-bold text-base truncate">
                    {item.name || "Product"}
                  </p>

                  <p className="text-xs text-muted-foreground mt-1">
                    Quantity:
                    <strong className="text-foreground ml-1">
                      {item.quantity || 1}
                    </strong>
                  </p>
                </div>

                <p className="text-lg font-black text-primary whitespace-nowrap">
                  {formatINR(item.price)}
                </p>
              </div>

              {/* Product Options */}
              {item.options &&
                Object.entries(item.options).some(
                  ([, value]) => Boolean(formatOrderValue(value))
                ) && (
                  <div className="p-4">

                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
                      Specifications
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">

                      {Object.entries(item.options).map(
                        ([key, value]) => {
                          const formattedValue =
                            formatOrderValue(value);

                          if (!formattedValue) return null;

                          return (
                            <div
                              key={key}
                              className="flex flex-col py-2 border-b last:border-b"
                            >
                              <span className="text-[10px] uppercase font-bold tracking-wide text-muted-foreground">
                                {key}
                              </span>

                              <span className="text-xs font-semibold text-foreground break-words mt-1">
                                {formattedValue}
                              </span>
                            </div>
                          );
                        }
                      )}

                    </div>
                  </div>
                )}
            </div>
          ))}

        </div>
      </div>

      {/* RIGHT: Artwork */}
      <div className="rounded-2xl border bg-card overflow-hidden">

        <div className="px-4 py-3 border-b bg-muted/20 flex items-center justify-between">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Customer Artwork
            </p>

            <p className="text-xs font-semibold mt-1">
              {viewingOrder.artworkFileName || "No artwork uploaded"}
            </p>
          </div>

          <FileText className="w-5 h-5 text-muted-foreground" />
        </div>

        <div className="p-4">

          {viewingOrder.artworkUrl ? (
            <>

              {/* Image Preview */}
              {/\.(jpg|jpeg|png|webp|gif)$/i.test(
                viewingOrder.artworkUrl
              ) ? (
                <div className="h-[42vh] min-h-[280px] rounded-2xl border bg-muted/20 flex items-center justify-center overflow-hidden p-3">

                  <img
                    src={viewingOrder.artworkUrl}
                    alt={
                      viewingOrder.artworkFileName ||
                      "Customer artwork"
                    }
                    className="max-w-full max-h-full object-contain rounded-xl"
                  />

                </div>
              ) : (
                /* PDF / AI / CDR etc. */
                <div className="h-[42vh] min-h-[280px] rounded-2xl border bg-muted/20 flex flex-col items-center justify-center text-center p-6">

                  <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <FileText className="w-10 h-10 text-primary" />
                  </div>

                  <p className="font-bold text-base mt-4 break-all">
                    {viewingOrder.artworkFileName ||
                      "Artwork File"}
                  </p>

                  <p className="text-xs text-muted-foreground mt-2">
                    Preview is not available for this file type.
                  </p>

                </div>
              )}

              {/* Download */}
              <a
                href={viewingOrder.artworkUrl}
                download={
                  viewingOrder.artworkFileName ||
                  "artwork"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-2 w-full rounded-xl bg-black text-white px-4 py-3 text-sm font-bold hover:bg-gray-800 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Artwork
              </a>

            </>
          ) : (
            <div className="h-[42vh] min-h-[280px] rounded-2xl border bg-muted/20 flex flex-col items-center justify-center text-center">

              <FileText className="w-12 h-12 text-muted-foreground" />

              <p className="font-semibold mt-3">
                No Artwork Uploaded
              </p>

              <p className="text-xs text-muted-foreground mt-1">
                This order does not contain an artwork file.
              </p>

            </div>
          )}

        </div>
      </div>
    </div>

    {/* ACTIONS */}
    <div className="flex flex-col sm:flex-row gap-3 pt-1 border-t">

      <Button
        onClick={() =>
          handleDownloadInvoice(viewingOrder)
        }
        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl h-11"
      >
        <FileText className="w-4 h-4 mr-2" />
        Download PDF Invoice
      </Button>

      <Button
        variant="outline"
        onClick={() => {
          handleEditClick(viewingOrder);
          setViewingOrder(null);
        }}
        className="font-bold rounded-xl h-11"
      >
        <Edit2 className="w-4 h-4 mr-2" />
        Edit Order
      </Button>

    </div>
  </div>
);
})()}
        </DialogContent>
      </Dialog>

      {/* VIEW FULL CUSTOMER DETAILS DIALOG */}
      <Dialog open={viewingCustomer !== null} onOpenChange={(open) => !open && setViewingCustomer(null)}>
        <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto rounded-[2.5rem] p-6 md:p-8 border bg-card shadow-2xl space-y-6">
          {viewingCustomer && (() => {
            const custOrders = orders.filter((ord: any) => {
              const details = getOrderCustomerDetails(ord);
              const vEmail = (viewingCustomer.email || "").toLowerCase().trim();
              const vPhone = (viewingCustomer.phoneNumber || viewingCustomer.phone || "").trim();
              const vName = (viewingCustomer.username || viewingCustomer.name || "").toLowerCase().trim();

              const oEmail = (details.email || "").toLowerCase().trim();
              const oPhone = (details.phone || "").trim();
              const oName = (details.name || "").toLowerCase().trim();

              return (
                (vEmail && oEmail === vEmail) ||
                (vPhone && oPhone === vPhone) ||
                (vName && oName === vName)
              );
            });

            const custTotalSpent = custOrders.reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0);
            const custCompletedOrders = custOrders.filter((o: any) => o.status === "Delivered").length;
            const custAvgOrder = custOrders.length > 0 ? custTotalSpent / custOrders.length : 0;

            return (
              <div className="space-y-6">
                {/* HEADER */}
                <DialogHeader className="border-b pb-5">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-violet-600 text-white flex items-center justify-center font-bold text-xl shadow-md">
                        {(viewingCustomer.username || viewingCustomer.name || "C").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <DialogTitle className="text-2xl font-serif font-bold">
                            {viewingCustomer.username || viewingCustomer.name || "Customer Profile"}
                          </DialogTitle>
                          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold">
                            {viewingCustomer.role || "Customer"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
                          <span>User ID: <strong className="font-mono text-foreground">{viewingCustomer._id || "N/A"}</strong></span>
                          <span>•</span>
                          <span>Registered: <strong className="text-foreground">{viewingCustomer.createdAt ? new Date(viewingCustomer.createdAt).toLocaleDateString() : "N/A"}</strong></span>
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl font-semibold hover:bg-muted"
                      onClick={() => setViewingCustomer(null)}
                    >
                      <X className="w-4 h-4 mr-1" /> Close View
                    </Button>
                  </div>
                </DialogHeader>

                {/* STATS OVERVIEW */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                  <div className="p-4 rounded-2xl bg-muted/30 border space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-blue-600" /> Total Orders
                    </p>
                    <p className="text-xl font-bold font-serif">{custOrders.length}</p>
                    <p className="text-[10px] text-muted-foreground">{custCompletedOrders} Delivered</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/30 border space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Total Spent
                    </p>
                    <p className="text-xl font-bold font-serif text-emerald-600">{formatINR(custTotalSpent)}</p>
                    <p className="text-[10px] text-muted-foreground">Lifetime Value</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/30 border space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-violet-600" /> Avg Order Value
                    </p>
                    <p className="text-xl font-bold font-serif text-violet-600">{formatINR(custAvgOrder)}</p>
                    <p className="text-[10px] text-muted-foreground">Per order avg</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/30 border space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-amber-600" /> Business
                    </p>
                    <p className="text-sm font-bold truncate mt-1">{viewingCustomer.businessName || "Individual Customer"}</p>
                    <p className="text-[10px] text-muted-foreground truncate">GST: {viewingCustomer.gstTax || "N/A"}</p>
                  </div>
                </div>

                {/* DETAILED INFORMATION GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* LEFT: CONTACT & ACCOUNT DETAILS */}
                  <div className="p-5 rounded-2xl border bg-card space-y-4">
                    <div className="flex items-center gap-2 border-b pb-3">
                      <Users className="w-4 h-4 text-primary" />
                      <h4 className="font-bold text-sm uppercase tracking-wider text-foreground">Contact & Account Details</h4>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-start justify-between py-1 border-b border-muted/40">
                        <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                          <Mail className="w-3.5 h-3.5 text-muted-foreground" /> Email Address
                        </span>
                        <a href={`mailto:${viewingCustomer.email}`} className="font-semibold text-primary hover:underline truncate max-w-[200px]">
                          {viewingCustomer.email || "N/A"}
                        </a>
                      </div>

                      <div className="flex items-start justify-between py-1 border-b border-muted/40">
                        <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                          <Phone className="w-3.5 h-3.5 text-muted-foreground" /> Phone Number
                        </span>
                        <a href={`tel:${viewingCustomer.phoneNumber || viewingCustomer.phone}`} className="font-semibold text-foreground hover:underline">
                          {viewingCustomer.phoneNumber || viewingCustomer.phone || "N/A"}
                        </a>
                      </div>

                      <div className="flex items-start justify-between py-1 border-b border-muted/40">
                        <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                          <Building className="w-3.5 h-3.5 text-muted-foreground" /> Business Name
                        </span>
                        <span className="font-semibold text-foreground">{viewingCustomer.businessName || "N/A"}</span>
                      </div>

                      <div className="flex items-start justify-between py-1 border-b border-muted/40">
                        <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                          <Receipt className="w-3.5 h-3.5 text-muted-foreground" /> GSTIN / Tax ID
                        </span>
                        <span className="font-mono font-semibold text-foreground">{viewingCustomer.gstTax || viewingCustomer.gstin || "N/A"}</span>
                      </div>

                      <div className="flex items-start justify-between py-1">
                        <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                          <Hash className="w-3.5 h-3.5 text-muted-foreground" /> Referral Code
                        </span>
                        <span className="font-mono font-semibold text-foreground">{viewingCustomer.refCode || "None"}</span>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT: ADDRESS & LOCATION */}
                  <div className="p-5 rounded-2xl border bg-card space-y-4">
                    <div className="flex items-center gap-2 border-b pb-3">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                      <h4 className="font-bold text-sm uppercase tracking-wider text-foreground">Address & Location Info</h4>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="py-1 border-b border-muted/40">
                        <span className="text-muted-foreground font-medium block mb-1">Full Address:</span>
                        <p className="font-semibold text-foreground leading-relaxed">
                          {viewingCustomer.fullAddress || viewingCustomer.addressLine1
                            ? `${viewingCustomer.fullAddress || viewingCustomer.addressLine1} ${viewingCustomer.addressLine2 || ""}`
                            : "No detailed street address provided"}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div className="py-1 border-b border-muted/40">
                          <span className="text-muted-foreground font-medium block">City:</span>
                          <span className="font-semibold text-foreground">{viewingCustomer.city || "N/A"}</span>
                        </div>
                        <div className="py-1 border-b border-muted/40">
                          <span className="text-muted-foreground font-medium block">District:</span>
                          <span className="font-semibold text-foreground">{viewingCustomer.district || "N/A"}</span>
                        </div>
                        <div className="py-1 border-b border-muted/40">
                          <span className="text-muted-foreground font-medium block">State:</span>
                          <span className="font-semibold text-foreground">{viewingCustomer.state || "N/A"}</span>
                        </div>
                        <div className="py-1 border-b border-muted/40">
                          <span className="text-muted-foreground font-medium block">Pincode:</span>
                          <span className="font-mono font-semibold text-foreground">{viewingCustomer.pinCode || viewingCustomer.pincode || "N/A"}</span>
                        </div>
                      </div>

                      <div className="py-1 flex items-center justify-between">
                        <span className="text-muted-foreground font-medium">Country:</span>
                        <span className="font-semibold text-foreground">{viewingCustomer.Country || viewingCustomer.country || "India"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CUSTOMER ORDER HISTORY TABLE */}
                <div className="rounded-2xl border bg-card overflow-hidden space-y-3">
                  <div className="p-4 bg-muted/20 border-b flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-blue-600" /> Order History ({custOrders.length})
                      </h4>
                      <p className="text-[11px] text-muted-foreground">List of all orders placed by {viewingCustomer.username || viewingCustomer.name}</p>
                    </div>
                  </div>

                  <div className="p-4">
                    {custOrders.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead>
                            <tr className="bg-muted/30 text-muted-foreground uppercase text-[10px] font-bold tracking-widest border-b">
                              <th className="px-4 py-3">Order Ref</th>
                              <th className="px-4 py-3">Date</th>
                              <th className="px-4 py-3">Items Summary</th>
                              <th className="px-4 py-3">Amount</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {custOrders.map((ord: any) => (
                              <tr key={ord._id || ord.id} className="hover:bg-muted/10">
                                <td className="px-4 py-3 font-mono font-bold text-blue-700">
                                  {ord.orderNumber}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">
                                  {ord.date}
                                </td>
                                <td className="px-4 py-3 max-w-xs truncate">
                                  {ord.items && ord.items.length > 0
                                    ? ord.items.map((it: any) => `${it.name} (x${it.quantity || 1})`).join(", ")
                                    : "Print item(s)"}
                                </td>
                                <td className="px-4 py-3 font-bold text-primary">
                                  {formatINR(ord.totalAmount)}
                                </td>
                                <td className="px-4 py-3">
                                  <StatusBadge status={ord.status} />
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-7 text-[11px] font-bold rounded-lg"
                                      onClick={() => {
                                        setViewingCustomer(null);
                                        setViewingOrder(ord);
                                      }}
                                    >
                                      <Eye className="w-3 h-3 mr-1" /> View Order
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-7 text-[11px] font-bold rounded-lg text-emerald-600 bg-emerald-50 hover:bg-emerald-100"
                                      onClick={() => handleDownloadInvoice(ord)}
                                    >
                                      <FileText className="w-3 h-3 mr-1" /> Invoice
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="py-8 text-center space-y-2">
                        <ShoppingBag className="w-8 h-8 text-muted-foreground/40 mx-auto" />
                        <p className="font-semibold text-muted-foreground text-xs">No orders recorded for this customer yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* EDIT ORDER DIALOG */}
      <Dialog open={editingOrder !== null} onOpenChange={(open) => !open && setEditingOrder(null)}>
        <DialogContent className="max-w-md rounded-[2rem] p-8 border bg-card shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif font-bold">Modify Order Details</DialogTitle>
            <p className="text-xs text-muted-foreground mt-1">Order Ref: {editingOrder?.orderNumber}</p>
          </DialogHeader>

          <form onSubmit={handleUpdateOrder} className="space-y-4 pt-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Customer Name</label>
              <Input
                type="text"
                required
                className="rounded-xl h-11"
                value={editForm.customerName}
                onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email Address</label>
              <Input
                type="email"
                className="rounded-xl h-11"
                value={editForm.customerEmail}
                onChange={(e) => setEditForm({ ...editForm, customerEmail: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Contact Phone</label>
              <Input
                type="text"
                className="rounded-xl h-11"
                value={editForm.customerPhone}
                onChange={(e) => setEditForm({ ...editForm, customerPhone: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Order Status</label>
              <select
                className="w-full h-11 rounded-xl border bg-card px-3 font-semibold outline-none cursor-pointer"
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as OrderStatus })}
              >
                <option value="Confirmed">Confirmed</option>
                <option value="Under Process">Under Process</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-12 rounded-xl font-bold"
                onClick={() => setEditingOrder(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold"
              >
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog open={deletingOrder !== null} onOpenChange={(open) => !open && setDeletingOrder(null)}>
        <DialogContent className="max-w-md rounded-[2rem] p-8 border bg-card shadow-2xl space-y-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif font-bold text-red-600">Confirm Deletion</DialogTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Are you sure you want to permanently delete order <strong className="font-mono text-foreground">{deletingOrder?.orderNumber}</strong>?
            </p>
          </DialogHeader>

          <p className="text-xs text-red-500 bg-red-50 p-3 rounded-xl border border-red-100">
            Warning: This action cannot be undone. This will permanently remove the order record from the database.
          </p>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-12 rounded-xl font-bold"
              onClick={() => setDeletingOrder(null)}
            >
              No, Keep Order
            </Button>
            <Button
              type="button"
              className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold"
              onClick={handleConfirmDelete}
            >
              Yes, Delete Permanently
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <TaxInvoiceModal
        isOpen={!!taxInvoiceModalOrder}
        onClose={() => setTaxInvoiceModalOrder(null)}
        order={taxInvoiceModalOrder}
      />

      <SiteFooter />
    </div>
  );
}

/* REUSABLE ORDERS TABLE COMPONENT WITH DIRECT STATUS SELECTOR */
function OrdersTable({
  orders,
  loading,
  getOrderCustomerDetails,
  onViewDetails,
  onEdit,
  onDelete,
  onDownloadInvoice,
  onDirectDownloadPDF,
  onQuickStatusChange,
  toggleSort
}: {
  orders: any[];
  loading: boolean;
  getOrderCustomerDetails?: (order: any) => { name: string; email: string; phone: string };
  onViewDetails: (order: any) => void;
  onEdit: (order: any) => void;
  onDelete: (order: any) => void;
  onDownloadInvoice: (order: any) => void;
  onDirectDownloadPDF?: (order: any) => void;
  onQuickStatusChange: (orderId: string, newStatus: OrderStatus) => void;
  toggleSort?: (field: "date" | "amount") => void;
}) {
  return (
    <div className="overflow-x-auto">
      {loading ? (
        <div className="p-20 text-center flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-muted-foreground font-bold">Connecting secure database...</p>
        </div>
      ) : (
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground text-xs uppercase font-bold border-b">
            <tr>
              <th className="px-6 py-4 cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort && toggleSort("date")}>
                Order ID & Date
              </th>
              <th className="px-6 py-4">Customer Details</th>
              <th className="px-6 py-4">Items</th>
              <th className="px-6 py-4 cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort && toggleSort("amount")}>
                Amount
              </th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.length > 0 ? (
              orders.map((order) => {
                const details = getOrderCustomerDetails ? getOrderCustomerDetails(order) : {
                  name: order.customerName || "Guest Customer",
                  email: order.customerEmail || "",
                  phone: order.customerPhone || ""
                };

                return (
                  <tr key={order._id || order.id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-6 py-5">
                      <span className="font-mono font-bold text-blue-700 block">{order.orderNumber}</span>
                      <span className="text-[10px] text-muted-foreground font-mono">{order.date}</span>
                    </td>
                    <td className="px-6 py-5">
                      <div>
                        <p className="font-bold text-gray-900">{details.name}</p>
                        <p className="text-xs text-muted-foreground">{details.email || "No Email Provided"}</p>
                        <p className="text-xs text-muted-foreground">{details.phone || "No Phone Provided"}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="space-y-1">
                        {order.items && order.items.map((item: any, i: number) => (
                          <div key={i} className="text-xs font-medium">
                            {item.name} <span className="text-muted-foreground">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-5 font-bold text-primary">{formatINR(order.totalAmount)}</td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-1.5">
                        <StatusBadge status={order.status} />
                        <select
                          className="text-[11px] font-bold bg-muted/30 border border-muted-foreground/20 rounded-lg px-2 py-1 outline-none cursor-pointer hover:bg-muted/50"
                          value={order.status}
                          onChange={(e) => onQuickStatusChange(order._id || order.id, e.target.value as OrderStatus)}
                        >
                          <option value="Confirmed">Set: Confirmed</option>
                          <option value="Under Process">Set: Under Process</option>
                          <option value="Shipped">Set: Shipped</option>
                          <option value="Delivered">Set: Delivered</option>
                          <option value="Cancelled">Set: Cancelled</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* 1. View Modern Order Details */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 rounded-lg text-slate-700 bg-slate-100 hover:bg-slate-200"
                          title="View Order Details & Receipt"
                          onClick={() => onViewDetails(order)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>

                        {/* 2. View Authentic GST Tax Invoice (Bill Book) */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100"
                          title="View GST Tax Invoice (Bill Book)"
                          onClick={() => onDownloadInvoice(order)}
                        >
                          <Receipt className="w-3.5 h-3.5" />
                        </Button>

                        {/* 3. Direct PDF Download */}
                        {onDirectDownloadPDF && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 rounded-lg text-emerald-600 bg-emerald-50 hover:bg-emerald-100"
                            title="Direct Download PDF Tax Invoice"
                            onClick={() => onDirectDownloadPDF(order)}
                          >
                            <Download className="w-3.5 h-3.5" />
                          </Button>
                        )}

                        {/* 4. Edit Order */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100"
                          title="Edit Order"
                          onClick={() => onEdit(order)}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>

                        {/* 5. Delete Order */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 rounded-lg text-red-600 bg-red-50 hover:bg-red-100"
                          title="Delete Order"
                          onClick={() => onDelete(order)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="px-8 py-20 text-center text-muted-foreground font-semibold">
                  No records matching search parameters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "Under Process": "bg-amber-100 text-amber-800 border-amber-200",
    "Confirmed": "bg-blue-100 text-blue-800 border-blue-200",
    "Shipped": "bg-purple-100 text-purple-800 border-purple-200",
    "Delivered": "bg-emerald-100 text-emerald-800 border-emerald-200",
    "Cancelled": "bg-rose-100 text-rose-800 border-rose-200",
  };
  const styleClass = styles[status] || "bg-gray-100 text-gray-800 border-gray-200";

  return (
    <Badge variant="outline" className={`rounded-full px-3 py-1 gap-1.5 border font-bold text-[11px] ${styleClass}`}>
      {status}
    </Badge>
  );
}

function AdminNavLink({ icon, label, badge, active, onClick }: { icon: React.ReactNode; label: string; badge?: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-all ${active ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]' : 'hover:bg-card hover:shadow-soft text-foreground/80'
        }`}
    >
      <div className="flex items-center gap-3">
        {icon}
        {label}
      </div>
      {badge && (
        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${active ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
          }`}>
          {badge}
        </span>
      )}
    </button>
  );
}

function StatCard({ label, value, sub, color, onClick }: { label: string; value: string; sub: string; color: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className="p-5 bg-card border rounded-[2rem] shadow-soft space-y-3 cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all"
    >
      <div className={`w-10 h-10 ${color} rounded-2xl flex items-center justify-center`}>
        <BarChart3 className="w-5 h-5" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{label}</p>
        <h4 className="text-xl font-serif font-bold mt-1 truncate">{value}</h4>
        <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{sub}</p>
      </div>
    </div>
  );
}

function AnalyticsCard({ title, value, icon, change }: { title: string; value: string; icon: React.ReactNode; change: string }) {
  return (
    <div className="p-6 bg-card border rounded-[2rem] shadow-soft space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{title}</span>
        <div className="p-2 bg-muted/40 rounded-xl">{icon}</div>
      </div>
      <h3 className="text-2xl font-serif font-bold">{value}</h3>
      <p className="text-xs text-muted-foreground font-medium">{change}</p>
    </div>
  );
}
