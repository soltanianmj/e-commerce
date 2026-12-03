// app/terms/page.js
import React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Shield,
  CheckCircle,
  AlertCircle,
  FileText,
} from "lucide-react";
import styles from "./page.module.css";

export const metadata = {
  title: "قوانین و مقررات | آولیس - فروشگاه اینترنتی عطر و آرایشی",
  description:
    "قوانین و مقررات استفاده از سایت آولیس - فروشگاه اینترنتی عطر، آرایشی و بهداشتی. مطالعه قوانین ثبت نام، سفارش، بازگشت کالا و حریم خصوصی.",
  alternates: {
    canonical: "https://avelisse.ir/terms",
  },
};

const TermsPage = () => {
  const termsSections = [
    {
      id: "general",
      title: "قوانین عمومی",
      icon: Shield,
      content: [
        {
          subtitle: "پذیرش قوانین",
          text: "استفاده از وب‌سایت آولیس به معنای پذیرش کامل تمامی قوانین و مقررات مندرج در این صفحه است. لطفاً پیش از استفاده از خدمات، این قوانین را به دقت مطالعه فرمایید.",
        },
        {
          subtitle: "تغییرات در قوانین",
          text: "آولیس این حق را برای خود محفوظ می‌دارد که در هر زمان و بدون اطلاع قبلی، تغییراتی در قوانین و مقررات ایجاد نماید. آخرین نسخه قوانین همیشه در این صفحه در دسترس خواهد بود.",
        },
      ],
    },
    {
      id: "registration",
      title: "ثبت نام و حساب کاربری",
      icon: FileText,
      content: [
        {
          subtitle: "شرایط ثبت نام",
          text: "برای استفاده از برخی خدمات آولیس، نیاز به ثبت نام و ایجاد حساب کاربری دارید. اطلاعات ارائه شده باید صحیح، کامل و به‌روز باشد.",
        },
        {
          subtitle: "مسئولیت حساب کاربری",
          text: "شما مسئول حفظ محرمانگی اطلاعات حساب کاربری خود هستید. آولیس هیچ‌گونه مسئولیتی در قبال سوءاستفاده از حساب کاربری شما نخواهد داشت.",
        },
      ],
    },
    {
      id: "orders",
      title: "ثبت سفارش و خرید",
      icon: CheckCircle,
      content: [
        {
          subtitle: "فرآیند ثبت سفارش",
          text: "پس از ثبت سفارش، اطلاعات آن جهت بررسی و تأیید نهایی به بخش فروش ارسال می‌شود. آولیس حق دارد در صورت عدم تأیید، سفارش را لغو نماید.",
        },
        {
          subtitle: "قیمت‌ها و موجودی",
          text: "همه قیمت‌ها به ریال بوده و شامل مالیات می‌باشد. موجودی کالاها به‌صورت لحظه‌ای به‌روز می‌شود و در صورت اتمام موجودی، سفارش قابل ثبت نخواهد بود.",
        },
      ],
    },
    {
      id: "returns",
      title: "بازگشت کالا",
      icon: AlertCircle,
      content: [
        {
          subtitle: "شرایط بازگشت",
          text: "در صورت وجود هرگونه مغایرت یا نقص در کالای دریافتی، می‌توانید حداکثر تا ۷ روز کاری پس از تحویل، درخواست بازگشت کالا را ثبت نمایید.",
        },
        {
          subtitle: "هزینه‌های بازگشت",
          text: "هزینه بازگشت کالا در صورت مغایرت یا نقص، بر عهده آولیس خواهد بود. در سایر موارد، هزینه بازگشت بر عهده مشتری می‌باشد.",
        },
      ],
    },
    {
      id: "privacy",
      title: "حریم خصوصی",
      icon: Shield,
      content: [
        {
          subtitle: "جمع‌آوری اطلاعات",
          text: "آولیس اطلاعات شخصی شما را صرفاً برای ارائه خدمات بهتر جمع‌آوری کرده و متعهد به حفظ حریم خصوصی شما می‌باشد.",
        },
        {
          subtitle: "استفاده از اطلاعات",
          text: "اطلاعات شما هرگز بدون رضایت شما در اختیار شخص ثالث قرار نخواهد گرفت و تنها برای پردازش سفارشات و ارتباط با شما استفاده می‌شود.",
        },
      ],
    },
    {
      id: "payment",
      title: "پرداخت و امنیت",
      icon: CheckCircle,
      content: [
        {
          subtitle: "روش‌های پرداخت",
          text: "پرداخت‌ها از طریق درگاه‌های امن بانکی انجام می‌شود. تمامی تراکنش‌ها با استفاده از پروتکل‌های رمزنگاری پیشرفته محافظت می‌شوند.",
        },
        {
          subtitle: "تضمین امنیت",
          text: "آولیس از گواهینامه SSL برای حفاظت از اطلاعات شما استفاده می‌کند و اطلاعات کارت بانکی شما هرگز در سیستم ذخیره نمی‌شود.",
        },
      ],
    },
  ];

  return (
    <>
      <div className={styles.termsPage} dir="rtl">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <div className={styles.breadcrumbContainer}>
            <Link href="/" className={styles.breadcrumbLink}>
              خانه
            </Link>
            <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
            <span className={styles.breadcrumbCurrent}>قوانین و مقررات</span>
          </div>
        </nav>

        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1 className={styles.title}>قوانین و مقررات</h1>
            <p className={styles.subtitle}>
              لطفاً پیش از استفاده از خدمات آولیس، این قوانین را به دقت مطالعه
              فرمایید. استفاده از وب‌سایت به معنای پذیرش کامل این قوانین است.
            </p>
          </div>

          {/* Last Updated */}
          <div className={styles.lastUpdated}>
            <span className={styles.updateLabel}>آخرین به‌روزرسانی:</span>
            <span className={styles.updateDate}>۱۴۰۵/۰۴/۳۰</span>
          </div>

          {/* Terms Sections */}
          <div className={styles.termsGrid}>
            {termsSections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} className={styles.termsCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.iconWrapper}>
                      <Icon size={24} className={styles.cardIcon} />
                    </div>
                    <h2 className={styles.cardTitle}>{section.title}</h2>
                  </div>
                  <div className={styles.cardBody}>
                    {section.content.map((item, index) => (
                      <div key={index} className={styles.termItem}>
                        <h3 className={styles.termSubtitle}>{item.subtitle}</h3>
                        <p className={styles.termText}>{item.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Additional Information */}
          <div className={styles.additionalInfo}>
            <h3 className={styles.additionalTitle}>اطلاعات بیشتر</h3>
            <div className={styles.additionalGrid}>
              <div className={styles.additionalItem}>
                <h4>تماس با پشتیبانی</h4>
                <p>
                  در صورت نیاز به راهنمایی بیشتر، با تیم پشتیبانی آولیس تماس
                  بگیرید.
                </p>
                <Link href="/contact" className={styles.additionalLink}>
                  صفحه تماس با ما
                  <ChevronLeft size={16} />
                </Link>
              </div>
              <div className={styles.additionalItem}>
                <h4>سوالات متداول</h4>
                <p>
                  پاسخ به رایج‌ترین سوالات شما درباره خرید، ارسال و بازگشت کالا.
                </p>
                <Link href="/faq" className={styles.additionalLink}>
                  صفحه سوالات متداول
                  <ChevronLeft size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TermsPage;
