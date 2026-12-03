// app/payment/result/page.jsx
"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import styles from "./result.module.css";

export default function PaymentResult() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const message = searchParams.get("message");
  const orderNumber = searchParams.get("orderNumber");

  if (!status) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={`${styles.iconWrapper} ${styles.error}`}>
            <AlertCircle size={48} strokeWidth={1.5} />
          </div>
          <h1 className={styles.title}>نتیجه‌ای برای نمایش نیست</h1>
          <p className={styles.message}>
            به نظر می‌رسد این صفحه را به صورت مستقیم باز کرده‌اید. لطفاً از طریق
            فرآیند خرید وارد شوید
          </p>
          <div className={styles.actions}>
            <Link href="/" className={styles.primaryBtn}>
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={`${styles.iconWrapper} ${styles.success}`}>
            <CheckCircle size={48} strokeWidth={1.5} />
          </div>
          <h1 className={styles.title}>پرداخت با موفقیت انجام شد</h1>
          <p className={styles.message}>
            سفارش شما ثبت شد و به زودی با شما تماس گرفته می‌شود
          </p>
          {orderNumber && (
            <div className={styles.orderNumber}>
              شماره سفارش: <span>{orderNumber}</span>
            </div>
          )}
          <div className={styles.actions}>
            <Link href="/" className={styles.primaryBtn}>
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={`${styles.iconWrapper} ${styles.failed}`}>
            <XCircle size={48} strokeWidth={1.5} />
          </div>
          <h1 className={styles.title}>پرداخت ناموفق</h1>
          <p className={styles.message}>
            {message ||
              "پرداخت شما انجام نشد یا لغو شد. لطفاً دوباره تلاش کنید"}
          </p>
          <div className={styles.actions}>
            <Link href="/payment" className={styles.primaryBtn}>
              تلاش مجدد
            </Link>
            <Link href="/" className={styles.secondaryBtn}>
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // status === "error" یا هر مقدار ناشناخته دیگر
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={`${styles.iconWrapper} ${styles.error}`}>
          <AlertCircle size={48} strokeWidth={1.5} />
        </div>
        <h1 className={styles.title}>خطایی رخ داد</h1>
        <p className={styles.message}>
          {message || "خطای سیستمی رخ داده است. لطفاً بعداً دوباره تلاش کنید"}
        </p>
        <div className={styles.actions}>
          <Link href="/payment" className={styles.primaryBtn}>
            تلاش مجدد
          </Link>
          <Link href="/" className={styles.secondaryBtn}>
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    </div>
  );
}
