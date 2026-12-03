// app/guide/page.js
import React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  UserPlus,
  Search,
  ShoppingCart,
  CreditCard,
  Truck,
  Package,
  CheckCircle,
  HelpCircle,
  Phone,
  Shield,
} from "lucide-react";
import styles from "./page.module.css";

export const metadata = {
  title: "راهنمای خرید | آولیس - آموزش کامل خرید اینترنتی",
  description:
    "راهنمای کامل خرید از آولیس - مراحل ثبت سفارش، روش‌های پرداخت، ارسال و تحویل، بازگشت کالا و نکات مهم. آموزش گام به گام خرید از فروشگاه اینترنتی آولیس.",
  alternates: {
    canonical: "https://avelisse.ir/guide",
  },
};

const GuidePage = () => {
  const guideSteps = [
    {
      id: "step1",
      title: "مرحله اول: ثبت نام یا ورود",
      icon: UserPlus,
      description:
        "برای خرید از آولیس، ابتدا باید در وب‌سایت ثبت نام کنید یا وارد حساب کاربری خود شوید.",
      details: [
        "روی دکمه 'ورود/ثبت نام' در بالای صفحه کلیک کنید",
        "اگر قبلاً ثبت نام کرده‌اید، با ایمیل و رمز عبور وارد شوید",
        "اگر کاربر جدید هستید، روی 'ثبت نام' کلیک کرده و اطلاعات خود را وارد کنید",
        "شماره تلفن و ایمیل خود را برای دریافت کد تأیید وارد کنید",
        "پس از تأیید، حساب کاربری شما ایجاد می‌شود",
      ],
      tip: "ثبت نام در آولیس رایگان است و فقط چند دقیقه زمان می‌برد.",
    },
    {
      id: "step2",
      title: "مرحله دوم: جستجو و انتخاب محصول",
      icon: Search,
      description:
        "محصول مورد نظر خود را در آولیس پیدا کنید. ما انواع عطر، محصولات آرایشی و بهداشتی را ارائه می‌دهیم.",
      details: [
        "از نوار جستجو برای پیدا کردن محصول خاص استفاده کنید",
        "محصولات را بر اساس دسته‌بندی، برند یا قیمت فیلتر کنید",
        "برای مشاهده جزئیات، روی محصول کلیک کنید",
        "توضیحات، قیمت، موجودی و نظرات کاربران را بررسی کنید",
        "می‌توانید محصولات را به لیست علاقه‌مندی‌ها اضافه کنید",
      ],
      tip: "از فیلترهای پیشرفته برای پیدا کردن سریع‌تر محصول مورد نظر خود استفاده کنید.",
    },
    {
      id: "step3",
      title: "مرحله سوم: افزودن به سبد خرید",
      icon: ShoppingCart,
      description:
        "پس از انتخاب محصول، آن را به سبد خرید خود اضافه کنید و تعداد مورد نظر را تعیین کنید.",
      details: [
        "روی دکمه 'افزودن به سبد خرید' کلیک کنید",
        "تعداد محصول را مشخص کنید (حداقل ۱ عدد)",
        "می‌توانید چندین محصول مختلف را به سبد خرید اضافه کنید",
        "در هر زمان می‌توانید سبد خرید خود را مشاهده و ویرایش کنید",
        "قیمت کل سبد خرید به‌صورت خودکار محاسبه می‌شود",
      ],
      tip: "قبل از نهایی‌سازی، سبد خرید خود را مرور کنید و از صحت محصولات اطمینان حاصل کنید.",
    },
    {
      id: "step4",
      title: "مرحله چهارم: تکمیل اطلاعات و پرداخت",
      icon: CreditCard,
      description:
        "اطلاعات تحویل را وارد کنید، روش ارسال و پرداخت را انتخاب کنید و سفارش خود را نهایی کنید.",
      details: [
        "آدرس دقیق تحویل را وارد کنید (استان، شهر، خیابان، پلاک، کد پستی)",
        "روش ارسال مورد نظر را انتخاب کنید (پست، تیپاکس، یا ارسال سریع)",
        "روش پرداخت را انتخاب کنید (کارت بانکی، کیف پول الکترونیکی)",
        "در صورت داشتن کد تخفیف، آن را وارد کنید",
        "اطلاعات را بررسی کرده و روی 'تأیید و پرداخت' کلیک کنید",
      ],
      tip: "قبل از پرداخت، تمام اطلاعات را دوباره بررسی کنید تا از صحت آنها مطمئن شوید.",
    },
    {
      id: "step5",
      title: "مرحله پنجم: تأیید و پیگیری سفارش",
      icon: CheckCircle,
      description:
        "پس از ثبت سفارش، کد رهگیری دریافت می‌کنید و می‌توانید وضعیت سفارش خود را پیگیری کنید.",
      details: [
        "پس از پرداخت، کد سفارش و کد رهگیری به شما نمایش داده می‌شود",
        "ایمیل تأیید سفارش برای شما ارسال می‌شود",
        "وارد حساب کاربری خود شوید تا وضعیت سفارش را پیگیری کنید",
        "مراحل پردازش، بسته‌بندی و ارسال را مشاهده کنید",
        "در صورت نیاز، با پشتیبانی تماس بگیرید",
      ],
      tip: "شماره سفارش خود را یادداشت کنید تا در صورت نیاز به پشتیبانی، آن را داشته باشید.",
    },
    {
      id: "step6",
      title: "مرحله ششم: دریافت و بازگشت کالا",
      icon: Package,
      description:
        "سفارش خود را دریافت کنید و در صورت وجود هرگونه مشکل، از خدمات بازگشت کالا استفاده کنید.",
      details: [
        "سفارش خود را پس از تحویل بررسی کنید",
        "در صورت مغایرت یا نقص، حداکثر تا ۷ روز کاری درخواست بازگشت ثبت کنید",
        "کالا باید در بسته‌بندی اصلی و با تمام اجزای همراه بازگردانده شود",
        "هزینه بازگشت در صورت نقص بر عهده آولیس است",
        "پس از تأیید، مبلغ به حساب شما بازگردانده می‌شود",
      ],
      tip: "در زمان تحویل، بسته را از نظر آسیب دیدگی بررسی کنید و در صورت مشکل، مراتب را به مامور تحویل اطلاع دهید.",
    },
  ];

  const paymentMethods = [
    {
      icon: CreditCard,
      title: "پرداخت آنلاین با کارت بانکی",
      description:
        "پرداخت از طریق درگاه امن بانکی با استفاده از کارت‌های عضو شتاب. تمامی اطلاعات پرداخت رمزنگاری می‌شود.",
    },
    {
      icon: Shield,
      title: "کیف پول الکترونیکی",
      description:
        "امکان پرداخت از طریق کیف پول آولیس. شما می‌توانید کیف پول خود را شارژ کرده و از آن برای خرید استفاده کنید.",
    },
  ];

  const shippingMethods = [
    {
      icon: Truck,
      title: "ارسال با پست",
      description:
        "ارسال سفارشات از طریق پست جمهوری اسلامی ایران. زمان تحویل ۳ تا ۷ روز کاری در شهرستان‌ها.",
    },
    {
      icon: Package,
      title: "ارسال با تیپاکس",
      description:
        "ارسال سریع‌تر از طریق تیپاکس. زمان تحویل ۱ تا ۳ روز کاری در اکثر شهرهای کشور.",
    },
  ];

  return (
    <>
      <div className={styles.guidePage} dir="rtl">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <div className={styles.breadcrumbContainer}>
            <Link href="/" className={styles.breadcrumbLink}>
              خانه
            </Link>
            <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
            <span className={styles.breadcrumbCurrent}>راهنمای خرید</span>
          </div>
        </nav>

        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1 className={styles.title}>راهنمای خرید</h1>
            <p className={styles.subtitle}>
              راهنمای کامل خرید از آولیس. با مطالعه این راهنما، به‌راحتی
              می‌توانید محصول مورد نظر خود را خریداری کنید و از خدمات ما
              بهره‌مند شوید.
            </p>
          </div>

          {/* Last Updated */}
          <div className={styles.lastUpdated}>
            <span className={styles.updateLabel}>آخرین به‌روزرسانی:</span>
            <span className={styles.updateDate}>۱۴۰۵/۰۴/۳۰</span>
          </div>

          {/* Guide Steps */}
          <div className={styles.guideSteps}>
            {guideSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.id} className={styles.stepCard}>
                  <div className={styles.cardHeader}>
                    <div className={styles.iconWrapper}>
                      <Icon size={20} className={styles.cardIcon} />
                    </div>
                    <h2 className={styles.cardTitle}>{step.title}</h2>
                  </div>
                  <div className={styles.cardBody}>
                    <p className={styles.stepDescription}>{step.description}</p>
                    <ul className={styles.stepDetails}>
                      {step.details.map((detail, idx) => (
                        <li key={idx} className={styles.stepDetailItem}>
                          <span className={styles.stepDetailBullet} />
                          {detail}
                        </li>
                      ))}
                    </ul>
                    <div className={styles.stepTip}>
                      <span className={styles.tipLabel}>نکته:</span>
                      <span className={styles.tipText}>{step.tip}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Payment & Shipping Methods */}
          <div className={styles.methodsSection}>
            <h2 className={styles.methodsTitle}>روش‌های پرداخت و ارسال</h2>
            <div className={styles.methodsGrid}>
              <div className={styles.methodsCard}>
                <div className={styles.methodsCardHeader}>
                  <div className={styles.methodsIconWrapper}>
                    <CreditCard size={20} className={styles.methodsCardIcon} />
                  </div>
                  <h3 className={styles.methodsCardTitle}>روش‌های پرداخت</h3>
                </div>
                <div className={styles.methodsCardBody}>
                  {paymentMethods.map((method, index) => {
                    const Icon = method.icon;
                    return (
                      <div key={index} className={styles.methodItem}>
                        <div className={styles.methodItemIconWrapper}>
                          <Icon size={18} className={styles.methodItemIcon} />
                        </div>
                        <div className={styles.methodContent}>
                          <h4 className={styles.methodItemTitle}>
                            {method.title}
                          </h4>
                          <p className={styles.methodItemDescription}>
                            {method.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={styles.methodsCard}>
                <div className={styles.methodsCardHeader}>
                  <div className={styles.methodsIconWrapper}>
                    <Truck size={20} className={styles.methodsCardIcon} />
                  </div>
                  <h3 className={styles.methodsCardTitle}>روش‌های ارسال</h3>
                </div>
                <div className={styles.methodsCardBody}>
                  {shippingMethods.map((method, index) => {
                    const Icon = method.icon;
                    return (
                      <div key={index} className={styles.methodItem}>
                        <div className={styles.methodItemIconWrapper}>
                          <Icon size={18} className={styles.methodItemIcon} />
                        </div>
                        <div className={styles.methodContent}>
                          <h4 className={styles.methodItemTitle}>
                            {method.title}
                          </h4>
                          <p className={styles.methodItemDescription}>
                            {method.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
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

export default GuidePage;
