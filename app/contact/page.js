// app/contact/page.js
import React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Mail,
  Phone,
  Clock,
  MessageCircle,
  Shield,
  Award,
  Users,
  Sparkles,
} from "lucide-react";
import styles from "./page.module.css";

export const metadata = {
  title: "تماس با ما | آولیس - راه‌های ارتباطی و پشتیبانی",
  description:
    "راه‌های ارتباطی با آولیس - فروشگاه تخصصی عطر و محصولات آرایشی و بهداشتی. آدرس، شماره تماس، ایمیل، ساعات کاری و شبکه‌های اجتماعی آولیس.",
  alternates: {
    canonical: "https://avelisse.ir/contact",
  },
};

const ContactPage = () => {
  const contactInfo = [
    {
      id: "email",
      icon: Mail,
      title: "ایمیل",
      value: "info@avelisse.ir",
      description: "پاسخگویی به ایمیل‌ها در اسرع وقت",
    },
    {
      id: "phone",
      icon: Phone,
      title: "تلفن",
      value: "۰۹۳۵۳۳۹۹۲۰۱",
      description: "شنبه تا چهارشنبه ۹ الی ۱۸",
    },
    {
      id: "hours",
      icon: Clock,
      title: "ساعات کاری",
      value: "۹:۰۰ - ۱۸:۰۰",
      description: "شنبه تا چهارشنبه",
    },
    {
      id: "social",
      icon: MessageCircle,
      title: "شبکه‌های اجتماعی",
      value: "@avelisse",
      description: "اینستاگرام و تلگرام",
    },
  ];

  const contactSections = [
    {
      id: "mission",
      title: "چرا با ما تماس بگیرید؟",
      icon: Shield,
      description: "تیم پشتیبانی آولیس همواره آماده پاسخگویی به شماست:",
      details: [
        "پاسخگویی سریع و دقیق به سوالات شما",
        "مشاوره تخصصی در انتخاب محصولات",
        "پیگیری سفارش‌ها و وضعیت ارسال",
        "راهنمایی در فرآیند خرید و بازگشت کالا",
      ],
      tip: "ما همیشه در کنار شما هستیم تا بهترین تجربه خرید را داشته باشید.",
    },
    {
      id: "values",
      title: "ارزش‌های پشتیبانی ما",
      icon: Award,
      description: "خدمات پشتیبانی آولیس بر اساس ارزش‌های زیر ارائه می‌شود:",
      details: [
        "پاسخگویی با احترام و صبوری",
        "رسیدگی به موقع به درخواست‌ها",
        "ارائه راهکارهای مناسب",
        "پیگیری تا حصول اطمینان از رضایت شما",
      ],
      tip: "رضایت شما هدف اصلی تیم پشتیبانی آولیس است.",
    },
    {
      id: "team",
      title: "تیم پشتیبانی",
      icon: Users,
      description:
        "تیم پشتیبانی آولیس متشکل از افراد حرفه‌ای و خوش‌برخورد است که با تمام توان در خدمت شما هستند:",
      details: [
        "پشتیبانان مجرب و آموزش‌دیده",
        "متخصصان حوزه عطر و آرایشی",
        "کارشناسان فروش و مشاوره",
        "تیم فنی برای رفع مشکلات سایت",
      ],
      tip: "تیم پشتیبانی آولیس با عشق به کار خود، بهترین خدمات را به شما ارائه می‌دهد.",
    },
    {
      id: "features",
      title: "چرا آولیس را انتخاب کنید؟",
      icon: Sparkles,
      description: "ویژگی‌های منحصر‌به‌فرد خدمات پشتیبانی آولیس:",
      details: [
        "پشتیبانی ۲۴/۷ در تمام روزهای هفته",
        "پاسخگویی در کمتر از ۲۴ ساعت",
        "مشاوره رایگان قبل از خرید",
        "ضمانت اصالت تمامی محصولات",
      ],
      tip: "با اعتماد به آولیس، خریدی مطمئن و لذت‌بخش را تجربه کنید.",
    },
  ];

  return (
    <>
      <div className={styles.contactPage} dir="rtl">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <div className={styles.breadcrumbContainer}>
            <Link href="/" className={styles.breadcrumbLink}>
              خانه
            </Link>
            <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
            <span className={styles.breadcrumbCurrent}>تماس با ما</span>
          </div>
        </nav>

        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1 className={styles.title}>تماس با آولیس</h1>
            <p className={styles.subtitle}>
              ما در آولیس همواره آماده پاسخگویی به سوالات، نظرات و پیشنهادات شما
              هستیم. تیم پشتیبانی ما با کمال میل در خدمت شماست.
            </p>
          </div>

          {/* Contact Info Cards */}
          <div className={styles.contactGrid}>
            {contactInfo.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.id} className={styles.contactCard}>
                  <div className={styles.contactCardHeader}>
                    <div className={styles.contactIconWrapper}>
                      <Icon size={20} className={styles.contactIcon} />
                    </div>
                    <h3 className={styles.contactCardTitle}>{item.title}</h3>
                  </div>
                  <div className={styles.contactCardBody}>
                    <div className={styles.contactValue}>{item.value}</div>
                    <p className={styles.contactDescription}>
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Info Sections */}
          <div className={styles.infoSections}>
            {contactSections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} className={styles.infoCard}>
                  <div className={styles.infoCardHeader}>
                    <div className={styles.infoIconWrapper}>
                      <Icon size={20} className={styles.infoIcon} />
                    </div>
                    <h2 className={styles.infoCardTitle}>{section.title}</h2>
                  </div>
                  <div className={styles.infoCardBody}>
                    <p className={styles.infoDescription}>
                      {section.description}
                    </p>
                    <ul className={styles.infoDetails}>
                      {section.details.map((detail, idx) => (
                        <li key={idx} className={styles.infoDetailItem}>
                          <span className={styles.infoDetailBullet} />
                          {detail}
                        </li>
                      ))}
                    </ul>
                    <div className={styles.infoTip}>
                      <span className={styles.tipLabel}>نکته:</span>
                      <span className={styles.tipText}>{section.tip}</span>
                    </div>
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
                <h4>سوالات متداول</h4>
                <p>
                  پاسخ به رایج‌ترین سوالات شما درباره خرید، ارسال و بازگشت کالا.
                </p>
                <Link href="/faq" className={styles.additionalLink}>
                  صفحه سوالات متداول
                  <ChevronLeft size={16} />
                </Link>
              </div>
              <div className={styles.additionalItem}>
                <h4>درباره آولیس</h4>
                <p>
                  با فلسفه و ارزش‌های آولیس، فروشگاه تخصصی عطر و محصولات آرایشی
                  آشنا شوید.
                </p>
                <Link href="/about" className={styles.additionalLink}>
                  صفحه درباره ما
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

export default ContactPage;
