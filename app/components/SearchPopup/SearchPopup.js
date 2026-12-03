// app/components/SearchPopup/SearchPopup.jsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Search, Loader, Package, Clock, TriangleAlert } from "lucide-react";
import { createClient } from "../../utils/supabase/client";
import styles from "./SearchPopup.module.css";

const SearchPopup = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const supabase = createClient();

  const popupRef = useRef(null);
  const inputRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Load recent searches from localStorage
  useEffect(() => {
    if (isOpen) {
      try {
        const saved = localStorage.getItem("recentSearches");
        if (saved) {
          setRecentSearches(JSON.parse(saved).slice(0, 5));
        }
      } catch (e) {
        // Ignore
      }
      setSearchTerm("");
      setResults([]);
      setHasSearched(false);
      setError("");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (searchTerm.trim().length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      performSearch(searchTerm.trim());
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm]);

  const performSearch = async (query) => {
    if (!query || query.length < 2) return;

    setIsLoading(true);
    setError("");

    try {
      const { data: products, error: supabaseError } = await supabase
        .from("products")
        .select(
          `
          id,
          title,
          title_en,
          slug,
          category_id,
          main_image
        `,
        )
        .or(
          `title.ilike.%${query}%,title_en.ilike.%${query}%,slug.ilike.%${query}%`,
        )
        .order("title")
        .limit(20);

      if (supabaseError) {
        throw new Error(supabaseError.message || "خطا در جستجو");
      }

      setResults(products || []);
      setHasSearched(true);

      if (products && products.length > 0) {
        saveRecentSearch(query);
      }
    } catch (err) {
      setError(err.message || "خطا در جستجو");
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const saveRecentSearch = (term) => {
    try {
      const saved = localStorage.getItem("recentSearches");
      let searches = saved ? JSON.parse(saved) : [];
      searches = searches.filter((s) => s.toLowerCase() !== term.toLowerCase());
      searches.unshift(term);
      searches = searches.slice(0, 5);
      localStorage.setItem("recentSearches", JSON.stringify(searches));
      setRecentSearches(searches);
    } catch (e) {
      // Ignore
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setResults([]);
    setHasSearched(false);
    inputRef.current?.focus();
  };

  const handleRecentSearchClick = (term) => {
    setSearchTerm(term);
    performSearch(term);
  };

  const handleClearRecentSearches = () => {
    try {
      localStorage.removeItem("recentSearches");
      setRecentSearches([]);
    } catch (e) {
      // Ignore
    }
  };

  const handleResultClick = () => {
    onClose();
  };

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasResults = results.length > 0;
  const noResults = hasSearched && !isLoading && results.length === 0;

  return (
    <div className={styles.overlay}>
      <div className={styles.popup} ref={popupRef}>
        {/* Header with Close Button - Like AuthPopup */}
        <div className={styles.header}>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {/* Search Input Section */}
        <div className={styles.searchSection}>
          <div className={styles.searchInputWrapper}>
            <Search size={20} className={styles.searchIcon} />
            <input
              ref={inputRef}
              type="text"
              className={styles.searchInput}
              placeholder="جستجوی محصولات..."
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
            {isLoading && (
              <Loader className={styles.loadingSpinner} size={20} />
            )}
          </div>
        </div>

        {/* Content */}
        <div className={styles.content}>
          {/* Loading State */}
          {isLoading && (
            <div className={styles.loadingState}>
              <Loader className={styles.spinner} size={32} />
              <p>در حال جستجو...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className={styles.errorState}>
              <span className={styles.errorIcon}>
                <TriangleAlert size={16} />
              </span>
              <p>{error}</p>
            </div>
          )}

          {/* Recent Searches */}
          {!searchTerm && !isLoading && recentSearches.length > 0 && (
            <div className={styles.recentSection}>
              <div className={styles.recentHeader}>
                <span className={styles.recentTitle}>جستجوهای اخیر</span>
                <button
                  className={styles.clearRecentBtn}
                  onClick={handleClearRecentSearches}>
                  پاک کردن
                </button>
              </div>
              <div className={styles.recentList}>
                {recentSearches.map((term, index) => (
                  <button
                    key={index}
                    className={styles.recentItem}
                    onClick={() => handleRecentSearchClick(term)}>
                    <Clock size={16} className={styles.recentIcon} />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {noResults && (
            <div className={styles.emptyState}>
              <Package size={48} className={styles.emptyIcon} />
              <h3>نتیجه‌ای یافت نشد</h3>
              <p>
                برای "{searchTerm}" محصولی پیدا نشد. لطفاً عبارت دیگری را جستجو
                کنید.
              </p>
            </div>
          )}

          {/* Results - Only Image, Title, Title_en */}
          {hasResults && !isLoading && (
            <div className={styles.resultsSection}>
              <div className={styles.resultsHeader}>
                <span className={styles.resultsCount}>
                  {results.length} نتیجه برای "{searchTerm}"
                </span>
              </div>
              <div className={styles.resultsList}>
                {results.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.category_id}/${product.slug}`}
                    className={styles.resultItem}
                    onClick={handleResultClick}>
                    <div className={styles.resultImage}>
                      {product.main_image ? (
                        <Image
                          src={product.main_image}
                          alt={product.title}
                          width={56}
                          height={56}
                          className={styles.resultImageSrc}
                          unoptimized={true}
                        />
                      ) : (
                        <div className={styles.resultImageFallback}>
                          <Package size={24} />
                        </div>
                      )}
                    </div>
                    <div className={styles.resultDetails}>
                      <h4 className={styles.resultTitle}>{product.title}</h4>
                      {product.title_en && (
                        <span className={styles.resultTitleEn}>
                          {product.title_en}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPopup;
