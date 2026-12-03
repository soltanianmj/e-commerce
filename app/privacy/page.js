// app/privacy/page.js
import React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Shield,
  Eye,
  Lock,
  Database,
  Mail,
  FileText,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import styles from "./page.module.css";

export const metadata = {
  title: "حریم خصوصی | آولیس - سیاست حفظ اطلاعات شخصی",
  description:
    "سیاست حریم خصوصی آولیس - نحوه جمع‌آوری، استفاده و محافظت از اطلاعات شخصی شما در فروشگاه اینترنتی عطر، آرایشی و بهداشتی. با مطالعه این سیاست از حقوق خود آگاه شوید.",
  alternates: {
    canonical: "https://avelisse.ir/privacy",
  },
};

const PrivacyPage = () => {
  const privacySections = [
    {
      id: "introduction",
      title: "مقدمه",
      icon: FileText,
      content: [
        {
          subtitle: "تعهد به حریم خصوصی",
          text: "آولیس به حریم خصوصی شما احترام می‌گذارد و متعهد به محافظت از اطلاعات شخصی شما است. این سیاست توضیح می‌دهد که چگونه اطلاعات شما را جمع‌آوری، استفاده و محافظت می‌کنیم.",
        },
        {
          subtitle: "دامنه شمول",
          text: "این سیاست حریم خصوصی برای تمامی خدمات و وب‌سایت آولیس اعمال می‌شود. با استفاده از وب‌سایت ما، شما با این سیاست موافقت می‌کنید.",
        },
      ],
    },
    {
      id: "collection",
      title: "جمع‌آوری اطلاعات",
      icon: Database,
      content: [
        {
          subtitle: "اطلاعاتی که جمع‌آوری می‌کنیم",
          text: "ما اطلاعات زیر را جمع‌آوری می‌کنیم: نام، آدرس ایمیل، شماره تلفن، آدرس تحویل، تاریخچه خرید، اطلاعات پرداخت (از طریق درگاه امن بانکی)، و اطلاعات مرورگر شما.",
        },
        {
          subtitle: "روش‌های جمع‌آوری",
          text: "اطلاعات شما از طریق ثبت‌نام در سایت، ثبت سفارش، اشتراک خبرنامه، تماس با پشتیبانی، و استفاده از کوکی‌ها جمع‌آوری می‌شود.",
        },
      ],
    },
    {
      id: "usage",
      title: "استفاده از اطلاعات",
      icon: Eye,
      content: [
        {
          subtitle: "اهداف استفاده",
          text: "ما از اطلاعات شما برای پردازش سفارشات، ارتباط با شما، ارائه پیشنهادات ویژه، بهبود خدمات، و تحلیل رفتار کاربری استفاده می‌کنیم.",
        },
        {
          subtitle: "مبنای قانونی",
          text: "پردازش اطلاعات شما بر اساس رضایت شما، اجرای قرارداد، و الزامات قانونی انجام می‌شود.",
        },
      ],
    },
    {
      id: "protection",
      title: "حفاظت از اطلاعات",
      icon: Lock,
      content: [
        {
          subtitle: "اقدامات امنیتی",
          text: "ما از پروتکل‌های امنیتی پیشرفته مانند SSL، رمزنگاری داده‌ها، و سیستم‌های تشخیص نفوذ برای محافظت از اطلاعات شما استفاده می‌کنیم.",
        },
        {
          subtitle: "ذخیره‌سازی اطلاعات",
          text: "اطلاعات شما در سرورهای امن با دسترسی محدود ذخیره می‌شود. ما به‌طور منظم سیستم‌های خود را برای اطمینان از امنیت داده‌ها به‌روزرسانی می‌کنیم.",
        },
      ],
    },
    {
      id: "sharing",
      title: "اشتراک‌گذاری اطلاعات",
      icon: Shield,
      content: [
        {
          subtitle: "اشتراک با شخص ثالث",
          text: "ما اطلاعات شما را بدون رضایت شما با شخص ثالث به اشتراک نمی‌گذاریم، مگر در مواردی که برای ارائه خدمات (مانند ارسال کالا) ضروری باشد یا قانون آن را الزامی کند.",
        },
        {
          subtitle: "خدمات پرداخت",
          text: "اطلاعات پرداخت شما مستقیماً از طریق درگاه‌های امن بانکی پردازش می‌شود و در سیستم ما ذخیره نمی‌شود.",
        },
      ],
    },
    {
      id: "cookies",
      title: "کوکی‌ها",
      icon: AlertCircle,
      content: [
        {
          subtitle: "استفاده از کوکی‌ها",
          text: "ما از کوکی‌ها برای بهبود تجربه کاربری، ذخیره تنظیمات، تحلیل ترافیک، و ارائه تبلیغات هدفمند استفاده می‌کنیم.",
        },
        {
          subtitle: "مدیریت کوکی‌ها",
          text: "شما می‌توانید تنظیمات کوکی‌ها را در مرورگر خود مدیریت کنید. با این حال، غیرفعال کردن کوکی‌ها ممکن است برخی از خدمات ما را تحت تأثیر قرار دهد.",
        },
      ],
    },
    {
      id: "rights",
      title: "حقوق شما",
      icon: CheckCircle,
      content: [
        {
          subtitle: "دسترسی و ویرایش",
          text: "شما حق دارید به اطلاعات خود دسترسی داشته باشید، آنها را ویرایش کنید، یا درخواست حذف آنها را بدهید. این کار را می‌توانید از طریق حساب کاربری خود انجام دهید.",
        },
        {
          subtitle: "انصراف از بازاریابی",
          text: "شما می‌توانید در هر زمان با کلیک روی لینک انصراف در ایمیل‌های بازاریابی یا تماس با پشتیبانی، از دریافت پیام‌های تبلیغاتی انصراف دهید.",
        },
      ],
    },
    {
      id: "changes",
      title: "تغییرات در سیاست",
      icon: Mail,
      content: [
        {
          subtitle: "به‌روزرسانی سیاست",
          text: "ما ممکن است این سیاست را به‌روزرسانی کنیم. تغییرات در این صفحه منتشر می‌شود و تاریخ آخرین به‌روزرسانی درج می‌گردد.",
        },
        {
          subtitle: "اطلاع‌رسانی تغییرات",
          text: "در صورت تغییرات اساسی، ما از طریق ایمیل یا اطلاعیه در سایت شما را مطلع خواهیم کرد.",
        },
      ],
    },
  ];

  return (
    <>
      <div className={styles.privacyPage} dir="rtl">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <div className={styles.breadcrumbContainer}>
            <Link href="/" className={styles.breadcrumbLink}>
              خانه
            </Link>
            <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
            <span className={styles.breadcrumbCurrent}>حریم خصوصی</span>
          </div>
        </nav>

        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1 className={styles.title}>حریم خصوصی</h1>
            <p className={styles.subtitle}>
              آولیس به حریم خصوصی شما احترام می‌گذارد. این سیاست توضیح می‌دهد که
              چگونه اطلاعات شخصی شما را جمع‌آوری، استفاده و محافظت می‌کنیم.
            </p>
          </div>

          {/* Last Updated */}
          <div className={styles.lastUpdated}>
            <span className={styles.updateLabel}>آخرین به‌روزرسانی:</span>
            <span className={styles.updateDate}>۱۴۰۵/۰۴/۳۰</span>
          </div>

          {/* Privacy Sections */}
          <div className={styles.privacyGrid}>
            {privacySections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} className={styles.privacyCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.iconWrapper}>
                      <Icon size={20} className={styles.cardIcon} />
                    </div>
                    <h2 className={styles.cardTitle}>{section.title}</h2>
                  </div>
                  <div className={styles.cardBody}>
                    {section.content.map((item, index) => (
                      <div key={index} className={styles.privacyItem}>
                        <h3 className={styles.privacySubtitle}>
                          {item.subtitle}
                        </h3>
                        <p className={styles.privacyText}>{item.text}</p>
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
                <h4>سوالات حریم خصوصی</h4>
                <p>
                  اگر سوالی درباره حریم خصوصی خود دارید، تیم پشتیبانی ما آماده
                  پاسخگویی است.
                </p>
                <Link href="/contact" className={styles.additionalLink}>
                  تماس با پشتیبانی
                  <ChevronLeft size={16} />
                </Link>
              </div>
              <div className={styles.additionalItem}>
                <h4>قوانین و مقررات</h4>
                <p>
                  برای آشنایی با قوانین کلی استفاده از وب‌سایت آولیس، صفحه
                  قوانین و مقررات را مطالعه کنید.
                </p>
                <Link href="/terms" className={styles.additionalLink}>
                  مشاهده قوانین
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

export default PrivacyPage;
