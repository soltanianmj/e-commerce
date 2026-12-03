// app/brands/BrandsClient.js
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { Search, X, Package } from "lucide-react";

export default function BrandsClient({ brandsData }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredBrands, setFilteredBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Sort brands alphabetically by name
  const sortedBrands = [...brandsData].sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchTerm.trim().length < 1) {
      setFilteredBrands([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(searchTerm.trim());
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm]);

  const performSearch = (query) => {
    if (!query || query.length < 1) {
      setFilteredBrands([]);
      setIsLoading(false);
      return;
    }

    const results = sortedBrands.filter(
      (brand) =>
        brand.name.toLowerCase().includes(query.toLowerCase()) ||
        (brand.persian_name && brand.persian_name.includes(query)) ||
        (brand.description &&
          brand.description.toLowerCase().includes(query.toLowerCase())),
    );

    setFilteredBrands(results);
    setIsLoading(false);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setFilteredBrands([]);
    setIsLoading(false);
    inputRef.current?.focus();
  };

  const displayBrands =
    searchTerm.trim().length > 0 ? filteredBrands : sortedBrands;

  return (
    <>
      {/* Search Input */}
      <div className={styles.searchWrapper}>
        <div className={styles.searchContainer}>
          <div className={styles.searchInputWrapper}>
            <Search size={20} className={styles.searchIcon} />
            <input
              ref={inputRef}
              type="text"
              className={styles.searchInput}
              placeholder="جستجوی برند..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              dir="rtl"
            />
            {searchTerm && (
              <button
                className={styles.clearButton}
                onClick={handleClearSearch}
                aria-label="پاک کردن جستجو">
                <X size={18} />
              </button>
            )}
            {isLoading && <div className={styles.loadingSpinner}></div>}
          </div>
        </div>
      </div>

      <div className={styles.brandGrid}>
        {displayBrands.length > 0 ? (
          displayBrands.map((brand) => (
            <Link
              href={`/brands/${brand.slug}`}
              key={brand.id}
              className={styles.brandCard}>
              <div className={styles.brandContent}>
                <h3 className={styles.brandName}>
                  {brand.name.toLocaleUpperCase()}
                </h3>
                <p className={styles.brandDescription}>{brand.persian_name}</p>
              </div>
            </Link>
          ))
        ) : searchTerm.trim().length > 0 && !isLoading ? (
          <div className={styles.noResults}>
            <Package size={48} className={styles.noResultsIcon} />
            <h3>نتیجه‌ای یافت نشد</h3>
            <p>برندی با این نام پیدا نشد. لطفاً دوباره جستجو کنید.</p>
          </div>
        ) : null}
      </div>
    </>
  );
}
