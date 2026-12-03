// app/components/ProductCardWithCart/ProductCardWithCart.jsx
"use client";

import { useAtom } from "jotai";
import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingCart,
  Check,
  Trash2,
} from "lucide-react";
import {
  addToCartAtom,
  cartAtom,
  removeFromCartAtom,
  updateQuantityAtom,
} from "../../store/cartAtom";
import styles from "./ProductCardWithCart.module.css";
import Snapp_pay_logo from "../../assets/png/snapp-pay.png";

// Maximum quantity per variant
const MAX_QUANTITY_PER_VARIANT = 5;

// Convert Persian (۰-۹) and Arabic-Indic (٠-٩) digits to ASCII digits
const toEnglishDigits = (str) => {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
};

// Extract the first numeric value from a size string like "۱۲۵ میل" -> 125
const parseSizeValue = (sizeStr) => {
  if (sizeStr === null || sizeStr === undefined) return NaN;
  const english = toEnglishDigits(sizeStr);
  const match = english.match(/-?\d+(\.\d+)?/);
  return match ? parseFloat(match[0]) : NaN;
};

// Comparator: prefer explicit sortOrder, then numeric value, then string
const compareSizes = (a, b) => {
  // 1) If both items carry a sortOrder, it wins
  const aOrder = a?.sortOrder;
  const bOrder = b?.sortOrder;
  const aHasOrder = typeof aOrder === "number" && !Number.isNaN(aOrder);
  const bHasOrder = typeof bOrder === "number" && !Number.isNaN(bOrder);
  if (aHasOrder && bHasOrder && aOrder !== bOrder) {
    return aOrder - bOrder;
  }

  // 2) Numeric comparison (handles Persian digits: ۲۵ -> 25, ۱۲۵ -> 125)
  const aVal = parseSizeValue(a?.size ?? a?.value ?? a?.name);
  const bVal = parseSizeValue(b?.size ?? b?.value ?? b?.name);
  const aIsNum = !Number.isNaN(aVal);
  const bIsNum = !Number.isNaN(bVal);

  if (aIsNum && bIsNum) {
    if (aVal !== bVal) return aVal - bVal;
    return 0;
  }

  // 3) Numeric before non-numeric (e.g. "S", "M", "L")
  if (aIsNum && !bIsNum) return -1;
  if (!aIsNum && bIsNum) return 1;

  // 4) Fallback: alphabetical
  const aLabel = String(a?.size ?? a?.value ?? a?.name ?? "");
  const bLabel = String(b?.size ?? b?.value ?? b?.name ?? "");
  return aLabel.localeCompare(bLabel);
};

