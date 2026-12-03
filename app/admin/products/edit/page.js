// app/admin/products/edit-list/page.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../utils/supabase/client";
import styles from "./page.module.css";
import { Loader2, Pencil } from "lucide-react";
import Pagination from "../../../components/Pagination/Pagination";

const PAGE_SIZE = 20;

export default function EditProductListPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSearching, setIsSearching] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  // Debounce search to avoid too many requests
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentPage === 1) {
        fetchProducts(1, searchTerm);
      } else {
        setCurrentPage(1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch products with server-side search and pagination
  const fetchProducts = useCallback(async (page, search) => {
    setLoading(true);
    setError("");
    setIsSearching(true);

    try {
      const start = (page - 1) * PAGE_SIZE;
      const end = start + PAGE_SIZE - 1;

      let query = supabase
        .from("products")
        .select(
          `
          id,
          title,
          title_en,
          slug,
          price,
          main_image,
          category_id,
          brand_id,
          created_at
        `,
          { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(start, end);

      // Add search filter if search term exists
      if (search && search.trim()) {
        const searchTerm = search.trim();
        query = query.or(
          `title.ilike.%${searchTerm}%,title_en.ilike.%${searchTerm}%,slug.ilike.%${searchTerm}%`,
        );
      }

      const { data, count, error } = await query;

      if (error) throw error;

      setProducts(data || []);
      setTotalCount(count || 0);
    } catch (err) {
      setError("خطا در دریافت لیست محصولات: " + err.message);
      setProducts([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  }, []);

  // Fetch when page changes
  useEffect(() => {
    fetchProducts(currentPage, searchTerm);
  }, [currentPage]);

  // Handle search input change
  const handleSearchChange = (value) => {
    setSearchTerm(value);
  };

  // Handle page change
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
    // Scroll to top of table
    document.querySelector(`.${styles.tableWrapper}`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, []);

  const handleEditClick = (productId) => {
    router.push(`/admin/products/edit/${productId}`);
  };

  const formatPrice = (price) => {
    if (!price) return "۰";
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>مدیریت محصولات</h1>
        <button
          onClick={() => router.push("/admin/products/create")}
          className={styles.createButton}>
          ایجاد محصول جدید
        </button>
      </div>

      <div className={styles.searchSection}>
        <input
          type="text"
          placeholder="جستجوی محصول بر اساس عنوان (فارسی/انگلیسی) یا اسلاگ..."
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
          className={styles.searchInput}
        />
        <button className={styles.productCountButton}>
          {totalCount} محصول
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {loading ? (
        <div className={styles.loadingContainer}>
          <Loader2 className={styles.loadingSpinner} size={48} />
          <p>
            {isSearching ? "در حال جستجو..." : "در حال بارگذاری محصولات..."}
          </p>
        </div>
      ) : products.length === 0 ? (
        <div className={styles.emptyState}>
          <p>هیچ محصولی یافت نشد</p>
          {searchTerm && <p>نتیجه‌ای برای "{searchTerm}" یافت نشد</p>}
        </div>
      ) : (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>تصویر</th>
                  <th>عنوان (فارسی)</th>
                  <th>عنوان (انگلیسی)</th>
                  <th>اسلاگ</th>
                  <th>قیمت (تومان)</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      {product.main_image ? (
                        <img
                          src={product.main_image}
                          alt={product.title}
                          className={styles.productImage}
                        />
                      ) : (
                        <div className={styles.noImage}>بدون تصویر</div>
                      )}
                    </td>
                    <td className={styles.productTitle}>{product.title}</td>
                    <td className={styles.productTitleEn}>
                      {product.title_en || "—"}
                    </td>
                    <td className={styles.productSlug}>{product.slug}</td>
                    <td>{formatPrice(product.price)}</td>
                    <td>
                      <button
                        onClick={() => handleEditClick(product.id)}
                        className={styles.editButton}
                        title="ویرایش محصول">
                        <Pencil size={16} />
                        ویرایش
                      </button>
                    </td>
                  </tr>
                ))}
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
