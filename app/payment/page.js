// app/payment/page.jsx
"use client";

import { useAtom } from "jotai";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  cartAtom,
  cartTotalAtom,
  cartCountAtom,
  clearCartAtom,
} from "../store/cartAtom";
import { useAuth } from "../context/AuthContext";
import {
  Loader,
  CheckCircle,
  AlertCircle,
  ShoppingBag,
  Package,
} from "lucide-react";
import styles from "./payment.module.css";

// لوگوهای درگاه‌ها
import ZibalLogo from "../assets/webp/zibal.png";
import SnappPayLogo from "../assets/webp/snapp-pay.webp";

export default function PaymentPage() {
  const [cart] = useAtom(cartAtom);
  const [total] = useAtom(cartTotalAtom);
  const [cartCount] = useAtom(cartCountAtom);
  const [, clearCart] = useAtom(clearCartAtom);
  const { user } = useAuth();
  const router = useRouter();

  // State برای جلوگیری از Hydration mismatch
  const [mounted, setMounted] = useState(false);
  const [count, setCount] = useState(0);
  const [isCartEmpty, setIsCartEmpty] = useState(true);

  // State برای انتخاب درگاه
  const [selectedGateway, setSelectedGateway] = useState("zibal");

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    postalCode: "",
    city: "",
    orderNotes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  // State for image errors
  const [imageErrors, setImageErrors] = useState({});

  // بعد از mount شدن، مقادیر رو set کن
  useEffect(() => {
    setMounted(true);
    setCount(cartCount);
    setIsCartEmpty(cart.length === 0);
  }, [cartCount, cart.length]);

  // Pre-fill user info if logged in
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        phone: user.phone || "",
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageError = (cartKey) => {
    setImageErrors((prev) => ({
      ...prev,
      [cartKey]: true,
    }));
  };

  const calculateTotals = () => {
    const subtotal = cart.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    const discountAmount = cart.reduce(
      (sum, item) => sum + (item.price - item.unitPrice) * item.quantity,
      0,
    );
    const shippingCost = subtotal >= 5000000 ? 0 : 120000;
    const taxAmount = 0;
    const totalAmount = subtotal + shippingCost + taxAmount;

    return { subtotal, discountAmount, shippingCost, taxAmount, totalAmount };
  };

  const { subtotal, discountAmount, shippingCost, totalAmount } =
    calculateTotals();

  const formatPrice = (price) => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(price)
      .toLocaleString("en-US")
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted} تومان`;
  };

  const persianNumbers = (price) => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const formatted = Math.round(price)
      .toLocaleString("en-US")
      .replace(/\d/g, (digit) => persianDigits[parseInt(digit)]);
    return `${formatted}`;
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setError("لطفاً نام و نام خانوادگی را وارد کنید");
      return false;
    }
    if (!formData.phone.trim() || formData.phone.length < 11) {
      setError("لطفاً شماره موبایل معتبر وارد کنید");
      return false;
    }
    if (!formData.address.trim()) {
      setError("لطفاً آدرس را وارد کنید");
      return false;
    }
    if (!formData.city.trim()) {
      setError("لطفاً شهر را وارد کنید");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    if (cart.length === 0) {
      setError("سبد خرید شما خالی است");
      return;
    }

    // فعلاً فقط زیبال فعال است
    if (selectedGateway !== "zibal") {
      setError(
        "درگاه اسنپ‌پی در حال حاضر فعال نیست. لطفاً زیبال را انتخاب کنید.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        user_id: user?.id || null,
        customer_name: formData.fullName,
        customer_phone: formData.phone,
        customer_email: formData.email || null,
        customer_address: formData.address,
        customer_postal_code: formData.postalCode || null,
        customer_city: formData.city,
        subtotal: subtotal,
        discount_amount: discountAmount,
        shipping_cost: shippingCost,
        tax_amount: 0,
        total_amount: totalAmount,
        payment_status: "pending",
        order_status: "pending",
        order_notes: formData.orderNotes || null,
        payment_gateway: selectedGateway,
        user_ip: null,
        user_agent: navigator.userAgent,
      };

      // 1. ثبت سفارش
      const orderResponse = await fetch("/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderPayload),
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        throw new Error(errorData.error || "خطا در ثبت سفارش");
      }

      const orderData = await orderResponse.json();
      const orderId = orderData.order.id;
      setOrderNumber(orderData.order.order_number);

      // 2. ثبت اقلام سفارش
      const orderItems = cart.map((item) => ({
        order_id: orderId,
        product_id: item.id,
        product_title: item.title,
        product_main_image: item.main_image || null,
        selected_color: item.selectedColor || null,
        selected_color_hex: item.selectedColorHex || null,
        selected_size: item.selectedSize || null,
        color_variant_id: item.colorId || null,
        size_variant_id: item.sizeId || null,
        unit_price: item.price,
        discount_percentage: item.discount || 0,
        final_unit_price: item.unitPrice,
        quantity: item.quantity,
        total_price: item.unitPrice * item.quantity,
      }));

      const itemsResponse = await fetch("/api/orders/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items: orderItems }),
      });

      if (!itemsResponse.ok) {
        const errorData = await itemsResponse.json();
        throw new Error(errorData.error || "خطا در ثبت اقلام سفارش");
      }

      // 3. هدایت به درگاه زیبال
      const paymentUrl = orderData.paymentUrl;
      if (!paymentUrl) {
        throw new Error("لینک پرداخت از درگاه دریافت نشد");
      }

      // سبد خرید را پاک کن و به درگاه برو
      clearCart();
      window.location.href = paymentUrl;
    } catch (err) {
      setError(err.message || "خطا در ثبت سفارش");
      setIsSubmitting(false);
    }
  };

  // ============================================
  // صفحه موفقیت - اولویت با success
  // ============================================
  if (success) {
    return (
      <div className={styles.successContainer}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>
            <CheckCircle size={64} />
          </div>
          <h1 className={styles.successTitle}>سفارش با موفقیت ثبت شد</h1>
          <p className={styles.successNumber}>
            شماره سفارش: <span>{orderNumber}</span>
          </p>
          <p className={styles.successMessage}>
            اطلاعات سفارش شما با موفقیت ثبت شد. به زودی با شما تماس گرفته خواهد
            شد.
          </p>
          <div className={styles.successActions}>
            <Link href="/" className={styles.continueBtn}>
              ادامه خرید
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // صفحه خالی بودن سبد خرید - فقط بعد از mount
  // ============================================
  if (mounted && isCartEmpty) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.pageContent}>
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>تکمیل سفارش</h1>
          </div>

          <div className={styles.emptyCartContainer}>
            <div className={styles.emptyCartCard}>
              <div className={styles.emptyCartIcon}>
                <ShoppingBag size={64} strokeWidth={1.5} />
              </div>
              <h2 className={styles.emptyCartTitle}>سبد خرید خالی است</h2>
              <p className={styles.emptyCartText}>
                برای ثبت سفارش، ابتدا محصولات مورد نظر خود را به سبد خرید اضافه
                کنید
              </p>
              <Link href="/product" className={styles.continueShoppingBtn}>
                بازگشت به فروشگاه
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // صفحه اصلی پرداخت - فقط بعد از mount
  // ============================================
  if (!mounted) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.pageContent}>
          <div className={styles.loadingPlaceholder}>در حال بارگذاری...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageContent}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>تکمیل سفارش</h1>
          <span className={styles.orderCount}>
            {persianNumbers(count)} کالا
          </span>
        </div>

        <div className={styles.twoColumnLayout}>
          {/* Left Column - Order Summary */}
          <div className={styles.orderSummary}>
            <h2 className={styles.sectionTitle}>خلاصه سفارش</h2>
            <div className={styles.orderItems}>
              {cart.map((item, index) => {
                const hasImageError = imageErrors[item.cartKey || index];
                return (
                  <div key={item.cartKey || index} className={styles.orderItem}>
                    <div className={styles.itemImage}>
                      {hasImageError || !item.main_image ? (
                        <div className={styles.imageFallback}>
                          <Package size={24} />
                        </div>
                      ) : (
                        <Image
                          src={item.main_image}
                          width={60}
                          height={60}
                          alt={item.title}
                          unoptimized
                          onError={() =>
                            handleImageError(item.cartKey || index)
                          }
                        />
                      )}
                    </div>
                    <div className={styles.itemDetails}>
                      <h4 className={styles.itemTitle}>{item.title}</h4>
                      <div className={styles.itemMeta}>
                        {item.selectedColor && (
                          <span className={styles.itemColor}>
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
                        {item.selectedSize && (
                          <span className={styles.itemSize}>
                            سایز {item.selectedSize}
                          </span>
                        )}
                        <span className={styles.itemQty}>
                          × {item.quantity}
                        </span>
                      </div>
                    </div>
                    <div className={styles.itemPrice}>
                      {formatPrice(item.unitPrice * item.quantity)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={styles.priceBreakdown}>
              <div className={styles.breakdownRow}>
                <span>قیمت کالاها</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className={`${styles.breakdownRow} ${styles.discountRow}`}>
                  <span>تخفیف</span>
                  <span>{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className={styles.breakdownRow}>
                <span>هزینه ارسال</span>
                <span>
                  {shippingCost === 0 ? "رایگان" : formatPrice(shippingCost)}
                </span>
              </div>
              {shippingCost > 0 && (
                <div className={styles.freeShippingHint}>
                  برای ارسال رایگان، {formatPrice(5000000 - subtotal)} دیگر خرید
                  کنید
                </div>
              )}
              <div className={`${styles.breakdownRow} ${styles.totalRow}`}>
                <span>مجموع</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Right Column - Form */}
          <div className={styles.formSection}>
            <h2 className={styles.sectionTitle}>اطلاعات تحویل</h2>

            {error && (
              <div className={styles.errorBox}>
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  درگاه پرداخت <span className={styles.required}>*</span>
                </label>
                <div className={styles.gatewayOptions}>
                  {/* زیبال */}
                  <div
                    className={`${styles.gatewayOption} ${
                      selectedGateway === "zibal" ? styles.selected : ""
                    }`}
                    onClick={() => setSelectedGateway("zibal")}>
                    <div className={styles.gatewayRadio}>
                      <input
                        type="radio"
                        name="gateway"
                        value="zibal"
                        checked={selectedGateway === "zibal"}
                        onChange={() => setSelectedGateway("zibal")}
                      />
                      <div className={styles.gatewayContent}>
                        <div className={styles.gatewayLogo}>
                          <Image
                            src={ZibalLogo}
                            width={40}
                            height={40}
                            alt="زیبال"
                            unoptimized
                          />
                        </div>
                        <div className={styles.gatewayInfo}>
                          <span className={styles.gatewayName}>زیبال</span>
                          <span className={styles.gatewayDesc}>
                            پرداخت با کارت‌های بانکی
                          </span>
                        </div>
                      </div>
                      <div className={styles.gatewayCheck}>
                        {selectedGateway === "zibal" && (
                          <CheckCircle size={16} />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* اسنپ‌پی */}
                  {/* <div
                    className={`${styles.gatewayOption} ${
                      selectedGateway === "snapppay" ? styles.selected : ""
                    }`}
                    onClick={() => setSelectedGateway("snapppay")}>
                    <div className={styles.gatewayRadio}>
                      <input
                        type="radio"
                        name="gateway"
                        value="snapppay"
                        checked={selectedGateway === "snapppay"}
                        onChange={() => setSelectedGateway("snapppay")}
                      />
                      <div className={styles.gatewayContent}>
                        <div className={styles.gatewayLogo}>
                          <Image
                            src={SnappPayLogo}
                            width={40}
                            height={40}
                            alt="اسنپ پی"
                            unoptimized
                          />
                        </div>
                        <div className={styles.gatewayInfo}>
                          <span className={styles.gatewayName}>اسنپ پی</span>
                          <span className={styles.gatewayDesc}>
                            پرداخت با اعتبار و کارت‌های بانکی
                          </span>
                        </div>
                      </div>
                      <div className={styles.gatewayCheck}>
                        {selectedGateway === "snapppay" && (
                          <CheckCircle size={16} />
                        )}
                      </div>
                    </div>
                  </div> */}
                </div>
              </div>

              {/* بقیه فیلدهای فرم */}
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="fullName" className={styles.label}>
                    نام و نام خانوادگی{" "}
                    <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="مثال: علی محمدی"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="phone" className={styles.label}>
                    شماره موبایل <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="09121234567"
                    required
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="email" className={styles.label}>
                    ایمیل (اختیاری)
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="example@email.com"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="city" className={styles.label}>
                    شهر <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="مثال: تهران"
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="address" className={styles.label}>
                  آدرس <span className={styles.required}>*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className={styles.textarea}
                  placeholder="آدرس کامل محل تحویل سفارش"
                  rows={3}
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="postalCode" className={styles.label}>
                    کد پستی (اختیاری)
                  </label>
                  <input
                    type="text"
                    id="postalCode"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="کد پستی ۱۰ رقمی"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="orderNotes" className={styles.label}>
                    توضیحات (اختیاری)
                  </label>
                  <textarea
                    id="orderNotes"
                    name="orderNotes"
                    value={formData.orderNotes}
                    onChange={handleChange}
                    className={styles.textarea}
                    placeholder="توضیحات اضافی برای سفارش"
                    rows={2}
                  />
                </div>
              </div>

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader className={styles.spinner} size={20} />
                    در حال انتقال به درگاه...
                  </>
                ) : (
                  `پرداخت ${formatPrice(totalAmount)}`
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
