"use client";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import styles from "./SnapProductGrid.module.css";
import Link from "next/link";
import Image from "next/image";

export default function SnapProductGrid({
  data = [],
  title = "محصولات جدید",
  showArrows = true,
  autoScroll = false,
  autoScrollInterval = 3000,
}) {
  const scrollContainerRef = useRef(null);
  const [imageErrors, setImageErrors] = useState({});
  const [isHovering, setIsHovering] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const autoScrollTimerRef = useRef(null);
  const isUserInteracting = useRef(false);
  const scrollResetTimeoutRef = useRef(null);
  const isMounted = useRef(true);

  // Memoized price formatter
  const formatPrice = useCallback((price) => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(price)
      .toLocaleString("en-US")
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted} تومان`;
  }, []);

  const formatDiscount = useCallback((discount) => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(discount)
      .toString()
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted}٪`;
  }, []);

  const getDiscountedPrice = useCallback((price, discount) => {
    if (discount && discount > 0) {
      return price * (1 - discount / 100);
    }
    return price;
  }, []);

  // Memoized product data with pre-formatted prices
  const processedData = useMemo(() => {
    return data.map((product) => {
      const hasDiscount = product.discount && product.discount > 0;
      const discountedPrice = hasDiscount
        ? getDiscountedPrice(product.price, product.discount)
        : product.price;

      return {
        ...product,
        hasDiscount,
        discountedPrice,
        formattedOriginal: formatPrice(product.price),
        formattedDiscounted: formatPrice(discountedPrice),
        formattedDiscount: hasDiscount
          ? formatDiscount(product.discount)
          : null,
        hasValidImage: product.main_image && product.main_image.trim() !== "",
      };
    });
  }, [data, formatPrice, formatDiscount, getDiscountedPrice]);

  const handleImageError = useCallback((id) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  }, []);

  // Improved scroll functions with smooth behavior
  const scrollNext = useCallback(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const cardWidth =
        container.querySelector(`.${styles.card}`)?.offsetWidth || 250;
      const scrollAmount = cardWidth;

      container.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });

      resetAutoScrollTimer();
    }
  }, []);

  const scrollPrev = useCallback(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const cardWidth =
        container.querySelector(`.${styles.card}`)?.offsetWidth || 250;
      const scrollAmount = cardWidth;

      container.scrollBy({
        left: -scrollAmount,
        behavior: "smooth",
      });

      resetAutoScrollTimer();
    }
  }, []);

  const resetAutoScrollTimer = useCallback(() => {
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }

    if (autoScroll && !isUserInteracting.current && isMounted.current) {
      startAutoScroll();
    }
  }, [autoScroll]);

  const startAutoScroll = useCallback(() => {
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }

    if (
      !autoScroll ||
      !scrollContainerRef.current ||
      isUserInteracting.current
    ) {
      return;
    }

    autoScrollTimerRef.current = setInterval(() => {
      if (
        !scrollContainerRef.current ||
        isUserInteracting.current ||
        !isMounted.current
      ) {
        return;
      }

      const container = scrollContainerRef.current;
      const maxScroll = container.scrollWidth - container.clientWidth;
      const currentScroll = container.scrollLeft;

      if (currentScroll >= maxScroll - 50) {
        if (autoScrollTimerRef.current) {
          clearInterval(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }

        container.scrollTo({
          left: 0,
          behavior: "smooth",
        });

        if (scrollResetTimeoutRef.current) {
          clearTimeout(scrollResetTimeoutRef.current);
        }
        scrollResetTimeoutRef.current = setTimeout(() => {
          if (isMounted.current && autoScroll && !isUserInteracting.current) {
            startAutoScroll();
          }
        }, 500);
      } else {
        const cardWidth =
          container.querySelector(`.${styles.card}`)?.offsetWidth || 250;
        container.scrollBy({
          left: cardWidth,
          behavior: "smooth",
        });
      }
    }, autoScrollInterval);
  }, [autoScroll, autoScrollInterval]);

  // Auto-scroll setup with cleanup
  useEffect(() => {
    isMounted.current = true;

    if (autoScroll && processedData.length > 0) {
      const timer = setTimeout(() => {
        if (isMounted.current) {
          startAutoScroll();
        }
      }, 1000);

      return () => {
        clearTimeout(timer);
        if (autoScrollTimerRef.current) {
          clearInterval(autoScrollTimerRef.current);
          autoScrollTimerRef.current = null;
        }
        if (scrollResetTimeoutRef.current) {
          clearTimeout(scrollResetTimeoutRef.current);
          scrollResetTimeoutRef.current = null;
        }
        isMounted.current = false;
      };
    }

    return () => {
      if (autoScrollTimerRef.current) {
        clearInterval(autoScrollTimerRef.current);
        autoScrollTimerRef.current = null;
      }
      if (scrollResetTimeoutRef.current) {
        clearTimeout(scrollResetTimeoutRef.current);
        scrollResetTimeoutRef.current = null;
      }
      isMounted.current = false;
    };
  }, [autoScroll, startAutoScroll, processedData.length]);

  // Mouse interaction handlers
  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
    isUserInteracting.current = true;
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    isUserInteracting.current = false;
    if (autoScroll && isMounted.current) {
      setTimeout(() => {
        if (!isHovering && !isUserInteracting.current && isMounted.current) {
          startAutoScroll();
        }
      }, 300);
    }
  }, [autoScroll, startAutoScroll, isHovering]);

  // Touch interaction for mobile
  const handleTouchStart = useCallback((e) => {
    setTouchStartX(e.touches[0].clientX);
    setIsDragging(true);
    isUserInteracting.current = true;
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    setTimeout(() => {
      if (!isDragging && !isHovering && isMounted.current) {
        isUserInteracting.current = false;
        if (autoScroll) {
          startAutoScroll();
        }
      }
    }, 300);
  }, [autoScroll, startAutoScroll, isDragging, isHovering]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollPrev();
      }
    },
    [scrollNext, scrollPrev],
  );

  // Clean up on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (autoScrollTimerRef.current) {
        clearInterval(autoScrollTimerRef.current);
        autoScrollTimerRef.current = null;
      }
      if (scrollResetTimeoutRef.current) {
        clearTimeout(scrollResetTimeoutRef.current);
        scrollResetTimeoutRef.current = null;
      }
    };
  }, []);

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.headerTitle}>{title}</h2>
        </div>

        <div
          className={styles.scrollWrapper}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onKeyDown={handleKeyDown}
          role="region"
          aria-label={`اسکرول محصولات ${title}`}
          tabIndex={0}>
          {showArrows && data.length > 1 && (
            <>
              <button
                onClick={scrollPrev}
                className={`${styles.arrow} ${styles.arrowLeft}`}
                aria-label="اسکرول به راست"
                disabled={processedData.length <= 1}>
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
                  aria-hidden="true">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                onClick={scrollNext}
                className={`${styles.arrow} ${styles.arrowRight}`}
                aria-label="اسکرول به چپ"
                disabled={processedData.length <= 1}>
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
                  aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </>
          )}

          <div
            ref={scrollContainerRef}
            className={styles.scrollContainer}
            role="list"
            aria-label={`لیست ${title}`}>
            <div className={styles.cardsWrapper}>
              {processedData.map((product) => {
                const isOutOfStock =
                  product.in_stock === false || product.in_stock === null;
                const hasImageError = imageErrors[product.id];

                return (
                  <Link
                    href={`/product/${product.category_id}/${product.slug}`}
                    key={product.id}
                    className={`${styles.card} ${isOutOfStock ? styles.outOfStockCard : ""}`}
                    role="listitem"
                    aria-label={`مشاهده محصول ${product.title}`}>
                    <div className={styles.imageContainer}>
                      {!product.hasValidImage || hasImageError ? (
                        <div
                          className={styles.imageFallback}
                          aria-hidden="true">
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
                            aria-hidden="true">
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
                          sizes="(max-width: 480px) 160px, (max-width: 768px) 180px, (max-width: 1024px) 220px, 250px"
                          quality={85}
                          loading="lazy"
                          placeholder="blur"
                          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA8A/9k="
                        />
                      )}

                      {isOutOfStock && (
                        <div
                          className={styles.outOfStockBadge}
                          aria-label="ناموجود">
                          <span>ناموجود</span>
                        </div>
                      )}
                    </div>

                    <div className={styles.content}>
                      <h3 className={styles.title}>{product.title}</h3>

                      <div className={styles.priceContainer} dir="rtl">
                        {product.hasDiscount ? (
                          <>
                            <div
                              className={styles.discountBadgeInline}
                              aria-label={`تخفیف ${product.formattedDiscount}`}>
                              {product.formattedDiscount}
                            </div>
                            <div className={styles.priceInfo}>
                              <span
                                className={styles.originalPrice}
                                aria-label={`قیمت اصلی ${product.formattedOriginal}`}>
                                {product.formattedOriginal}
                              </span>
                              <span
                                className={styles.discountedPrice}
                                aria-label={`قیمت با تخفیف ${product.formattedDiscounted}`}>
                                {product.formattedDiscounted}
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className={styles.priceInfo}>
                            <span
                              className={styles.price}
                              aria-label={`قیمت ${product.formattedOriginal}`}>
                              {product.formattedOriginal}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
