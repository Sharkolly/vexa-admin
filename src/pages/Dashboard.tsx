import React, { useEffect, useMemo, useState } from "react";
import { useAuthContextStore } from "../../store/useAuthContext";
import axios from "axios";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import {
  Package,
  ShoppingBag,
  TrendingUp,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Wallet,
  Percent,
  Layers,
  AlertCircle,
  Search,
  ChevronRight,
  Store,
  RefreshCw,
} from "lucide-react";
import { useQueryProduct } from "../../lib/useQuery";
// Adjust this import path to where `useQueryProduct` is defined in your project
// import { useQueryProduct } from "../hooks/useQueryProduct";

export type VendorOrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type VendorPaymentStatus = "paid" | "unpaid" | "refunded";

export interface VendorOrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface VendorOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: VendorOrderItem[];
  totalAmount: number;
  paymentStatus: VendorPaymentStatus;
  paymentMethod: string;
  orderStatus: VendorOrderStatus;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
  };
  trackingNumber?: string;
  createdAt: string;
}

export interface VendorProductSummary {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: "active" | "low_stock" | "out_of_stock";
}

export interface VendorDashboardMetrics {
  totalOrders: number;
  paidOrdersCount: number;
  grossSales: number;
  commissionAmount: number;
  netPayout: number;
  pendingFulfillmentCount: number;
  shippedCount: number;
  deliveredCount: number;
  cancelledOrRefundedCount: number;
  unpaidCount: number;
  totalUnitsSold: number;
  avgOrderValue: number;
  fulfillmentRate: number;
  thisMonthNetPayout: number;
}

export interface RevenueChartPoint {
  date: string;
  gross: number;
  payout: number;
  units: number;
}

export interface FulfillmentChartPoint {
  stage: string;
  count: number;
}

export interface FexaVendorDashboardProps {
  endpoint?: string;
  statusUpdateEndpointPrefix?: string;
  vendorName?: string;
  commissionRate?: number;
  onUpdateOrderStatus?: (
    orderId: string,
    nextStatus: VendorOrderStatus,
  ) => void;
  onNavigate?: (section: "orders" | "products" | "payouts") => void;
}

const DEFAULT_COMMISSION_RATE = 0.1;

