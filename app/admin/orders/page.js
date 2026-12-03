// app/admin/orders/page.js
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../utils/supabase/client";
import styles from "./page.module.css";
import {
  Loader2,
  ChevronDown,
  ChevronUp,
  Search,
  Package,
  MapPin,
  Mail,
  FileText,
} from "lucide-react";
import Pagination from "../../components/Pagination/Pagination";

const PAGE_SIZE = 15;

const STATUS_OPTIONS = {
  pending: { label: "در انتظار پرداخت", color: "#f59e0b", bg: "#fef3c7" },
  paid: { label: "پرداخت شده", color: "#22c55e", bg: "#dcfce7" },
  failed: { label: "پرداخت ناموفق", color: "#ef4444", bg: "#fee2e2" },
  cancelled: { label: "لغو شده", color: "#6b7280", bg: "#f3f4f6" },
  refunded: { label: "استرداد شده", color: "#8b5cf6", bg: "#ede9fe" },
  processing: { label: "در حال پردازش", color: "#3b82f6", bg: "#dbeafe" },
  shipped: { label: "ارسال شده", color: "#06b6d4", bg: "#cffafe" },
  delivered: { label: "تحویل داده شده", color: "#10b981", bg: "#d1fae5" },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("all");
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState({});
  const [imageErrors, setImageErrors] = useState({});

  const router = useRouter();
  const supabase = createClient();

  // Fetch orders
  const fetchOrders = useCallback(async (page, search, status) => {
    setLoading(true);
    setError("");

    try {
      const start = (page - 1) * PAGE_SIZE;
      const end = start + PAGE_SIZE - 1;

      let query = supabase
        .from("orders")
        .select(
          `
            id,
            order_number,
            customer_name,
            customer_phone,
            customer_address,
            customer_postal_code,
            customer_city,
            total_amount,
            payment_status,
            order_status,
            payment_gateway,
            order_notes,
            created_at,
            paid_at,
            updated_at
          `,
          { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(start, end);

      // Filter by status
      if (status && status !== "all") {
        query = query.eq("payment_status", status);
      }

      // Search by order number or customer name or phone
      if (search && search.trim()) {
        const term = search.trim();
        query = query.or(
          `order_number.ilike.%${term}%,customer_name.ilike.%${term}%,customer_phone.ilike.%${term}%`,
        );
      }

      const { data, count, error } = await query;

      if (error) throw error;

      setOrders(data || []);
      setTotalCount(count || 0);
    } catch (err) {
      setError("خطا در دریافت لیست سفارشات: " + err.message);
      setOrders([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch order items for expanded order
  const fetchOrderItems = async (orderId) => {
    if (orderItems[orderId]) return;

    try {
      const { data, error } = await supabase
        .from("order_items")
        .select(
          `
          id,
          product_title,
          product_main_image,
          selected_color,
          selected_size,
          unit_price,
          discount_percentage,
          final_unit_price,
          quantity,
          total_price
        `,
        )
        .eq("order_id", orderId);

      if (error) throw error;

      setOrderItems((prev) => ({ ...prev, [orderId]: data || [] }));
    } catch (err) {
      console.error("Error fetching order items:", err);
      setOrderItems((prev) => ({ ...prev, [orderId]: [] }));
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchOrders(currentPage, searchTerm, filterStatus);
  }, [currentPage, searchTerm, filterStatus]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentPage === 1) {
        fetchOrders(1, searchTerm, filterStatus);
      } else {
        setCurrentPage(1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
    setExpandedOrder(null);
    document.querySelector(`.${styles.tableWrapper}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, []);

  const handleStatusFilter = (status) => {
    setFilterStatus(status);
    setCurrentPage(1);
    setExpandedOrder(null);
  };

  const toggleExpandOrder = (orderId) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(orderId);
      fetchOrderItems(orderId);
    }
  };

  const handleImageError = (itemId) => {
    setImageErrors((prev) => ({
      ...prev,
      [itemId]: true,
    }));
  };

  const formatPrice = (price) => {
    if (!price && price !== 0) return "۰";
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(price)
      .toLocaleString("en-US")
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted} تومان`;
  };

  const formatDate = (date) => {
    if (!date) return "—";
    const d = new Date(date);
    const year = d
      .getFullYear()
      .toString()
      .replace(/\d/g, (digit) => [parseInt(digit)]);
    const month = (d.getMonth() + 1)
      .toString()
      .padStart(2, "0")
      .replace(/\d/g, (digit) => [parseInt(digit)]);
    const day = d
      .getDate()
      .toString()
      .padStart(2, "0")
      .replace(/\d/g, (digit) => [parseInt(digit)]);
    return `${year}/${month}/${day}`;
  };

  const getStatusBadge = (status) => {
    const config = STATUS_OPTIONS[status] || STATUS_OPTIONS.pending;
    return (
      <span
        className={styles.statusBadge}
        style={{
          backgroundColor: config.bg,
          color: config.color,
        }}>
        {config.label}
      </span>
    );
  };

  const getGatewayLabel = (gateway) => {
    const labels = {
      zarinpal: "زرین‌پال",
      snapppay: "اسنپ پی",
    };
    return labels[gateway] || gateway;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>مدیریت سفارشات</h1>
      </div>

      <div className={styles.filtersSection}>
        <div className={styles.searchWrapper}>
          <Search size={20} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="جستجوی سفارش (شماره، نام، موبایل)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.statusFilters}>
          <button
            className={`${styles.statusFilterBtn} ${
              filterStatus === "all" ? styles.active : ""
            }`}
            onClick={() => handleStatusFilter("all")}>
            همه
          </button>
          {Object.entries(STATUS_OPTIONS).map(([key, config]) => (
            <button
              key={key}
              className={`${styles.statusFilterBtn} ${
                filterStatus === key ? styles.active : ""
              }`}
              style={{
                borderColor:
                  filterStatus === key ? config.color : "transparent",
              }}
              onClick={() => handleStatusFilter(key)}>
              <span
                className={styles.statusDot}
                style={{ backgroundColor: config.color }}
              />
              {config.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {loading ? (
        <div className={styles.loadingContainer}>
          <Loader2 className={styles.loadingSpinner} size={48} />
          <p>در حال بارگذاری سفارشات...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className={styles.emptyState}>
          <p>هیچ سفارشی یافت نشد</p>
          {searchTerm && <p>نتیجه‌ای برای "{searchTerm}" یافت نشد</p>}
        </div>
      ) : (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.colExpand}></th>
                  <th>شماره سفارش</th>
                  <th>مشتری</th>
                  <th>شهر</th>
                  <th>درگاه</th>
                  <th>وضعیت</th>
                  <th>مبلغ</th>
                  <th>تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isExpanded = expandedOrder === order.id;
                  const items = orderItems[order.id] || [];

                  return (
                    <React.Fragment key={order.id}>
                      <tr
                        className={`${styles.orderRow} ${
                          isExpanded ? styles.expanded : ""
                        }`}
                        onClick={() => toggleExpandOrder(order.id)}>
                        <td className={styles.colExpand}>
                          <button
                            className={styles.expandBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpandOrder(order.id);
                            }}>
                            {isExpanded ? (
                              <ChevronUp size={18} />
                            ) : (
                              <ChevronDown size={18} />
                            )}
                          </button>
                        </td>
                        <td className={styles.orderNumber}>
                          {order.order_number}
                        </td>
                        <td>
                          <div className={styles.customerInfo}>
                            <span className={styles.customerName}>
                              {order.customer_name}
                            </span>
                            <span className={styles.customerPhone}>
                              {order.customer_phone}
                            </span>
                          </div>
                        </td>
                        <td>{order.customer_city || "—"}</td>
                        <td>
                          <span className={styles.gatewayBadge}>
                            {getGatewayLabel(order.payment_gateway)}
                          </span>
                        </td>
                        <td>{getStatusBadge(order.payment_status)}</td>
                        <td className={styles.totalPrice}>
                          {formatPrice(order.total_amount)}
                        </td>
                        <td>{formatDate(order.created_at)}</td>
                      </tr>

                      {/* Expanded row with order items and customer details */}
                      {isExpanded && (
                        <tr className={styles.expandedRow}>
                          <td colSpan="8">
                            <div className={styles.expandedContent}>
                              <div className={styles.expandedHeader}>
                                <h3>جزئیات سفارش</h3>
                                <div className={styles.expandedMeta}>
                                  <span>
                                    وضعیت سفارش:{" "}
                                    {getStatusBadge(order.order_status)}
                                  </span>
                                  {order.paid_at && (
                                    <span>
                                      تاریخ پرداخت: {formatDate(order.paid_at)}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Customer Address & Postal Code Section */}
                              <div className={styles.customerDetailsSection}>
                                <div className={styles.customerDetailsGrid}>
                                  <div className={styles.customerDetailItem}>
                                    <MapPin
                                      size={16}
                                      className={styles.detailIcon}
                                    />
                                    <div>
                                      <span className={styles.detailLabel}>
                                        آدرس:
                                      </span>
                                      <span className={styles.detailValue}>
                                        {order.customer_address || "—"}
                                      </span>
                                    </div>
                                  </div>
                                  <div className={styles.customerDetailItem}>
                                    <FileText
                                      size={16}
                                      className={styles.detailIcon}
                                    />
                                    <div>
                                      <span className={styles.detailLabel}>
                                        کد پستی:
                                      </span>
                                      <span className={styles.detailValue}>
                                        {order.customer_postal_code || "—"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Order Notes Section */}
                              {order.order_notes && (
                                <div className={styles.orderNotesSection}>
                                  <div className={styles.orderNotesItem}>
                                    <FileText
                                      size={16}
                                      className={styles.detailIcon}
                                    />
                                    <div>
                                      <span className={styles.detailLabel}>
                                        یادداشت سفارش:
                                      </span>
                                      <span className={styles.detailValue}>
                                        {order.order_notes}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {items.length === 0 ? (
                                <div className={styles.noItems}>
                                  در حال بارگذاری...
                                </div>
                              ) : (
                                <div className={styles.itemsList}>
                                  <table className={styles.itemsTable}>
                                    <thead>
                                      <tr>
                                        <th>تصویر</th>
                                        <th>محصول</th>
                                        <th>رنگ</th>
                                        <th>سایز</th>
                                        <th>قیمت واحد</th>
                                        <th>تعداد</th>
                                        <th>جمع</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {items.map((item) => {
                                        const hasImageError =
                                          imageErrors[item.id];
                                        return (
                                          <tr key={item.id}>
                                            <td>
                                              {hasImageError ||
                                              !item.product_main_image ? (
                                                <div
                                                  className={
                                                    styles.itemImageFallback
                                                  }>
                                                  <Package size={20} />
                                                </div>
                                              ) : (
                                                <img
                                                  src={item.product_main_image}
                                                  alt={item.product_title}
                                                  className={styles.itemImage}
                                                  onError={() =>
                                                    handleImageError(item.id)
                                                  }
                                                />
                                              )}
                                            </td>
                                            <td className={styles.itemTitle}>
                                              {item.product_title}
                                            </td>
                                            <td>
                                              {item.selected_color || "—"}
                                            </td>
                                            <td>{item.selected_size || "—"}</td>
                                            <td>
                                              {formatPrice(
                                                item.final_unit_price,
                                              )}
                                            </td>
                                            <td>{item.quantity}</td>
                                            <td className={styles.itemTotal}>
                                              {formatPrice(item.total_price)}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            current={currentPage}
            total={totalCount}
            pageSize={PAGE_SIZE}
            onChange={handlePageChange}
            disabled={loading}
            showInfo={true}
          />
        </>
      )}
    </div>
  );
}