export default function ProductCardWithCart({ product }) {
  const [, addToCart] = useAtom(addToCartAtom);
  const [cart] = useAtom(cartAtom);
  const [, removeFromCart] = useAtom(removeFromCartAtom);
  const [, updateQuantity] = useAtom(updateQuantityAtom);
  const [selectedSizeId, setSelectedSizeId] = useState(null);
  const [selectedColorId, setSelectedColorId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState({});
  const [isZoomed, setIsZoomed] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const [touchEndX, setTouchEndX] = useState(0);

  // Build image array
  const allImages = useMemo(() => {
    const images = [
      product.main_image,
      ...(product.gallery_images || []),
    ].filter((img) => img && img.trim() !== "");
    return images;
  }, [product.main_image, product.gallery_images]);

  // Sorted sizes (small -> big). Handles Persian digits + sortOrder.
  const sortedSizes = useMemo(() => {
    if (!product.sizes || product.sizes.length === 0) return [];
    return [...product.sizes].sort(compareSizes);
  }, [product.sizes]);

  // Check if product has variations
  const hasColors = product.colors && product.colors.length > 0;
  const hasSizes = sortedSizes.length > 0;
  const hasVariations = hasColors || hasSizes;

  // Get selected size and color objects
  const selectedSize = useMemo(() => {
    return sortedSizes.find((s) => s.id === selectedSizeId);
  }, [selectedSizeId, sortedSizes]);

  const selectedColor = useMemo(() => {
    return product.colors?.find((c) => c.id === selectedColorId);
  }, [selectedColorId, product.colors]);

  // Get cart key for current variant
  const getCartKey = () => {
    const colorName = selectedColor?.color_name || "no-color";
    const sizeName = selectedSize?.size || "no-size";
    return `${product.id}-${colorName}-${sizeName}`;
  };

  // Get current quantity in cart for this specific variant
  const getCartQuantityForVariant = () => {
    const colorName = selectedColor?.color_name || "";
    const sizeName = selectedSize?.size || "";

    const existingItem = cart.find((item) => {
      const matchesColor = item.selectedColor === colorName;
      const matchesSize = item.selectedSize === sizeName;
      const matchesProduct = item.id === product.id;

      if (!hasVariations) {
        return item.id === product.id;
      }

      return matchesProduct && matchesColor && matchesSize;
    });

    return existingItem?.quantity || 0;
  };

  // Get the cart item for current variant
  const getCartItem = () => {
    const colorName = selectedColor?.color_name || "";
    const sizeName = selectedSize?.size || "";

    return cart.find((item) => {
      const matchesColor = item.selectedColor === colorName;
      const matchesSize = item.selectedSize === sizeName;
      const matchesProduct = item.id === product.id;

      if (!hasVariations) {
        return item.id === product.id;
      }

      return matchesProduct && matchesColor && matchesSize;
    });
  };

  // Get available stock based on selected variant
  const availableStock = useMemo(() => {
    if (!hasVariations) {
      return product.in_stock ? MAX_QUANTITY_PER_VARIANT : 0;
    }

    if (hasColors && selectedColor) {
      return selectedColor.in_stock ? MAX_QUANTITY_PER_VARIANT : 0;
    }

    if (hasSizes && selectedSize) {
      return selectedSize.in_stock ? MAX_QUANTITY_PER_VARIANT : 0;
    }

    return 0;
  }, [
    selectedColor,
    selectedSize,
    product.in_stock,
    hasColors,
    hasSizes,
    hasVariations,
  ]);

  // Get remaining quantity available for purchase
  const remainingQuantity = useMemo(() => {
    const variantInCart = getCartQuantityForVariant();
    const maxAllowed = MAX_QUANTITY_PER_VARIANT;

    if (availableStock === 0) {
      return 0;
    }

    return Math.max(0, maxAllowed - variantInCart);
  }, [availableStock, cart, selectedColor, selectedSize, hasVariations]);

  // Check if color has stock
  const isColorAvailable = (colorId) => {
    const color = product.colors?.find((c) => c.id === colorId);
    if (!color) return false;
    return color.in_stock === true;
  };

  // Check if size has stock (search in sortedSizes, same objects)
  const isSizeAvailable = (sizeId) => {
    const size = sortedSizes.find((s) => s.id === sizeId);
    if (!size) return false;
    return size.in_stock === true;
  };

  // Auto-select first available color if none selected
  useEffect(() => {
    if (hasColors && !selectedColorId) {
      const firstAvailable = product.colors.find((color) =>
        isColorAvailable(color.id),
      );
      if (firstAvailable) {
        setSelectedColorId(firstAvailable.id);
      }
    }
  }, [product.colors, selectedSizeId, hasColors]);

  // Auto-select first available size (smallest) if none selected
  useEffect(() => {
    if (hasSizes && !selectedSizeId) {
      const firstAvailable = sortedSizes.find((size) =>
        isSizeAvailable(size.id),
      );
      if (firstAvailable) {
        setSelectedSizeId(firstAvailable.id);
      }
    }
  }, [sortedSizes, selectedColorId, hasSizes]);

  // Reset quantity when stock changes or cart changes
  useEffect(() => {
    const maxAvailable = remainingQuantity;

    if (maxAvailable > 0) {
      if (quantity === 0 || quantity > maxAvailable) {
        setQuantity(1);
      }
    } else {
      setQuantity(0);
    }
  }, [remainingQuantity, cart, selectedColor, selectedSize]);

  // Reset image index when main image changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [product.main_image]);

  const handleImageError = (imageUrl) => {
    setImageErrors((prev) => ({ ...prev, [imageUrl]: true }));
  };

  const hasImageError = (imageUrl) => {
    return imageErrors[imageUrl];
  };

  const nextImage = () => {
    if (allImages.length <= 1) return;
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    if (allImages.length <= 1) return;
    setCurrentImageIndex(
      (prev) => (prev - 1 + allImages.length) % allImages.length,
    );
  };

  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    setTouchEndX(e.changedTouches[0].clientX);
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextImage();
      } else {
        prevImage();
      }
    }
  };

  const handleMainImageClick = () => {
    setIsZoomed(!isZoomed);
  };

  const handleAddToCart = () => {
    setErrorMessage("");

    if (hasVariations) {
      if (hasColors && !selectedColorId) {
        setErrorMessage("لطفا رنگ را انتخاب کنید");
        return;
      }
      if (hasSizes && !selectedSizeId) {
        setErrorMessage("لطفا سایز را انتخاب کنید");
        return;
      }
    }

    const maxAvailable = remainingQuantity;

    if (maxAvailable <= 0) {
      const variantInCart = getCartQuantityForVariant();
      if (variantInCart >= MAX_QUANTITY_PER_VARIANT) {
        setErrorMessage(
          `حداکثر ${MAX_QUANTITY_PER_VARIANT} عدد از این تنوع قابل خرید است`,
        );
      } else if (availableStock === 0) {
        setErrorMessage("این تنوع موجود نیست");
      } else {
        setErrorMessage("موجودی این تنوع به اتمام رسیده است");
      }
      return;
    }

    if (quantity > maxAvailable) {
      setErrorMessage(
        `تنها ${maxAvailable} عدد دیگر از این تنوع قابل خرید است`,
      );
      return;
    }

    if (quantity <= 0) {
      setErrorMessage("تعداد باید بیشتر از صفر باشد");
      return;
    }

    const color = hasColors
      ? product.colors.find((c) => c.id === selectedColorId)
      : null;
    const size = hasSizes
      ? sortedSizes.find((s) => s.id === selectedSizeId)
      : null;

    const unitPrice = size?.price || color?.price || product.price;
    const discountedPrice =
      product.discount && product.discount > 0
        ? unitPrice * (1 - product.discount / 100)
        : unitPrice;

    const colorName = color?.color_name || "";
    const colorHex = color?.color_hex || "";
    const sizeName = size?.size || size?.value || size?.name || "";

    const cartItem = {
      id: product.id,
      title: product.title,
      price: unitPrice,
      discount: product.discount,
      main_image: product.main_image,
      selectedColor: colorName,
      selectedColorHex: colorHex,
      selectedSize: sizeName,
      quantity: quantity,
      unitPrice: discountedPrice,
      in_stock: availableStock > 0,
      colorId: selectedColorId || null,
      sizeId: selectedSizeId || null,
    };

    addToCart({
      product: cartItem,
      selectedColor: selectedColorId || null,
      selectedSize: selectedSizeId || null,
      quantity: quantity,
    });

    setIsAdded(true);
    setErrorMessage("");
    setTimeout(() => setIsAdded(false), 2000);
  };

  // Handle removing item from cart
  const handleRemoveFromCart = () => {
    const cartItem = getCartItem();
    if (cartItem) {
      removeFromCart(cartItem.cartKey);
      setErrorMessage("");
    }
  };

  // Handle updating quantity in cart
  const handleUpdateCartQuantity = (newQuantity) => {
    const cartItem = getCartItem();
    if (cartItem) {
      const finalQuantity = Math.min(newQuantity, MAX_QUANTITY_PER_VARIANT);

      if (finalQuantity <= 0) {
        removeFromCart(cartItem.cartKey);
      } else {
        updateQuantity({
          cartKey: cartItem.cartKey,
          quantity: finalQuantity,
        });
      }
      setErrorMessage("");
    }
  };

  const formatPrice = (price) => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(price)
      .toLocaleString("en-US")
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted} تومان`;
  };

  const getDiscountedPrice = (price, discount) => {
    if (discount && discount > 0) {
      return price * (1 - discount / 100);
    }
    return price;
  };

  const formatDiscount = (discount) => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(discount)
      .toString()
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted}٪`;
  };

  const basePrice =
    selectedSize?.price || selectedColor?.price || product.price;
  const hasDiscount = product.discount && product.discount > 0;
  const discountedPrice = getDiscountedPrice(basePrice, product.discount);
  const installmentPrice = discountedPrice / 4;

  const variantInCart = getCartQuantityForVariant();
  const isAtMaxLimit = variantInCart >= MAX_QUANTITY_PER_VARIANT;
  const isOutOfStock =
    (hasVariations && availableStock === 0) ||
    (!hasVariations && !product.in_stock);
  const isInCart = variantInCart > 0;

  const isAddToCartDisabled = () => {
    if (isOutOfStock) return true;
    if (hasColors && !selectedColorId) return true;
    if (hasSizes && !selectedSizeId) return true;
    if (quantity <= 0) return true;
    if (remainingQuantity <= 0) return true;
    return false;
  };

  const getButtonText = () => {
    if (isOutOfStock) return "ناموجود";
    if (hasColors && !selectedColorId && hasSizes && !selectedSizeId)
      return "انتخاب رنگ و سایز";
    if (hasColors && !selectedColorId) return "انتخاب رنگ";
    if (hasSizes && !selectedSizeId) return "انتخاب سایز";
    if (isAdded) return "افزوده شد";
    return "افزودن به سبد خرید";
  };

  const currentImage = allImages[currentImageIndex] || null;

  return (
    <div className={styles.card}>
      {/* Image Carousel Section */}
      <div className={styles.imageSection}>
        <div
          className={`${styles.imageContainer} ${isZoomed ? styles.zoomed : ""}`}
          onClick={handleMainImageClick}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}>
          {!currentImage || hasImageError(currentImage) ? (
            <div className={styles.imageFallback}>
              <span>بدون تصویر</span>
            </div>
          ) : (
            <Image
              src={currentImage}
              width={400}
              height={400}
              className={styles.mainImage}
              priority
              onError={() => handleImageError(currentImage)}
              unoptimized={true}
              alt={`${product.title} - تصویر ${currentImageIndex + 1} از ${allImages.length}`}
            />
          )}

          {/* Out of Stock Badge */}
          {isOutOfStock && (
            <div className={styles.outOfStockBadge}>
              <span>ناموجود</span>
            </div>
          )}

          {/* Image Counter */}
          {allImages.length > 1 && (
            <div className={styles.imageCounter}>
              <span>
                {currentImageIndex + 1} / {allImages.length}
              </span>
            </div>
          )}

          {/* Zoom Hint */}
          <div className={styles.zoomHint}>
            <ZoomIn size={20} />
          </div>

          {/* Navigation Arrows - Always Visible */}
          {allImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className={`${styles.navArrow} ${styles.prevArrow}`}
                aria-label="تصویر قبلی">
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className={`${styles.navArrow} ${styles.nextArrow}`}
                aria-label="تصویر بعدی">
                <ChevronRight size={24} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Product Details Section */}
      <div className={styles.detailsSection}>
        {/* Price and Snapp Pay Section - Flex with space-between */}
        <div className={styles.priceAndSnappSection}>
          {/* Price Section */}
          <div className={styles.priceSection}>
            {hasDiscount ? (
              <>
                <div className={styles.discountBadge}>
                  {formatDiscount(product.discount)}
                </div>
                <div className={styles.priceInfo}>
                  <span className={styles.originalPrice}>
                    {formatPrice(basePrice)}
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
                  <span className={styles.noDiscountText}>تخفیف ندارد</span>
                  <span className={styles.price}>{formatPrice(basePrice)}</span>
                </div>
              </>
            )}
          </div>

          {/* Snapp Pay Section - Styled like price section */}
          <div className={styles.snappPaySection}>
            <div className={styles.snappPayLogo}>
              <Image src={Snapp_pay_logo} unoptimized alt="لوگوی اسنپ پی" />
            </div>
            <div className={styles.snappPayInfo}>
              <span className={styles.snappPayInstallment}>
                {formatPrice(installmentPrice)}
              </span>
              <span className={styles.snappPayLabel}>۴قسط بدون چک و ضامن</span>
            </div>
          </div>
        </div>

        {/* Color Selection - Compact with selected name display */}
        {hasColors && (
          <div className={styles.optionGroup}>
            <div className={styles.optionHeader}>
              <label className={styles.optionLabel}>
                رنگ: {selectedColor?.color_name}
              </label>
            </div>
            <div className={styles.colorOptions}>
              {product.colors.map((color) => {
                const isAvailable = isColorAvailable(color.id);
                const isSelected = selectedColorId === color.id;

                return (
                  <button
                    key={color.id}
                    onClick={() => isAvailable && setSelectedColorId(color.id)}
                    className={`${styles.colorBtn} ${isSelected ? styles.selected : ""} ${!isAvailable ? styles.disabled : ""}`}
                    disabled={!isAvailable}
                    title={color.color_name}>
                    <span
                      className={styles.colorSwatch}
                      style={{ backgroundColor: color.color_hex || "#000" }}
                    />
                    {isSelected && (
                      <div className={styles.colorCheckmark}>
                        <Check size={10} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size Selection - Radio Input style (sorted small -> big) */}
        {hasSizes && (
          <div className={styles.optionGroup}>
            <div className={styles.optionHeader}>
              <label className={styles.optionLabel}>
                سایز:{" "}
                {selectedSize?.size ??
                  selectedSize?.value ??
                  selectedSize?.name}
              </label>
            </div>
            <div className={styles.sizeOptions}>
              {sortedSizes.map((size) => {
                const isAvailable = isSizeAvailable(size.id);
                const isSelected = selectedSizeId === size.id;
                const sizeLabelText = size.size ?? size.value ?? size.name;

                return (
                  <label
                    key={size.id}
                    className={`${styles.sizeLabel} ${isSelected ? styles.selected : ""} ${!isAvailable ? styles.disabled : ""}`}>
                    <input
                      type="radio"
                      name={`size-${product.id}`}
                      value={size.id}
                      checked={isSelected}
                      onChange={() => isAvailable && setSelectedSizeId(size.id)}
                      disabled={!isAvailable}
                      className={styles.sizeRadio}
                    />
                    <span className={styles.sizeValue}>{sizeLabelText}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Stock Status */}
        <div className={styles.stockStatus}>
          {isOutOfStock ? (
            <span className={styles.outOfStock}>ناموجود</span>
          ) : (
            <>
              <span className={styles.inStock}>موجود</span>
              {variantInCart > 0 && (
                <span className={styles.cartQuantity}>
                  {variantInCart} از {MAX_QUANTITY_PER_VARIANT} در سبد
                </span>
              )}
            </>
          )}
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className={styles.errorMessage}>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Quantity and Add to Cart */}
        <div className={styles.actionSection}>
          {isInCart ? (
            <div className={styles.cartManagement}>
              <div className={styles.quantityControl}>
                <button
                  onClick={() => handleUpdateCartQuantity(variantInCart - 1)}
                  className={styles.qtyBtn}
                  disabled={variantInCart <= 1}>
                  <Minus size={16} />
                </button>
                <span className={styles.cartQuantityDisplay}>
                  {variantInCart}
                </span>
                <button
                  onClick={() => {
                    if (variantInCart < MAX_QUANTITY_PER_VARIANT) {
                      handleUpdateCartQuantity(variantInCart + 1);
                    }
                  }}
                  className={styles.qtyBtn}
                  disabled={variantInCart >= MAX_QUANTITY_PER_VARIANT}>
                  <Plus size={16} />
                </button>
              </div>
              <button
                onClick={handleRemoveFromCart}
                className={styles.removeFromCartBtn}
                aria-label="حذف از سبد خرید">
                <Trash2 size={18} />
              </button>
            </div>
          ) : (
            <>
              <div className={styles.quantityControl}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className={styles.qtyBtn}
                  disabled={isOutOfStock || quantity <= 1}>
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  min="1"
                  max={remainingQuantity || 1}
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 1;
                    const max = remainingQuantity || 1;
                    setQuantity(Math.min(Math.max(1, val), max));
                  }}
                  className={styles.quantityInput}
                  disabled={isOutOfStock}
                />
                <button
                  onClick={() => {
                    const max = remainingQuantity || 1;
                    setQuantity(Math.min(quantity + 1, max));
                  }}
                  className={styles.qtyBtn}
                  disabled={isOutOfStock || quantity >= remainingQuantity}>
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className={`${styles.addToCartBtn} ${isAdded ? styles.added : ""}`}
                disabled={isAddToCartDisabled()}>
                {isAdded ? <Check size={18} /> : <ShoppingCart size={18} />}
                <span>{getButtonText()}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