function formatNaira(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₦${safe.toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

function sumOrderItemsQuantity(order: VendorOrder): number {
  const items = Array.isArray(order.items) ? order.items : [];
  return items.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);
}

function getOrderStatusStyle(status: VendorOrderStatus) {
  switch (status) {
    case "delivered":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "shipped":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "processing":
      return "bg-teal-50 text-teal-700 border-teal-200";
    case "cancelled":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

function getPaymentStatusStyle(status: VendorPaymentStatus) {
  switch (status) {
    case "paid":
      return "bg-emerald-100 text-emerald-800";
    case "refunded":
      return "bg-rose-100 text-rose-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
}

type RawRecord = Record<string, unknown>;

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeOrder(raw: unknown): VendorOrder {
  const order = isRecord(raw) ? raw : {};
  const delivery = isRecord(order.deliveryDetails) ? order.deliveryDetails : {};
  const shipping = isRecord(order.shippingAddress) ? order.shippingAddress : {};
  const rawItems: unknown[] = Array.isArray(order.items) ? order.items : [];

  const items: VendorOrderItem[] = rawItems.map((rawItem, idx: number) => {
    const item = isRecord(rawItem) ? rawItem : {};
    const populatedProduct = isRecord(item.product) ? item.product : null;

    const image =
      typeof item.image === "string"
        ? item.image
        : populatedProduct &&
            Array.isArray(populatedProduct.images) &&
            populatedProduct.images[0]
          ? String(populatedProduct.images[0])
          : typeof populatedProduct?.image === "string"
            ? populatedProduct.image
            : undefined;

    return {
      id: String(
        item.id ??
          populatedProduct?._id ??
          item.product ??
          item._id ??
          `item_${idx}`,
      ),
      name: String(item.name ?? populatedProduct?.name ?? "Product"),
      quantity: Number(item.quantity ?? 1),
      price: Number(item.price ?? 0),
      image,
    };
  });

  const totalAmount =
    typeof order.totalAmount === "number"
      ? order.totalAmount
      : typeof order.total === "number"
        ? order.total
        : items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const rawPayment = String(order.paymentStatus ?? "unpaid").toLowerCase();
  const paymentStatus: VendorPaymentStatus =
    rawPayment === "paid"
      ? "paid"
      : rawPayment === "refunded"
        ? "refunded"
        : "unpaid";

  const rawStatus = String(order.orderStatus ?? "pending").toLowerCase();
  const orderStatus: VendorOrderStatus =
    rawStatus === "processing" ||
    rawStatus === "shipped" ||
    rawStatus === "delivered" ||
    rawStatus === "cancelled"
      ? rawStatus
      : "pending";

  return {
    _id: String(order._id ?? ""),
    orderNumber: String(
      order.orderNumber ??
        order.paymentReference ??
        `FEXA-${String(order._id ?? "")
          .slice(-6)
          .toUpperCase()}`,
    ),
    customerName: String(order.customerName ?? delivery.fullName ?? "Customer"),
    customerEmail: String(order.customerEmail ?? delivery.email ?? ""),
    customerPhone: String(order.customerPhone ?? delivery.phone ?? ""),
    items,
    totalAmount,
    paymentStatus,
    paymentMethod: String(
      order.paymentMethod ??
        (order.paymentReference ? "Paystack" : "Pending Checkout"),
    ),
    orderStatus,
    shippingAddress: {
      street: String(shipping.street ?? delivery.address ?? ""),
      city: String(shipping.city ?? delivery.city ?? ""),
      state: String(shipping.state ?? delivery.state ?? ""),
    },
    trackingNumber: order.trackingNumber
      ? String(order.trackingNumber)
      : undefined,
    createdAt: order.createdAt
      ? new Date(String(order.createdAt)).toISOString()
      : new Date().toISOString(),
  };
}

function normalizeProduct(raw: unknown): VendorProductSummary {
  const product =
    raw !== null && typeof raw === "object"
      ? (raw as Record<string, unknown>)
      : {};
  const stock = Number(product.stock ?? product.quantity ?? 0);
  const status: "active" | "low_stock" | "out_of_stock" =
    product.status === "active" ||
    product.status === "low_stock" ||
    product.status === "out_of_stock"
      ? product.status
      : stock <= 0
        ? "out_of_stock"
        : stock <= 5
          ? "low_stock"
          : "active";

  const category =
    product.category && typeof product.category === "object"
      ? String((product.category as Record<string, unknown>).name ?? "General")
      : String(product.category ?? "General");

  return {
    _id: String(product._id ?? ""),
    name: String(product.name ?? "Unnamed Product"),
    category,
    price: Number(product.price ?? 0),
    stock,
    status,
  };
}

function computeMetrics(
  orders: VendorOrder[],
  commissionRate: number,
): VendorDashboardMetrics {
  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const unpaidOrders = orders.filter((o) => o.paymentStatus === "unpaid");
  const cancelledOrRefunded = orders.filter(
    (o) => o.orderStatus === "cancelled" || o.paymentStatus === "refunded",
  );
  const pendingFulfillment = orders.filter(
    (o) => o.orderStatus === "pending" || o.orderStatus === "processing",
  );
  const shippedOrders = orders.filter((o) => o.orderStatus === "shipped");
  const deliveredOrders = orders.filter((o) => o.orderStatus === "delivered");

  const grossSales = paidOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0,
  );
  const commissionAmount = Math.round(grossSales * commissionRate);
  const netPayout = grossSales - commissionAmount;

  const totalUnitsSold = paidOrders.reduce(
    (sum, o) => sum + sumOrderItemsQuantity(o),
    0,
  );

  const avgOrderValue =
    paidOrders.length > 0 ? Math.round(grossSales / paidOrders.length) : 0;

  const fulfillmentRate =
    paidOrders.length > 0
      ? Math.round((deliveredOrders.length / paidOrders.length) * 100)
      : 0;

  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${now.getMonth()}`;
  const thisMonthNetPayout = Math.round(
    paidOrders
      .filter((o) => {
        const d = new Date(o.createdAt);
        return `${d.getFullYear()}-${d.getMonth()}` === currentMonthKey;
      })
      .reduce(
        (sum, o) => sum + (Number(o.totalAmount) || 0) * (1 - commissionRate),
        0,
      ),
  );

  return {
    totalOrders: orders.length,
    paidOrdersCount: paidOrders.length,
    grossSales,
    commissionAmount,
    netPayout,
    pendingFulfillmentCount: pendingFulfillment.length,
    shippedCount: shippedOrders.length,
    deliveredCount: deliveredOrders.length,
    cancelledOrRefundedCount: cancelledOrRefunded.length,
    unpaidCount: unpaidOrders.length,
    totalUnitsSold,
    avgOrderValue,
    fulfillmentRate,
    thisMonthNetPayout,
  };
}

export const FexaVendorDashboard: React.FC<FexaVendorDashboardProps> = ({
  statusUpdateEndpointPrefix = "/api/vendor/dashboard/orders",
  // vendorName: propVendorName,
  commissionRate: propCommissionRate,
  onUpdateOrderStatus,
  onNavigate,
}) => {
  const { data, isLoading, isError, refetch, isFetching } =
    useQueryProduct("/dashboard");

  const { user, refetch: refetchUser } = useAuthContextStore();

  useEffect(() => {
    refetchUser();
  }, []);

  const payload = useMemo(() => {
    if (!data || typeof data !== "object") return {};
    if ("data" in data && data.data && typeof data.data === "object") {
      return {
        ...(data as Record<string, unknown>),
        ...(data.data as Record<string, unknown>),
      };
    }
    return data as Record<string, unknown>;
  }, [data]);

  const commissionRate = useMemo(() => {
    if (typeof propCommissionRate === "number") return propCommissionRate;
    if (typeof payload.commissionRate === "number")
      return payload.commissionRate;
    return DEFAULT_COMMISSION_RATE;
  }, [propCommissionRate, payload.commissionRate]);

  const fetchedOrders = useMemo<VendorOrder[]>(() => {
    const rawList = Array.isArray(payload.orders)
      ? payload.orders
      : Array.isArray(data)
        ? data
        : [];
    return rawList.map(normalizeOrder);
  }, [payload.orders, data]);

  const products = useMemo<VendorProductSummary[]>(() => {
    const rawProducts = Array.isArray(payload.products) ? payload.products : [];
    return rawProducts.map(normalizeProduct);
  }, [payload.products]);

  const [orders, setOrders] = useState<VendorOrder[]>(fetchedOrders);
  const [syncedFetchedOrders, setSyncedFetchedOrders] = useState(fetchedOrders);
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<VendorOrder | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  if (syncedFetchedOrders !== fetchedOrders) {
    setSyncedFetchedOrders(fetchedOrders);
    setOrders(fetchedOrders);
  }

  const metrics = useMemo<VendorDashboardMetrics>(() => {
    if (payload.metrics && typeof payload.metrics === "object") {
      const m = payload.metrics as Partial<VendorDashboardMetrics>;
      const fallback = computeMetrics(orders, commissionRate);
      return {
        totalOrders: Number(m.totalOrders ?? fallback.totalOrders),
        paidOrdersCount: Number(m.paidOrdersCount ?? fallback.paidOrdersCount),
        grossSales: Number(m.grossSales ?? fallback.grossSales),
        commissionAmount: Number(
          m.commissionAmount ?? fallback.commissionAmount,
        ),
        netPayout: Number(m.netPayout ?? fallback.netPayout),
        pendingFulfillmentCount: Number(
          m.pendingFulfillmentCount ?? fallback.pendingFulfillmentCount,
        ),
        shippedCount: Number(m.shippedCount ?? fallback.shippedCount),
        deliveredCount: Number(m.deliveredCount ?? fallback.deliveredCount),
        cancelledOrRefundedCount: Number(
          m.cancelledOrRefundedCount ?? fallback.cancelledOrRefundedCount,
        ),
        unpaidCount: Number(m.unpaidCount ?? fallback.unpaidCount),
        totalUnitsSold: Number(m.totalUnitsSold ?? fallback.totalUnitsSold),
        avgOrderValue: Number(m.avgOrderValue ?? fallback.avgOrderValue),
        fulfillmentRate: Number(m.fulfillmentRate ?? fallback.fulfillmentRate),
        thisMonthNetPayout: Number(
          m.thisMonthNetPayout ?? fallback.thisMonthNetPayout,
        ),
      };
    }
    return computeMetrics(orders, commissionRate);
  }, [payload.metrics, orders, commissionRate]);

  const revenueChartData = useMemo<RevenueChartPoint[]>(() => {
    if (Array.isArray(payload.revenueChartData)) {
      return payload.revenueChartData as RevenueChartPoint[];
    }

    const grouped = new Map<string, RevenueChartPoint>();
    orders
      .filter((o) => o.paymentStatus === "paid")
      .slice()
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      )
      .forEach((order) => {
        const d = new Date(order.createdAt);
        const label = Number.isNaN(d.getTime())
          ? "Order"
          : d.toLocaleDateString("en-NG", { month: "short", day: "numeric" });
        const gross = Number(order.totalAmount) || 0;
        const payout = Math.round(gross * (1 - commissionRate));
        const units = sumOrderItemsQuantity(order);

        const existing = grouped.get(label);
        if (existing) {
          existing.gross += gross;
          existing.payout += payout;
          existing.units += units;
        } else {
          grouped.set(label, { date: label, gross, payout, units });
        }
      });

    return Array.from(grouped.values());
  }, [payload.revenueChartData, orders, commissionRate]);

  const fulfillmentChartData = useMemo<FulfillmentChartPoint[]>(() => {
    if (Array.isArray(payload.fulfillmentChartData)) {
      return payload.fulfillmentChartData as FulfillmentChartPoint[];
    }
    return [
      { stage: "Pending", count: metrics.pendingFulfillmentCount },
      { stage: "Shipped", count: metrics.shippedCount },
      { stage: "Delivered", count: metrics.deliveredCount },
      { stage: "Cancelled", count: metrics.cancelledOrRefundedCount },
    ];
  }, [payload.fulfillmentChartData, metrics]);

  const handleStatusChange = async (
    orderId: string,
    nextStatus: VendorOrderStatus,
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o._id === orderId ? { ...o, orderStatus: nextStatus } : o,
      ),
    );
    if (selectedOrder && selectedOrder._id === orderId) {
      setSelectedOrder((prev) =>
        prev ? { ...prev, orderStatus: nextStatus } : null,
      );
    }

    if (onUpdateOrderStatus) {
      onUpdateOrderStatus(orderId, nextStatus);
      return;
    }

    try {
      setUpdatingStatusId(orderId);
      await axios.patch(
        `${statusUpdateEndpointPrefix}/${orderId}/status`,
        { orderStatus: nextStatus },
        { withCredentials: true },
      );
      if (typeof refetch === "function") {
        await refetch();
      }
    } catch (err) {
      console.error("Failed to update order status:", err);
      if (typeof refetch === "function") {
        await refetch();
      }
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const visibleOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((ord) => {
      const matchesStatus =
        statusFilter === "all" || ord.orderStatus === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        ord.orderNumber.toLowerCase().includes(q) ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.customerEmail.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, statusFilter]);

  return (
    <div className="min-h-screen bg-slate-50 px-4 mt-13  lg:ml-64 xl:ml-54 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Banner */}
        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <div className="bg-emerald-800 px-6 py-6 text-white sm:px-5 xl:px-7">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                  <Store className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="mt-0.5 text-xl truncate font-bold capitalize tracking-tight sm:text-3xl">
                    {user?.businessName} Dashboard
                  </h1>
                  <p className="mt-1 text-sm text-emerald-50">
                    Track paid orders, platform commission (
                    {Math.round(commissionRate * 100)}%), net payouts, and
                    fulfillment progress.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap  xl:items-center  xl:justify-end gap-2.5">
                {typeof refetch === "function" && (
                  <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={Boolean(isFetching)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                    />
                    Refresh
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate?.("products")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 cursor-pointer"
                >
                  <Package className="h-4 w-4" />
                  Products ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate?.("payouts")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-50 cursor-pointer"
                >
                  <Wallet className="h-4 w-4" />
                  Payouts
                </button>
              </div>
            </div>
          </div>

          {/* Primary 4 Metric Cards */}
          <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-2 xl:grid-cols-4">
            {/* Total Orders */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-indigo-700 uppercase">
                  Total Orders
                </span>
                <ShoppingBag className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {isLoading ? "—" : metrics.totalOrders}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isLoading
                  ? "—"
                  : `${metrics.totalUnitsSold} total paid units sold`}
              </p>
            </div>

            {/* Successful Payment Orders */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                  Paid Orders & Sales
                </span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                {isLoading ? "—" : formatNaira(metrics.grossSales)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {isLoading ? (
                  "—"
                ) : (
                  <>
                    {metrics.paidOrdersCount} confirmed payments • Net{" "}
                    <strong className="text-slate-900">
                      {formatNaira(metrics.netPayout)}
                    </strong>
                  </>
                )}
              </p>
            </div>

            {/* Commission */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-amber-700 uppercase">
                  Commission ({Math.round(commissionRate * 100)}%)
                </span>
                <Percent className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-amber-800">
                {isLoading ? "—" : formatNaira(metrics.commissionAmount)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Platform fee on paid orders
              </p>
            </div>

            {/* Completed / Delivered */}
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-teal-700 uppercase">
                  Completed Orders
                </span>
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-teal-800">
                {isLoading ? "—" : metrics.deliveredCount}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {isLoading
                  ? "—"
                  : `${metrics.fulfillmentRate}% fulfillment rate • ${metrics.shippedCount} in transit`}
              </p>
            </div>
          </div>
        </div>

        {/* Secondary Operational Stats Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              Pending / Prep
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {isLoading ? "—" : metrics.pendingFulfillmentCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Truck className="h-3.5 w-3.5 text-indigo-600" />
              Shipped
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {isLoading ? "—" : metrics.shippedCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Layers className="h-3.5 w-3.5 text-emerald-600" />
              Units Sold
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {isLoading ? "—" : metrics.totalUnitsSold}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Wallet className="h-3.5 w-3.5 text-emerald-700" />
              Avg Order Value
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {isLoading ? "—" : formatNaira(metrics.avgOrderValue)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
              Unpaid Orders
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {isLoading ? "—" : metrics.unpaidCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <XCircle className="h-3.5 w-3.5 text-rose-600" />
              Cancelled / Refund
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {isLoading ? "—" : metrics.cancelledOrRefundedCount}
            </p>
          </div>
        </div>

        {/* Error Banner */}
        {!isLoading && isError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
            Could not load dashboard data from the server. Please try
            refreshing.
          </div>
        )}

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Gross vs Net Payout Area Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Sales vs. Net Payout Trend
                </h2>
                <p className="text-xs text-slate-500">
                  Paid gross sales (emerald) vs. estimated net payout after
                  commission (teal)
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                This Month Net:{" "}
                {isLoading ? "—" : formatNaira(metrics.thisMonthNetPayout)}
              </span>
            </div>

            <div className="h-64 w-full">
              {revenueChartData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">
                  {isLoading
                    ? "Loading chart..."
                    : "No paid order data available yet."}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "#64748b" }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      tickFormatter={(v) => `₦${Math.round(Number(v) / 1000)}k`}
                    />
                    <Tooltip
                      formatter={(value: unknown) =>
                        formatNaira(Number(value) || 0)
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="gross"
                      name="Gross Paid"
                      stroke="#059669"
                      fill="#10b981"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="payout"
                      name="Net Payout"
                      stroke="#0d9488"
                      fill="#14b8a6"
                      fillOpacity={0.14}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Fulfillment Breakdown Bar Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-5">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">
                Order Fulfillment Breakdown
              </h2>
              <p className="text-xs text-slate-500">
                Distribution of orders across fulfillment stages
              </p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fulfillmentChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="stage"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Orders"
                    fill="#059669"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Orders + Inventory Snapshot */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Recent Orders Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs xl:col-span-8 ">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between ">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Recent Orders
                </h2>
                <p className="text-xs text-slate-500">
                  Click any order to update fulfillment status
                </p>
              </div>

              <div className="flex flex-wrap   items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search ref or buyer..."
                    className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-2.5 pl-8 text-xs text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="p-10 text-center text-xs text-slate-400">
                Loading vendor orders...
              </div>
            ) : visibleOrders.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400">
                No orders match your current filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className=" border-collapse text-left text-xs overflow-x-auto xl:w-[150%] lg:w-[145%] max-md:w-[215%] max-lg:w-[135%]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      <th className="px-4 py-3">Order Ref</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Units</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleOrders.slice(0,6).map((ord) => {
                      const units = sumOrderItemsQuantity(ord);
                      return (
                        <tr
                          key={ord._id}
                          className="transition hover:bg-emerald-50/30"
                        >
                          <td className="px-4 py-3 font-mono font-bold text-slate-900">
                            {ord.orderNumber}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">
                              {ord.customerName}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {ord.shippingAddress.city},{" "}
                              {ord.shippingAddress.state}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-700">
                            {units}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900">
                            {formatNaira(ord.totalAmount)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${getPaymentStatusStyle(
                                ord.paymentStatus,
                              )}`}
                            >
                              {ord.paymentStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${getOrderStatusStyle(
                                ord.orderStatus,
                              )}`}
                            >
                              {ord.orderStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(ord)}
                              className="inline-flex items-center gap-0.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
                            >
                              Manage
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Inventory & Stock Alerts */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Inventory Snapshot
                </h2>
                <p className="text-xs text-slate-500">
                  Watch low and out-of-stock listings
                </p>
              </div>
              <Package className="h-4 w-4 text-emerald-600" />
            </div>

            {products.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                {isLoading
                  ? "Loading inventory..."
                  : "No vendor products found."}
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((prod) => (
                  <div
                    key={prod._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {prod.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {prod.category} • {formatNaira(prod.price)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        prod.stock === 0
                          ? "bg-rose-100 text-rose-700"
                          : prod.stock <= 5
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {prod.stock === 0 ? "Out" : `${prod.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order Fulfillment Drawer / Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs">
            <div className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-white p-6 shadow-2xl">
              <div className="space-y-5">
                <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-mono text-lg font-bold text-slate-900">
                      {selectedOrder.orderNumber}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedOrder.customerName} •{" "}
                      {selectedOrder.customerPhone}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                  <label className="block text-xs font-bold tracking-wider text-emerald-800 uppercase">
                    Fulfillment Status
                  </label>
                  <select
                    value={selectedOrder.orderStatus}
                    disabled={updatingStatusId === selectedOrder._id}
                    onChange={(e) =>
                      handleStatusChange(
                        selectedOrder._id,
                        e.target.value as VendorOrderStatus,
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none disabled:opacity-60"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                    Items ({sumOrderItemsQuantity(selectedOrder)} units)
                  </h4>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {selectedOrder.items.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-slate-500">
                            {item.quantity} × {formatNaira(item.price)}
                          </p>
                        </div>
                        <p className="font-bold text-slate-900">
                          {formatNaira(item.quantity * item.price)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3.5 text-xs text-slate-700">
                  <p className="font-bold text-slate-900">Delivery Address</p>
                  <p className="mt-1">
                    {selectedOrder.shippingAddress.street},{" "}
                    {selectedOrder.shippingAddress.city},{" "}
                    {selectedOrder.shippingAddress.state}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="mt-6 w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FexaVendorDashboard;
