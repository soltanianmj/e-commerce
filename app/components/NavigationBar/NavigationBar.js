// app/components/NavigationBar/NavigationBar.jsx
"use client";
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Logo from "../../assets/svg/logo.svg";
import Logo_light from "../../assets/svg/logo-light.svg";
import Image from "next/image";
import {
  ShoppingCart,
  User,
  Search,
  ChevronDown,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  LogOut,
} from "lucide-react";
import styles from "./NavigationBar.module.css";
import AuthPopup from "../AuthPopup/AuthPopup";
import CartDrawer from "../CartDrawer/CartDrawer";
import SearchPopup from "../SearchPopup/SearchPopup";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { useAuth } from "../../context/AuthContext";
import { useAtom } from "jotai";
import { cartCountAtom } from "../../store/cartAtom";
import { convertCategoriesToNavItems } from "../../utils/categoryUtils";
import categoriesData from "../../data/categories.json";
import { useTheme } from "../../context/ThemeContext";

export const navItems = convertCategoriesToNavItems(categoriesData);

const otherLinks = [
  { key: "shop", name: "فروشگاه", href: "/product" },
  { key: "brands", name: "برندها", href: "/brands" },
  { key: "about", name: "درباره ما", href: "/about" },
  { key: "contact", name: "تماس با ما", href: "/contact" },
];

// Default category key (first item in navItems)
const DEFAULT_CATEGORY_KEY = navItems.length > 0 ? navItems[0].key : null;

