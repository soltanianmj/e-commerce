// app/components/ProductList/ProductList.js
"use client";
import { useState, useCallback, useEffect } from "react";
import styles from "./ProductCard.module.css";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "../../utils/supabase/client";
import { Empty } from "antd";

export default function ProductCard({
  data = [],
  categoryId,
  subcategoryId,
  subSubcategoryId,
  brandId,
  showLoadMore = true,
  limit = 15,
  columns = 5,
  title = "",
}) {
  const supabase = createClient();
  const [products, setProducts] = useState(data);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [imageErrors, setImageErrors] = useState({});
  const [error, setError] = useState(null);

  // Reset products when filters change
  useEffect(() => {
    setProducts(data);
    setImageErrors({});
    setError(null);
    setHasMore(true);
  }, [data, categoryId, subcategoryId, subSubcategoryId, brandId]);

  const handleImageError = useCallback((id) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  }, []);

  const fetchProducts = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    setError(null);

    try {
      const from = products.length;

      let query = supabase.from("products").select("*");

      if (categoryId) {
        query = query.eq("category_id", categoryId);
      }
      if (subcategoryId) {
        query = query.eq("subcategory_id", subcategoryId);
      }
      if (subSubcategoryId) {
        query = query.eq("sub_subcategory_id", subSubcategoryId);
      }
      if (brandId) {
        query = query.eq("brand_id", brandId);
      }

      const { data: newProducts, error: fetchError } = await query
        .order("created_at", { ascending: false })
        .range(from, from + limit - 1);

      if (fetchError) throw fetchError;

      if (!newProducts || newProducts.length === 0) {
        setHasMore(false);
        setLoading(false);
        return;
      }

      setProducts((prev) => [...prev, ...newProducts]);

      // If we got fewer products than the limit, there's nothing more to load
      if (newProducts.length < limit) {
        setHasMore(false);
      }
    } catch (error) {
      setError("خطا در بارگذاری محصولات. لطفاً مجدداً تلاش کنید.");
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [
    limit,
    supabase,
    products.length,
    loading,
    hasMore,
    categoryId,
    subcategoryId,
    subSubcategoryId,
    brandId,
  ]);

  // Calculate discounted price
  const getDiscountedPrice = (price, discount) => {
    if (discount && discount > 0) {
      return price * (1 - discount / 100);
    }
    return price;
  };

  // Format price with Persian commas and تومان
  const formatPrice = (price) => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(price)
      .toLocaleString("en-US")
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted} تومان`;
  };

  // Format discount percentage with Persian numbers and % symbol
  const formatDiscount = (discount) => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(discount)
      .toString()
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted}٪`;
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        {/* Header - RTL */}
        <div className={styles.header}>
          <h2 className={styles.headerTitle}>{title}</h2>
        </div>

        {products.length === 0 ? (
          <div className={styles.emptyState}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={<p>محصولی یافت نشد</p>}
            />
          </div>
        ) : (
          <>
            <div
              className={styles.grid}
              style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {products.map((product, index) => {
                const hasDiscount = product.discount && product.discount > 0;
                const discountedPrice = getDiscountedPrice(
                  product.price,
                  product.discount,
                );
                const isOutOfStock =
                  product.in_stock === false || product.in_stock === null;
                const hasImageError = imageErrors[product.id];
                const hasImage =
                  product.main_image && product.main_image.trim() !== "";

                return (
                  <Link
                    href={`/product/${product.category_id}/${product.slug}`}
                    key={product.id}
                    className={`${styles.card} ${isOutOfStock ? styles.outOfStockCard : ""}`}
                    aria-label={`مشاهده محصول ${product.title}`}>
                    <div className={styles.imageContainer}>
                      {!hasImage || hasImageError ? (
                        <div className={styles.imageFallback}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-image-icon lucide-image">
                            <rect
                              width="18"
                              height="18"
                              x="3"
                              y="3"
                              rx="2"
                              ry="2"
                            />
                            <circle cx="9" cy="9" r="2" />
                            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                          </svg>
                          <span>بدون تصویر</span>
                        </div>
                      ) : (
                        <Image
                          src={product.main_image}
                          alt={product.title}
                          fill
                          className={`${styles.image} ${isOutOfStock ? styles.outOfStockImage : ""}`}
                          onError={() => handleImageError(product.id)}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 20vw"
                          unoptimized={true}
                          priority={index < 5}
                        />
                      )}

                      {isOutOfStock && (
                        <div className={styles.outOfStockBadge}>
                          <span>ناموجود</span>
                        </div>
                      )}
                    </div>
                    <div className={styles.content}>
                      <h3 className={styles.title}>{product.title}</h3>
                      <div className={styles.priceContainer} dir="rtl">
                        {hasDiscount ? (
                          <>
                            <div className={styles.discountBadge}>
                              {formatDiscount(product.discount)}
                            </div>
                            <div className={styles.priceInfo}>
                              <span className={styles.originalPrice}>
                                {formatPrice(product.price)}
                              </span>
                              <span className={styles.discountedPrice}>
                                {formatPrice(discountedPrice)}
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div
                              className={`${styles.discountBadge} ${styles.noDiscountBadge}`}>
                              {formatDiscount(0)}
                            </div>
                            <div className={styles.priceInfo}>
                              <span className={styles.noDiscountText}>
                                تخفیف ندارد
                              </span>
                              <span className={styles.price}>
                                {formatPrice(product.price)}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {showLoadMore && (
              <div className={styles.pagination}>
                {error && <p className={styles.errorMessage}>{error}</p>}

                {!loading && hasMore && (
                  <button
                    onClick={fetchProducts}
                    className={styles.loadMore}
                    disabled={loading}>
                    بارگذاری بیشتر
                  </button>
                )}

                {loading && (
                  <div className={styles.loadingContainer}>
                    <span className={styles.loadingSpinner}></span>
                    <span className={styles.loadingText}>در حال بارگذاری</span>
                  </div>
                )}

                {!loading && !hasMore && products.length > 0 && (
                  <p className={styles.noMore}>
                    تمامی {products.length} محصول بارگذاری شد
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
