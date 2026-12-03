// app/about/page.js
import React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Sparkles,
  Shield,
  Award,
  Users,
  Heart,
  Globe,
} from "lucide-react";
import styles from "./page.module.css";

export const metadata = {
  title: "درباره ما | آولیس - فروشگاه تخصصی عطر و محصولات آرایشی",
  description:
    "آشنایی با آولیس - فروشگاه تخصصی عطر و محصولات آرایشی و بهداشتی با کیفیت و اصالت. داستان، چشم‌انداز، ارزش‌ها و تیم حرفه‌ای آولیس.",
  alternates: {
    canonical: "https://avelisse.ir/about",
  },
};

const AboutPage = () => {
  const aboutSections = [
    {
      id: "story",
      title: "داستان آولیس",
      icon: Sparkles,
      description:
        "آولیس در سال ۱۴۰۰ با شور و اشتیاق به دنیای عطر و زیبایی متولد شد.",
      details: [
        "ما معتقدیم که هر فردی سزاوار بهترین‌هاست و به همین دلیل، مجموعه‌ای از محصولات با کیفیت و اصل را گردآوری کرده‌ایم",
        "هدف ما فراتر از یک فروشگاه اینترنتی است؛ ما به دنبال ایجاد ارتباطی پایدار با مشتریان خود هستیم",
        "با ارائه مشاوره‌های تخصصی، شما را در انتخاب بهترین محصولات یاری می‌کنیم",
        "تجربه‌ای لذت‌بخش از خرید را برای شما به ارمغان می‌آوریم",
      ],
      tip: "آولیس با عشق به زیبایی و کیفیت، مسیری تازه در دنیای عطر و آرایشی ایجاد کرده است.",
    },
    {
      id: "mission",
      title: "چشم‌انداز و رسالت",
      icon: Award,
      description: "چشم‌انداز و رسالت آولیس در ارائه خدمات به مشتریان:",
      details: [
        "ارائه بهترین و باکیفیت‌ترین محصولات عطر و آرایشی به مشتریان",
        "ایجاد تجربه خریدی مطمئن، آسان و لذت‌بخش برای همه کاربران",
        "توسعه و بهبود مستمر خدمات بر اساس نیازهای مشتریان",
        "ایجاد اعتماد و ارتباط پایدار با مشتریان از طریق خدمات با کیفیت",
      ],
      tip: "رضایت شما هدف اصلی ماست و برای تحقق آن از هیچ کوششی دریغ نمی‌کنیم.",
    },
    {
      id: "features",
      title: "چرا آولیس؟",
      icon: Shield,
      description: "ویژگی‌هایی که آولیس را به انتخاب اول شما تبدیل می‌کند:",
      details: [
        "ضمانت اصالت کالا - همه محصولات اصل و با کیفیت هستند",
        "ارسال سریع و مطمئن - ارسال به سراسر کشور در کوتاه‌ترین زمان",
        "پرداخت امن - تراکنش‌ها از طریق درگاه‌های امن بانکی",
        "پشتیبانی ۲۴/۷ - پاسخگویی در تمام ساعات شبانه‌روز",
      ],
      tip: "با آولیس، خریدی مطمئن و لذت‌بخش را تجربه کنید.",
    },
    {
      id: "values",
      title: "ارزش‌های ما",
      icon: Heart,
      description: "ارزش‌هایی که آولیس بر اساس آنها فعالیت می‌کند:",
      details: [
        "کیفیت برتر - تنها محصولات با کیفیت و اصل را عرضه می‌کنیم",
        "رضایت مشتری - رضایت شما اولویت اصلی ماست",
        "تیم حرفه‌ای - تیمی متخصص و عاشق کار خود",
        "ارتباط با برندهای جهانی - جدیدترین محصولات را به‌روز عرضه می‌کنیم",
      ],
      tip: "این ارزش‌ها، هویت و مسیر حرکت آولیس را شکل می‌دهند.",
    },
    {
      id: "team",
      title: "تیم آولیس",
      icon: Users,
      description:
        "تیم ما متشکل از افراد متخصص و عاشق کار خود است که با تمام توان در راه ارائه بهترین خدمات به شما تلاش می‌کنند.",
      details: [
        "محمد رضایی - مدیرعامل و بنیان‌گذار با بیش از ۱۰ سال تجربه",
        "سارا احمدی - مدیر فروش با سابقه درخشان در حوزه فروش محصولات لوکس",
        "علی کریمی - کارشناس عطرشناسی با مدرک تخصصی از فرانسه",
      ],
      tip: "تیم آولیس با عشق و علاقه به کار خود، بهترین خدمات را به شما ارائه می‌دهد.",
    },
    {
      id: "stats",
      title: "آمار و ارقام",
      icon: Globe,
      description: "نگاهی به آمار و دستاوردهای آولیس:",
      details: [
        "بیش از ۱۰۰۰ محصول در دسته‌بندی‌های مختلف",
        "بیش از ۵۰۰۰ مشتری راضی و وفادار",
        "همکاری با بیش از ۵۰ برند معتبر جهانی",
        "بیش از ۳ سال سابقه درخشان در صنعت عطر و آرایشی",
      ],
      tip: "این آمار نشان‌دهنده اعتماد و رضایت شما از خدمات آولیس است.",
    },
  ];

  return (
    <>
      <div className={styles.aboutPage} dir="rtl">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <div className={styles.breadcrumbContainer}>
            <Link href="/" className={styles.breadcrumbLink}>
              خانه
            </Link>
            <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
            <span className={styles.breadcrumbCurrent}>درباره ما</span>
          </div>
        </nav>

        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1 className={styles.title}>درباره آولیس</h1>
            <p className={styles.subtitle}>
              فروشگاهی تخصصی برای عطر و محصولات آرایشی و بهداشتی با کیفیت و
              اصالت. آولیس با هدف ارائه بهترین محصولات و خدمات به مشتریان خود
              فعالیت می‌کند.
            </p>
          </div>

          {/* About Sections */}
          <div className={styles.aboutGrid}>
            {aboutSections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} className={styles.aboutCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.iconWrapper}>
                      <Icon size={20} className={styles.cardIcon} />
                    </div>
                    <h2 className={styles.cardTitle}>{section.title}</h2>
                  </div>
                  <div className={styles.cardBody}>
                    <p className={styles.aboutDescription}>
                      {section.description}
                    </p>
                    <ul className={styles.aboutDetails}>
                      {section.details.map((detail, idx) => (
                        <li key={idx} className={styles.aboutDetailItem}>
                          <span className={styles.aboutDetailBullet} />
                          {detail}
                        </li>
                      ))}
                    </ul>
                    <div className={styles.aboutTip}>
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AboutPage;