const NavigationBar = () => {
  // State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState([]);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeSubCategory, setActiveSubCategory] = useState(null);
  const [selectedCategoryKey, setSelectedCategoryKey] = useState(null);
  const [authPopupOpen, setAuthPopupOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchPopupOpen, setSearchPopupOpen] = useState(false);
  const { theme } = useTheme();

  // Mobile state
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [mobileExpandedCategory, setMobileExpandedCategory] = useState(null);
  const [mobileExpandedSubCategory, setMobileExpandedSubCategory] =
    useState(null);

  // Auth context
  const { user, logout } = useAuth();

  // Cart count
  const [cartCount] = useAtom(cartCountAtom);

  // Refs
  const dropdownRef = useRef(null);
  const categoriesButtonRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const persianNumbers = (price) => {
    if (!price && price !== 0) return "۰";
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(price)
      .toLocaleString("en-US")
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted}`;
  };

  // ===== Menu Management Functions =====
  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => {
      const newState = !prev;
      document.body.style.overflow = newState ? "hidden" : "auto";
      if (!newState) {
        setCategoriesOpen(false);
        setExpandedCategories([]);
        setActiveCategory(null);
        setActiveSubCategory(null);
        setSelectedCategoryKey(null);
        setMobileCategoriesOpen(false);
        setMobileExpandedCategory(null);
        setMobileExpandedSubCategory(null);
      }
      return newState;
    });
  };

  const toggleMobileCategories = () => {
    setMobileCategoriesOpen((prev) => {
      const newState = !prev;
      if (newState && DEFAULT_CATEGORY_KEY) {
        // Open default category when opening mobile categories
        setMobileExpandedCategory(DEFAULT_CATEGORY_KEY);
        setMobileExpandedSubCategory(null);
      } else if (!newState) {
        setMobileExpandedCategory(null);
        setMobileExpandedSubCategory(null);
      }
      return newState;
    });
  };

  const toggleMobileCategory = (key) => {
    setMobileExpandedCategory((prev) => (prev === key ? null : key));
    setMobileExpandedSubCategory(null);
  };

  const toggleMobileSubCategory = (key) => {
    setMobileExpandedSubCategory((prev) => (prev === key ? null : key));
  };

  const toggleCategoriesDropdown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCategoriesOpen((prev) => {
      const newState = !prev;
      if (newState) {
        // Open default category when opening dropdown
        if (DEFAULT_CATEGORY_KEY) {
          setSelectedCategoryKey(DEFAULT_CATEGORY_KEY);
          setActiveCategory(DEFAULT_CATEGORY_KEY);
          setActiveSubCategory(null);
        }
      } else {
        setActiveCategory(null);
        setActiveSubCategory(null);
        setSelectedCategoryKey(null);
      }
      return newState;
    });
  };

  const selectCategory = (key, e) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedCategoryKey((prev) => (prev === key ? null : key));
    setActiveCategory(key);
    setActiveSubCategory(null);
  };

  const selectSubCategory = (subKey, e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveSubCategory((prev) => (prev === subKey ? null : subKey));
  };

  const handleLogout = async () => {
    await logout();
    if (mobileMenuOpen) {
      toggleMobileMenu();
    }
  };

  const openCartDrawer = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCartDrawerOpen(true);
  };

  const handleMobileSearchClick = () => {
    toggleMobileMenu();
    setTimeout(() => {
      setSearchPopupOpen(true);
    }, 350);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        categoriesButtonRef.current &&
        !categoriesButtonRef.current.contains(event.target)
      ) {
        setCategoriesOpen(false);
        setActiveCategory(null);
        setActiveSubCategory(null);
        setSelectedCategoryKey(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }, []);

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setCategoriesOpen(false);
        setActiveCategory(null);
        setActiveSubCategory(null);
        setSelectedCategoryKey(null);
        setMobileMenuOpen(false);
        document.body.style.overflow = "auto";
        setMobileCategoriesOpen(false);
        setMobileExpandedCategory(null);
        setMobileExpandedSubCategory(null);
        setAuthPopupOpen(false);
        setCartDrawerOpen(false);
        setSearchPopupOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ===== Render Desktop Submenu =====
  const renderDesktopSubmenuSide = () => {
    if (!selectedCategoryKey) return null;

    const category = navItems.find((item) => item.key === selectedCategoryKey);
    if (!category || !category.hasSubmenu) return null;

    return (
      <div className={styles.desktopSidePanel}>
        {/* <div className={styles.sidePanelHeader}>
          <button
            className={styles.sidePanelBack}
            onClick={() => {
              setSelectedCategoryKey(null);
              setActiveCategory(null);
              setActiveSubCategory(null);
            }}
            aria-label="بازگشت">
            <ChevronRight size={14} />
            <span>بازگشت</span>
          </button>
        </div> */}

        <div className={styles.sidePanelContent}>
          {category.submenu.map((subItem) => (
            <div key={subItem.href} className={styles.sidePanelCategory}>
              {subItem.hasSubmenu ? (
                <>
                  <div
                    className={`${styles.sidePanelCategoryHeader} ${
                      activeSubCategory === subItem.href ? styles.active : ""
                    }`}
                    onClick={(e) => selectSubCategory(subItem.href, e)}>
                    <span className={styles.sidePanelCategoryName}>
                      {subItem.name}
                    </span>
                    <ChevronLeft size={14} className={styles.sidePanelArrow} />
                  </div>

                  {activeSubCategory === subItem.href && (
                    <div className={styles.sidePanelSubMenu}>
                      {subItem.submenu.map((subSubItem) => (
                        <Link
                          key={subSubItem.href}
                          href={subSubItem.href}
                          className={styles.sidePanelSubLink}
                          onClick={() => {
                            setCategoriesOpen(false);
                            setActiveCategory(null);
                            setActiveSubCategory(null);
                            setSelectedCategoryKey(null);
                          }}>
                          {subSubItem.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href={subItem.href}
                  className={styles.sidePanelCategoryLink}
                  onClick={() => {
                    setCategoriesOpen(false);
                    setActiveCategory(null);
                    setActiveSubCategory(null);
                    setSelectedCategoryKey(null);
                  }}>
                  {subItem.name}
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ===== Render Mobile Submenu =====
  const renderMobileSubmenu = (items, level = 1, parentKey = null) => {
    if (!items || items.length === 0) return null;

    return (
      <ul
        className={`${styles.mobileSubmenu} ${styles[`mobileLevel${level}`]}`}>
        {items.map((item) => {
          const subKey = parentKey ? `${parentKey}-${item.href}` : item.href;
          const isExpanded =
            level === 1
              ? mobileExpandedSubCategory === item.href
              : mobileExpandedSubCategory === subKey;

          return (
            <li key={item.href} className={styles.mobileSubmenuItem}>
              {item.hasSubmenu ? (
                <>
                  <div
                    className={styles.mobileSubmenuHeader}
                    onClick={() => {
                      if (level === 1) {
                        toggleMobileSubCategory(item.href);
                      } else {
                        toggleMobileSubCategory(subKey);
                      }
                    }}>
                    <span className={styles.mobileSubmenuName}>
                      {item.name}
                    </span>
                    <span
                      className={`${styles.expandIcon} ${
                        isExpanded ? styles.expandIconRotated : ""
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (level === 1) {
                          toggleMobileSubCategory(item.href);
                        } else {
                          toggleMobileSubCategory(subKey);
                        }
                      }}>
                      {isExpanded ? <Minus size={18} /> : <Plus size={18} />}
                    </span>
                  </div>
                  {isExpanded &&
                    renderMobileSubmenu(item.submenu, level + 1, subKey)}
                </>
              ) : (
                <Link
                  href={item.href}
                  className={styles.mobileSubmenuLink}
                  onClick={() => {
                    toggleMobileMenu();
                  }}>
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  // ==============================
  // Main JSX
  // ==============================
  return (
    <nav className={styles.navbar} dir="rtl">
      <div className={styles.container}>
        {/* ===== Top Section: Logo & Icons ===== */}
        <div className={styles.topSection}>
          <Link href="/" className={styles.logo}>
            <Image
              src={theme === "dark" ? Logo : Logo_light}
              alt="آولیس"
              width={100}
              height={33}
              className={styles.logoImage}
              priority
            />
          </Link>

          <div className={styles.topIcons}>
            {/* ThemeToggle - Visible on desktop, hidden on mobile */}
            <div className={styles.themeToggleDesktop}>
              <ThemeToggle />
            </div>

            <button
              onClick={() => setSearchPopupOpen(true)}
              className={styles.iconButton}
              aria-label="جستجو">
              <Search size={20} />
            </button>

            {/* Cart Button with Badge */}
            <button
              onClick={openCartDrawer}
              className={styles.iconButton}
              aria-label="سبد خرید">
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className={styles.cartBadge}>
                  {persianNumbers(cartCount)}
                </span>
              )}
            </button>

            {user ? (
              <button
                onClick={handleLogout}
                className={styles.iconButton}
                aria-label="خروج از حساب کاربری"
                title="خروج از حساب کاربری">
                <LogOut size={20} />
              </button>
            ) : (
              <button
                onClick={() => setAuthPopupOpen(true)}
                className={styles.iconButton}
                aria-label="پروفایل کاربری">
                <User size={20} />
              </button>
            )}

            <button
              className={`${styles.mobileToggle} ${
                mobileMenuOpen ? styles.mobileToggleActive : ""
              }`}
              onClick={toggleMobileMenu}
              aria-label={mobileMenuOpen ? "بستن منو" : "باز کردن منو"}>
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* ===== Bottom Section: Desktop Menu ===== */}
        <div className={styles.bottomSection}>
          <ul className={styles.desktopMenu}>
            <li className={styles.menuItem}>
              <button
                ref={categoriesButtonRef}
                className={`${styles.menuLink} ${styles.categoriesButton} ${
                  categoriesOpen ? styles.active : ""
                }`}
                onClick={toggleCategoriesDropdown}
                aria-expanded={categoriesOpen}
                aria-haspopup="true">
                <Menu size={16} className={styles.categoriesMenuIcon} />
                دسته بندی
                <ChevronDown
                  size={14}
                  className={`${styles.dropdownIcon} ${
                    categoriesOpen ? styles.dropdownIconRotated : ""
                  }`}
                />
              </button>

              {categoriesOpen && (
                <div
                  className={styles.categoriesDropdown}
                  ref={dropdownRef}
                  role="menu">
                  <div className={styles.dropdownWrapper}>
                    {/* Main categories list */}
                    <div className={styles.dropdownCategoriesList}>
                      {navItems.map((item) => (
                        <div
                          key={item.key}
                          className={`${styles.dropdownCategory} ${
                            selectedCategoryKey === item.key
                              ? styles.active
                              : ""
                          }`}>
                          {item.hasSubmenu ? (
                            <div
                              className={styles.dropdownCategoryToggle}
                              onClick={(e) => selectCategory(item.key, e)}
                              aria-current={
                                selectedCategoryKey === item.key
                                  ? "true"
                                  : undefined
                              }>
                              <span>{item.name}</span>
                              <span className={styles.categoryArrow}>
                                <ChevronLeft size={18} />
                              </span>
                            </div>
                          ) : (
                            <Link
                              href={item.href}
                              className={styles.dropdownCategoryLink}
                              onClick={() => {
                                setCategoriesOpen(false);
                                setActiveCategory(null);
                                setActiveSubCategory(null);
                                setSelectedCategoryKey(null);
                              }}>
                              <span>{item.name}</span>
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Side panel for submenu */}
                    <div className={styles.dropdownSidePanel}>
                      {renderDesktopSubmenuSide()}
                    </div>
                  </div>
                </div>
              )}
            </li>

            {otherLinks.map((link) => (
              <li key={link.key} className={styles.menuItem}>
                <Link href={link.href} className={styles.menuLink}>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ===== Mobile Overlay ===== */}
        <div
          className={`${styles.mobileOverlay} ${
            mobileMenuOpen ? styles.mobileOverlayActive : ""
          }`}
          onClick={toggleMobileMenu}
        />

        {/* ===== Mobile Drawer ===== */}
        <div
          ref={mobileMenuRef}
          className={`${styles.mobileMenu} ${
            mobileMenuOpen ? styles.mobileMenuOpen : ""
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="منو">
          <div className={styles.mobileDrawerHeader}>
            <Link
              href="/"
              className={styles.mobileDrawerLogo}
              onClick={toggleMobileMenu}>
              <Image
                src={theme === "dark" ? Logo : Logo_light}
                alt="آولیس"
                width={90}
                height={30}
                className={styles.mobileLogoImage}
                priority
              />
            </Link>
            <button
              className={styles.mobileDrawerClose}
              onClick={toggleMobileMenu}
              aria-label="بستن منو">
              <X size={20} />
            </button>
          </div>

          <div className={styles.mobileDrawerContent}>
            {/* Mobile Search Input */}
            <div className={styles.mobileSearchWrapper}>
              <button
                onClick={handleMobileSearchClick}
                className={styles.mobileSearchInput}
                aria-label="جستجو">
                <Search size={20} className={styles.mobileSearchIcon} />
                <span>جستجوی محصولات...</span>
              </button>
            </div>

            <div className={styles.mobileIcons}>
              {/* Mobile Cart Button with Badge */}
              <button
                onClick={() => {
                  toggleMobileMenu();
                  setTimeout(() => {
                    setCartDrawerOpen(true);
                  }, 300);
                }}
                className={styles.mobileIconLink}>
                <ShoppingCart size={18} />
                <span>سبد خرید</span>
                {cartCount > 0 && (
                  <span className={styles.mobileCartBadge}>
                    {persianNumbers(cartCount)}
                  </span>
                )}
              </button>

              {user ? (
                <button
                  onClick={handleLogout}
                  className={`${styles.mobileIconLink} ${styles.mobileLogoutButton}`}>
                  <LogOut size={18} />
                  <span>خروج</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    toggleMobileMenu();
                    setTimeout(() => {
                      setAuthPopupOpen(true);
                    }, 300);
                  }}
                  className={styles.mobileIconLink}>
                  <User size={18} />
                  <span>ورود</span>
                </button>
              )}
            </div>

            <div className={styles.mobileCategorySection}>
              <div
                className={`${styles.mobileMenuLink} ${styles.mobileCategoryHeader}`}
                onClick={toggleMobileCategories}>
                <span>دسته بندی</span>
                <span
                  className={`${styles.expandIcon} ${
                    mobileCategoriesOpen ? styles.expandIconRotated : ""
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMobileCategories();
                  }}>
                  {mobileCategoriesOpen ? (
                    <Minus size={20} />
                  ) : (
                    <Plus size={20} />
                  )}
                </span>
              </div>
              {mobileCategoriesOpen && (
                <div className={styles.mobileCategoriesWrapper}>
                  {navItems.map((item) => (
                    <div key={item.key} className={styles.mobileMenuItem}>
                      <div className={styles.mobileMenuLink}>
                        {item.hasSubmenu ? (
                          <span
                            className={styles.mobileCategoryToggle}
                            onClick={() => toggleMobileCategory(item.key)}>
                            {item.name}
                          </span>
                        ) : (
                          <Link
                            href={item.href}
                            className={styles.mobileCategoryLink}
                            onClick={toggleMobileMenu}>
                            {item.name}
                          </Link>
                        )}
                        {item.hasSubmenu && (
                          <span
                            className={`${styles.expandIcon} ${
                              mobileExpandedCategory === item.key
                                ? styles.expandIconRotated
                                : ""
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleMobileCategory(item.key);
                            }}>
                            {mobileExpandedCategory === item.key ? (
                              <Minus size={20} />
                            ) : (
                              <Plus size={20} />
                            )}
                          </span>
                        )}
                      </div>
                      {item.hasSubmenu &&
                        mobileExpandedCategory === item.key &&
                        renderMobileSubmenu(item.submenu, 1)}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.mobileOtherLinksDivider} />

            {otherLinks.map((link) => (
              <div key={link.key} className={styles.mobileMenuItem}>
                <Link
                  href={link.href}
                  className={styles.mobileMenuLink}
                  onClick={toggleMobileMenu}>
                  {link.name}
                </Link>
              </div>
            ))}

            {/* ThemeToggle - Visible on mobile only (at the bottom) */}
            <div className={styles.mobileThemeToggleWrapper}>
              <div className={styles.mobileThemeToggleDivider} />
              <div className={styles.mobileThemeToggle}>
                <ThemeToggle />
                <span className={styles.mobileThemeToggleLabel}>تغییر تم</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Auth Popup */}
      <AuthPopup
        isOpen={authPopupOpen}
        onClose={() => setAuthPopupOpen(false)}
        onLoginSuccess={() => {
          setAuthPopupOpen(false);
        }}
      />

      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onOpenAuth={() => setAuthPopupOpen(true)}
      />

      {/* Search Popup */}
      <SearchPopup
        isOpen={searchPopupOpen}
        onClose={() => setSearchPopupOpen(false)}
      />
    </nav>
  );
};

export default NavigationBar;
