// app/components/CartDrawer/CartDrawer.jsx
"use client";

import { useAtom } from "jotai";
import { useState, useEffect } from "react";
import {
  cartAtom,
  cartTotalAtom,
  cartCountAtom,
  updateQuantityAtom,
  removeFromCartAtom,
} from "../../store/cartAtom";
import { Empty } from "antd";
import Image from "next/image";
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  AlertCircle,
  Package,
} from "lucide-react";
import styles from "./CartDrawer.module.css";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";

const MAX_QUANTITY_PER_VARIANT = 5;

export default function CartDrawer({ isOpen, onClose, onOpenAuth }) {
  const [cart] = useAtom(cartAtom);
  const [total] = useAtom(cartTotalAtom);
  const [count] = useAtom(cartCountAtom);
  const [, updateQuantity] = useAtom(updateQuantityAtom);
  const [, removeFromCart] = useAtom(removeFromCartAtom);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [stockErrors, setStockErrors] = useState({});
  const [imageErrors, setImageErrors] = useState({});
  const { user } = useAuth();
  const router = useRouter();

  const persianNumbers = (price) => {
    if (!price && price !== 0) return "۰";
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(price)
      .toLocaleString("en-US")
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted}`;
  };
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const formatPrice = (price) => {
    return Math.round(price).toLocaleString("fa-IR");
  };

  const getAvailableStock = (item) => {
    if (item.in_stock === false) {
      return 0;
    }
    return MAX_QUANTITY_PER_VARIANT;
  };

  const handleQuantityChange = (item, newQuantity) => {
    const maxStock = getAvailableStock(item);

    if (newQuantity < 1) {
      removeFromCart(item.cartKey);
      return;
    }

    if (newQuantity > maxStock) {
      setStockErrors({
        ...stockErrors,
        [item.cartKey]: `حداکثر ${maxStock} عدد از این تنوع قابل خرید است`,
      });

      setTimeout(() => {
        updateQuantity({ cartKey: item.cartKey, quantity: maxStock });
        setStockErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[item.cartKey];
          return newErrors;
        });
      }, 2000);

      return;
    }

    if (stockErrors[item.cartKey]) {
      const newErrors = { ...stockErrors };
      delete newErrors[item.cartKey];
      setStockErrors(newErrors);
    }

    updateQuantity({ cartKey: item.cartKey, quantity: newQuantity });
  };

  const handleRemoveItem = (cartKey) => {
    removeFromCart(cartKey);
    if (stockErrors[cartKey]) {
      const newErrors = { ...stockErrors };
      delete newErrors[cartKey];
      setStockErrors(newErrors);
    }
  };

  const handleCheckout = () => {
    const hasStockError = Object.keys(stockErrors).length > 0;
    if (hasStockError) {
      alert("لطفاً خطاهای موجودی را برطرف کنید");
      return;
    }

    if (cart.length === 0) {
      return;
    }

    if (!user) {
      onClose();

      if (onOpenAuth) {
        setTimeout(() => {
          onOpenAuth();
        }, 300);
      } else {
        router.push("/?showLogin=true");
      }
      return;
    }

    setIsCheckingOut(true);

    setTimeout(() => {
      setIsCheckingOut(false);
      router.push("/payment");
      onClose();
    }, 1500);
  };

  // Image fallback handler - similar to SearchPopup
  const handleImageError = (cartKey) => {
    setImageErrors((prev) => ({
      ...prev,
      [cartKey]: true,
    }));
  };

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayVisible : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : styles.drawerClosed}`}
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید">
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <ShoppingBag size={20} />
            <span>سبد خرید</span>
            {count > 0 && (
              <span className={styles.itemCount}>
                {persianNumbers(count)} کالا
              </span>
            )}
          </div>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="بستن سبد خرید">
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          {cart.length === 0 ? (
            <div className={styles.emptyCart}>
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <h3 style={{ fontFamily: "var(--font-yekan)" }}>
                    سبد خرید خالی است
                  </h3>
                }
              />
              <p>برای خرید، محصولات مورد نظر خود را به سبد خرید اضافه کنید</p>
            </div>
          ) : (
            <>
              <div className={styles.itemsList}>
                {cart.map((item) => {
                  const hasDiscount = item.discount && item.discount > 0;
                  const maxStock = getAvailableStock(item);
                  const hasStockError = stockErrors[item.cartKey];
                  const isAtMaxStock =
                    item.quantity >= maxStock || maxStock <= 0;
                  const hasImageError = imageErrors[item.cartKey];

                  return (
                    <div key={item.cartKey} className={styles.cartItem}>
                      <div className={styles.itemImage}>
                        {hasImageError || !item.main_image ? (
                          <div className={styles.itemImageFallback}>
                            <Package size={24} />
                          </div>
                        ) : (
                          <Image
                            src={item.main_image}
                            alt={item.title}
                            width={60}
                            height={60}
                            className={styles.itemImageSrc}
                            unoptimized={true}
                            onError={() => handleImageError(item.cartKey)}
                          />
                        )}
                      </div>

                      <div className={styles.itemDetails}>
                        <div className={styles.itemTitle}>{item.title}</div>

                        <div className={styles.itemVariants}>
                          {item.selectedColor && item.selectedColor !== "" && (
                            <span className={styles.variantBadge}>
                              <span
                                className={styles.colorDot}
                                style={{
                                  backgroundColor:
                                    item.selectedColorHex || "#000",
                                }}
                              />
                              {item.selectedColor}
                            </span>
                          )}
                          {item.selectedSize && item.selectedSize !== "" && (
                            <span className={styles.variantBadge}>
                              سایز {item.selectedSize}
                            </span>
                          )}
                        </div>

                        {hasStockError && (
                          <div className={styles.stockError}>
                            <AlertCircle size={14} />
                            <span>{hasStockError}</span>
                          </div>
                        )}

                        <div className={styles.itemActions}>
                          <div className={styles.itemPrice}>
                            {hasDiscount ? (
                              <>
                                <span className={styles.originalPrice}>
                                  {formatPrice(item.price)} تومان
                                </span>
                                <span className={styles.currentPrice}>
                                  {formatPrice(item.unitPrice)} تومان
                                </span>
                              </>
                            ) : (
                              <span className={styles.currentPrice}>
                                {formatPrice(item.unitPrice)} تومان
                              </span>
                            )}
                          </div>

                          <div className={styles.itemControls}>
                            <div className={styles.quantityControl}>
                              <button
                                onClick={() =>
                                  handleQuantityChange(item, item.quantity - 1)
                                }
                                className={styles.qtyBtn}
                                disabled={item.quantity <= 1}
                                aria-label="کاهش تعداد">
                                <Minus size={14} />
                              </button>
                              <span className={styles.quantity}>
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  handleQuantityChange(item, item.quantity + 1)
                                }
                                className={`${styles.qtyBtn} ${isAtMaxStock ? styles.qtyBtnDisabled : ""}`}
                                disabled={isAtMaxStock}
                                aria-label="افزایش تعداد">
                                <Plus size={14} />
                              </button>
                            </div>

                            <button
                              onClick={() => handleRemoveItem(item.cartKey)}
                              className={styles.removeBtn}
                              aria-label="حذف از سبد خرید">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={styles.footer}>
                <div className={styles.footerRow}>
                  <span className={styles.footerLabel}>جمع کل:</span>
                  <span className={styles.footerTotal}>
                    {formatPrice(total)} تومان
                  </span>
                </div>

                {Object.keys(stockErrors).length > 0 && (
                  <div className={styles.footerError}>
                    <AlertCircle size={16} />
                    <span>برخی محصولات بیشتر از حد مجاز انتخاب شده‌اند</span>
                  </div>
                )}

                <button
                  onClick={handleCheckout}
                  className={`${styles.checkoutBtn} ${Object.keys(stockErrors).length > 0 ? styles.checkoutBtnError : ""}`}
                  disabled={
                    isCheckingOut ||
                    cart.length === 0 ||
                    Object.keys(stockErrors).length > 0
                  }>
                  {isCheckingOut
                    ? "در حال ثبت..."
                    : !user
                      ? "ورود برای ادامه خرید"
                      : "ثبت سفارش"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
