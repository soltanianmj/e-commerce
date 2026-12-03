// app/return/page.js
import React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Clock,
  FileText,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertTriangle,
  Truck,
  CreditCard,
} from "lucide-react";
import styles from "./page.module.css";

export const metadata = {
  title: "رویه‌های بازگشت کالا | آولیس - راهنمای کامل مرجوعی",
  description:
    "راهنمای کامل بازگشت کالا در آولیس - شرایط بازگشت، مراحل ثبت درخواست مرجوعی، زمان‌بندی، نکات مهم و پاسخ به سوالات متداول. ۷ روز ضمانت بازگشت کالا.",
  alternates: {
    canonical: "https://avelisse.ir/returns",
  },
};

const ReturnPage = () => {
  const returnSteps = [
    {
      id: "step1",
      title: "شرایط بازگشت کالا",
      icon: FileText,
      description: "قبل از ثبت درخواست بازگشت، لطفاً با شرایط زیر آشنا شوید:",
      details: [
        "کالا باید تا ۷ روز کاری پس از تحویل، درخواست بازگشت ثبت شود",
        "کالا باید در بسته‌بندی اصلی و بدون استفاده باشد",
        "کالاهای آرایشی و بهداشتی در صورت باز شدن قابل بازگشت نیستند",
        "کالاهای سفارشی و ویژه مشمول بازگشت نمی‌شوند",
        "هزینه ارسال در صورت بازگشت به دلیل نقص، بر عهده آولیس است",
      ],
      tip: "لطفاً قبل از باز کردن بسته‌بندی، از سلامت کالا اطمینان حاصل کنید.",
    },
    {
      id: "step2",
      title: "مراحل ثبت درخواست بازگشت",
      icon: RefreshCw,
      description: "برای ثبت درخواست بازگشت کالا، مراحل زیر را دنبال کنید:",
      details: [
        "وارد حساب کاربری خود در آولیس شوید",
        "به بخش 'سفارشات' بروید و سفارش مورد نظر را انتخاب کنید",
        "روی گزینه 'درخواست بازگشت کالا' کلیک کنید",
        "دلیل بازگشت را انتخاب کنید و توضیحات تکمیلی را وارد کنید",
        "تصاویر یا فیلم‌های مستند (در صورت وجود) را آپلود کنید",
        "درخواست خود را ثبت کنید و منتظر تأیید تیم پشتیبانی باشید",
      ],
      tip: "برای تسریع در روند بررسی، حتماً تصاویر واضح از کالا و بسته‌بندی ارسال کنید.",
    },
    {
      id: "step3",
      title: "بررسی و تأیید درخواست",
      icon: Clock,
      description:
        "پس از ثبت درخواست، تیم پشتیبانی آولیس درخواست شما را بررسی می‌کند.",
      details: [
        "درخواست شما حداکثر تا ۴۸ ساعت کاری بررسی می‌شود",
        "در صورت تأیید، ایمیل تأیید برای شما ارسال می‌شود",
        "در صورت عدم تأیید، دلیل آن به شما اطلاع داده می‌شود",
        "پس از تأیید، کد مرجوعی به شما داده می‌شود",
        "با کد مرجوعی، بسته را به آدرس مشخص شده ارسال کنید",
      ],
      tip: "حتماً کد مرجوعی را روی بسته درج کنید تا روند دریافت تسریع شود.",
    },
    {
      id: "step4",
      title: "ارسال کالا به آولیس",
      icon: Truck,
      description: "پس از دریافت کد مرجوعی، کالا را به آدرس آولیس ارسال کنید.",
      details: [
        "کالا را در بسته‌بندی اصلی و سالم بسته‌بندی کنید",
        "کد مرجوعی را روی بسته درج کنید",
        "کالا را از طریق پست یا تیپاکس به آدرس آولیس ارسال کنید",
        "رسید پستی را تا زمان تکمیل فرآیند نگه دارید",
        "هزینه ارسال در صورت نقص کالا، پس از تأیید به شما بازگردانده می‌شود",
      ],
      tip: "از بسته‌بندی محکم و ایمن برای جلوگیری از آسیب دیدگی استفاده کنید.",
    },
    {
      id: "step5",
      title: "بررسی و بازگشت وجه",
      icon: CreditCard,
      description:
        "پس از دریافت کالا، کارشناسان آولیس آن را بررسی و در صورت تأیید، وجه را بازگشت می‌دهند.",
      details: [
        "کالا پس از دریافت، توسط کارشناسان بررسی می‌شود",
        "در صورت تأیید، مبلغ به حساب شما بازگشت داده می‌شود",
        "بازگشت وجه بین ۳ تا ۷ روز کاری زمان می‌برد",
        "مبلغ به کیف پول الکترونیکی یا کارت بانکی شما واریز می‌شود",
        "در صورت عدم تطابق، با شما تماس گرفته می‌شود",
      ],
      tip: "در صورت بازگشت وجه به کیف پول، می‌توانید از آن برای خریدهای بعدی استفاده کنید.",
    },
    {
      id: "step6",
      title: "پیگیری وضعیت درخواست",
      icon: CheckCircle,
      description:
        "شما می‌توانید وضعیت درخواست بازگشت خود را در هر زمان پیگیری کنید.",
      details: [
        "وارد حساب کاربری خود شوید",
        "به بخش 'درخواست‌های بازگشت' بروید",
        "وضعیت درخواست را مشاهده کنید (در انتظار بررسی، تأیید شده، در حال ارسال، تکمیل شده)",
        "در صورت نیاز، با پشتیبانی تماس بگیرید",
        "همه مراحل از طریق ایمیل به شما اطلاع‌رسانی می‌شود",
      ],
      tip: "شماره درخواست خود را یادداشت کنید تا در صورت نیاز به پشتیبانی، آن را داشته باشید.",
    },
  ];

  const returnConditions = [
    {
      icon: CheckCircle,
      title: "شرایط پذیرش بازگشت",
      items: [
        "کالا تا ۷ روز کاری پس از تحویل",
        "بسته‌بندی اصلی و سالم",
        "کالا بدون استفاده و آسیب",
        "همراه با فاکتور خرید",
      ],
    },
    {
      icon: XCircle,
      title: "موارد عدم پذیرش بازگشت",
      items: [
        "کالاهای آرایشی و بهداشتی باز شده",
        "کالاهای سفارشی و ویژه",
        "کالاهای با تاریخ انقضای گذشته",
        "کالاهای آسیب دیده توسط مشتری",
      ],
    },
  ];

  return (
    <>
      <div className={styles.returnPage} dir="rtl">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <div className={styles.breadcrumbContainer}>
            <Link href="/" className={styles.breadcrumbLink}>
              خانه
            </Link>
            <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
            <span className={styles.breadcrumbCurrent}>
              رویه‌های بازگشت کالا
            </span>
          </div>
        </nav>

        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1 className={styles.title}>رویه‌های بازگشت کالا</h1>
            <p className={styles.subtitle}>
              راهنمای کامل بازگشت کالا در آولیس. با مطالعه این راهنما، به‌راحتی
              می‌توانید درخواست بازگشت کالا خود را ثبت کنید و از خدمات ما
              بهره‌مند شوید.
            </p>
          </div>

          {/* Last Updated */}
          <div className={styles.lastUpdated}>
            <span className={styles.updateLabel}>آخرین به‌روزرسانی:</span>
            <span className={styles.updateDate}>۱۴۰۵/۰۴/۳۰</span>
          </div>

          {/* Return Conditions Summary */}
          <div className={styles.conditionsSection}>
            <h2 className={styles.conditionsTitle}>شرایط بازگشت کالا</h2>
            <div className={styles.conditionsGrid}>
              {returnConditions.map((condition, index) => {
                const Icon = condition.icon;
                return (
                  <div key={index} className={styles.conditionCard}>
                    <div className={styles.conditionHeader}>
                      <div className={styles.conditionIconWrapper}>
                        <Icon
                          size={20}
                          className={
                            index === 0
                              ? styles.conditionIconAccept
                              : styles.conditionIconReject
                          }
                        />
                      </div>
                      <h3 className={styles.conditionTitle}>
                        {condition.title}
                      </h3>
                    </div>
                    <ul className={styles.conditionList}>
                      {condition.items.map((item, idx) => (
                        <li key={idx} className={styles.conditionItem}>
                          <span className={styles.conditionBullet} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Return Steps */}
          <div className={styles.returnSteps}>
            <h2 className={styles.stepsTitle}>مراحل بازگشت کالا</h2>
            <div className={styles.stepsGrid}>
              {returnSteps.map((step, index) => {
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
                      <p className={styles.stepDescription}>
                        {step.description}
                      </p>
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
          </div>

          {/* Additional Information */}
          <div className={styles.additionalInfo}>
            <h3 className={styles.additionalTitle}>اطلاعات بیشتر</h3>
            <div className={styles.additionalGrid}>
              <div className={styles.additionalItem}>
                <h4>سوالات متداول</h4>
                <p>
                  پاسخ به رایج‌ترین سوالات شما درباره بازگشت کالا، شرایط و مراحل
                  آن.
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

          {/* Important Notice */}
          <div className={styles.noticeSection}>
            <div className={styles.noticeBox}>
              <AlertTriangle size={24} className={styles.noticeIcon} />
              <div className={styles.noticeContent}>
                <h4 className={styles.noticeTitle}>توجه مهم</h4>
                <p className={styles.noticeText}>
                  کالاهای آرایشی و بهداشتی به دلیل مسائل بهداشتی، در صورت باز
                  شدن بسته‌بندی، قابل بازگشت نمی‌باشند. لطفاً قبل از باز کردن
                  بسته، از سلامت و تطابق کالا با سفارش خود اطمینان حاصل کنید.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReturnPage;
