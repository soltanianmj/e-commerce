// app/faq/page.js
import React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ShoppingBag,
  Truck,
  RefreshCw,
  CreditCard,
  Shield,
  Package,
  User,
  HelpCircle,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";
import styles from "./page.module.css";

export const metadata = {
  title: "سوالات متداول | آولیس - پاسخ به سوالات خرید اینترنتی",
  description:
    "پاسخ به سوالات متداول درباره خرید، ارسال، پرداخت، بازگشت کالا و خدمات آولیس. راهنمای کامل ثبت سفارش، پیگیری مرسوله و شرایط بازگشت کالا.",
  alternates: {
    canonical: "https://avelisse.ir/faq",
  },
};

const FAQPage = () => {
  const faqCategories = [
    {
      id: "orders",
      title: "ثبت سفارش و خرید",
      icon: ShoppingBag,
      questions: [
        {
          question: "چگونه می‌توانم در آولیس سفارش ثبت کنم؟",
          answer:
            "برای ثبت سفارش در آولیس، کافی است محصول مورد نظر خود را به سبد خرید اضافه کنید، سپس وارد حساب کاربری خود شوید یا ثبت نام کنید، آدرس تحویل را وارد کرده و روش پرداخت را انتخاب نمایید. پس از تأیید نهایی، سفارش شما ثبت خواهد شد.",
        },
        {
          question: "آیا برای ثبت سفارش نیاز به ثبت نام دارم؟",
          answer:
            "بله، برای ثبت سفارش در آولیس نیاز به ثبت نام و ایجاد حساب کاربری دارید. ثبت نام بسیار سریع و آسان است و به شما امکان می‌دهد تاریخچه سفارشات خود را مشاهده کرده و از تخفیف‌های ویژه بهره‌مند شوید.",
        },
        {
          question: "چگونه می‌توانم سفارش خود را پیگیری کنم؟",
          answer:
            "پس از ثبت سفارش، کد رهگیری برای شما ارسال می‌شود. می‌توانید با وارد شدن به حساب کاربری خود، وضعیت سفارش را مشاهده کرده و مراحل پردازش و ارسال را پیگیری نمایید.",
        },
      ],
    },
    {
      id: "shipping",
      title: "ارسال و تحویل",
      icon: Truck,
      questions: [
        {
          question: "هزینه ارسال چگونه محاسبه می‌شود؟",
          answer:
            "هزینه ارسال بر اساس وزن بسته، مقصد و روش ارسال محاسبه می‌شود. برای سفارشات بالای ۵۰۰,۰۰۰ تومان، ارسال رایگان می‌باشد. هزینه دقیق ارسال در زمان ثبت سفارش به شما نمایش داده می‌شود.",
        },
        {
          question: "زمان تحویل سفارش چقدر است؟",
          answer:
            "زمان تحویل سفارشات در تهران بین ۲۴ تا ۴۸ ساعت و در شهرستان‌ها بین ۳ تا ۷ روز کاری می‌باشد. زمان دقیق ارسال بسته به روش ارسال و مقصد متفاوت است و در زمان ثبت سفارش اعلام می‌شود.",
        },
        {
          question: "آیا امکان ارسال به شهرستان‌ها وجود دارد؟",
          answer:
            "بله، آولیس به تمام نقاط کشور ارسال دارد. هزینه ارسال به شهرستان‌ها بر اساس وزن بسته و فاصله محاسبه می‌شود و در زمان ثبت سفارش قابل مشاهده است.",
        },
      ],
    },
    {
      id: "returns",
      title: "بازگشت و تعویض کالا",
      icon: RefreshCw,
      questions: [
        {
          question: "شرایط بازگشت کالا چیست؟",
          answer:
            "در صورت وجود هرگونه مغایرت، نقص یا آسیب در کالای دریافتی، می‌توانید حداکثر تا ۷ روز کاری پس از تحویل، درخواست بازگشت کالا را ثبت نمایید. کالا باید در بسته‌بندی اصلی خود و با تمام اجزای همراه بازگردانده شود.",
        },
        {
          question: "هزینه بازگشت کالا بر عهده کیست؟",
          answer:
            "در صورت مغایرت یا نقص در کالا، هزینه بازگشت بر عهده آولیس می‌باشد. در سایر موارد مانند تغییر نظر مشتری، هزینه بازگشت بر عهده خریدار خواهد بود.",
        },
        {
          question: "چگونه کالا را بازگردانم؟",
          answer:
            "برای بازگشت کالا، ابتدا با پشتیبانی آولیس تماس بگیرید و شماره سفارش خود را اعلام کنید. سپس راهنمایی‌های لازم برای ارسال کالا به آدرس ما به شما ارائه خواهد شد.",
        },
      ],
    },
    {
      id: "payment",
      title: "پرداخت و امنیت",
      icon: CreditCard,
      questions: [
        {
          question: "روش‌های پرداخت در آولیس چیست؟",
          answer:
            "آولیس از درگاه‌های امن بانکی برای پرداخت آنلاین استفاده می‌کند. شما می‌توانید از طریق کارت‌های بانکی عضو شتاب، پرداخت خود را انجام دهید. همچنین پرداخت از طریق کیف پول الکترونیکی نیز امکان‌پذیر است.",
        },
        {
          question: "آیا اطلاعات کارت بانکی من در سیستم ذخیره می‌شود؟",
          answer:
            "خیر، اطلاعات کارت بانکی شما هرگز در سیستم آولیس ذخیره نمی‌شود. تمامی تراکنش‌ها از طریق درگاه‌های امن بانکی انجام می‌شود و اطلاعات مالی شما کاملاً محفوظ است.",
        },
        {
          question: "آیا امکان پرداخت در محل وجود دارد؟",
          answer:
            "در حال حاضر امکان پرداخت در محل برای سفارشات تهران و برخی شهرهای بزرگ فراهم است. برای اطلاع از دقیق روش‌های پرداخت، در زمان ثبت سفارش گزینه‌های موجود را مشاهده فرمایید.",
        },
      ],
    },
    {
      id: "products",
      title: "محصولات و تضمین اصالت",
      icon: Package,
      questions: [
        {
          question: "آیا محصولات آولیس اصل هستند؟",
          answer:
            "بله، تمامی محصولات عرضه شده در آولیس دارای ضمانت اصالت کالا می‌باشند. ما محصولات را مستقیماً از برندهای معتبر و تأمین‌کنندگان رسمی تهیه می‌کنیم و اصالت کالا را تضمین می‌نماییم.",
        },
        {
          question: "چگونه از اصالت کالا مطمئن شوم؟",
          answer:
            "همه محصولات آولیس دارای کد رهگیری و هولوگرام اصالت هستند. شما می‌توانید با اسکن کد QR روی بسته‌بندی، اصالت کالا را در سایت برند مربوطه استعلام نمایید.",
        },
        {
          question: "آیا امکان تست محصولات وجود دارد؟",
          answer:
            "متأسفانه به دلیل مسائل بهداشتی، امکان تست محصولات آرایشی و بهداشتی در فروشگاه اینترنتی وجود ندارد. اما ما با ارائه توضیحات کامل و تصاویر با کیفیت، به شما در انتخاب بهترین محصول کمک می‌کنیم.",
        },
      ],
    },
    {
      id: "account",
      title: "حساب کاربری",
      icon: User,
      questions: [
        {
          question: "چگونه حساب کاربری ایجاد کنم؟",
          answer:
            "برای ایجاد حساب کاربری، روی دکمه ورود/ثبت نام در بالای صفحه کلیک کنید. سپس اطلاعات مورد نیاز شامل نام، ایمیل و شماره تلفن را وارد کرده و رمز عبور خود را تعیین نمایید.",
        },
        {
          question: "رمز عبور خود را فراموش کرده‌ام، چه کنم؟",
          answer:
            "در صفحه ورود، روی گزینه &quot;فراموشی رمز عبور&quot; کلیک کنید. ایمیل خود را وارد نمایید تا لینک بازیابی رمز عبور برای شما ارسال شود. با کلیک روی لینک، می‌توانید رمز عبور جدیدی تعیین کنید.",
        },
        {
          question: "چگونه اطلاعات حساب کاربری خود را ویرایش کنم؟",
          answer:
            "پس از ورود به حساب کاربری، به بخش &quot;پروفایل&quot; بروید. در این بخش می‌توانید اطلاعات شخصی، آدرس‌ها و تنظیمات حساب خود را ویرایش نمایید.",
        },
      ],
    },
    {
      id: "discounts",
      title: "تخفیف‌ها و پیشنهادات ویژه",
      icon: Shield,
      questions: [
        {
          question: "چگونه از تخفیف‌های آولیس مطلع شوم؟",
          answer:
            "با عضویت در خبرنامه آولیس، از جدیدترین تخفیف‌ها، کدهای تخفیف و پیشنهادات ویژه مطلع شوید. همچنین می‌توانید ما را در شبکه‌های اجتماعی دنبال کنید.",
        },
        {
          question: "کد تخفیف چگونه اعمال می‌شود؟",
          answer:
            "در مرحله تسویه حساب، کادر &quot;کد تخفیف&quot; را مشاهده خواهید کرد. کد تخفیف خود را در آن وارد کرده و روی &quot;اعمال&quot; کلیک کنید تا تخفیف به سبد خرید شما اضافه شود.",
        },
      ],
    },
    {
      id: "support",
      title: "پشتیبانی و ارتباط با ما",
      icon: HelpCircle,
      questions: [
        {
          question: "چگونه با پشتیبانی آولیس تماس بگیرم؟",
          answer:
            "شما می‌توانید از طریق تلفن ۰۲۱-۰۹۳۵۳۳۹۹۲۰۱ ایمیل info@avelisse.ir یا فرم تماس با ما در سایت، با تیم پشتیبانی آولیس در ارتباط باشید. همچنین در شبکه‌های اجتماعی نیز پاسخگوی شما هستیم.",
        },
        {
          question: "ساعات پاسخگویی پشتیبانی چه زمانی است؟",
          answer:
            "تیم پشتیبانی آولیس از شنبه تا پنجشنبه از ساعت ۹ الی ۲۱ پاسخگوی شما عزیزان می‌باشند. در روزهای تعطیل، پیام‌های شما در اولین روز کاری پاسخ داده می‌شوند.",
        },
      ],
    },
  ];

  // Helper to render a single FAQ item with collapsible behavior
  const FAQItem = ({ question, answer, index }) => {
    const itemId = `faq-item-${index}`;

    return (
      <details className={styles.faqItem} id={itemId}>
        <summary className={styles.faqQuestion}>
          <span className={styles.questionText}>{question}</span>
          <span className={styles.faqToggle} aria-hidden="true">
            <span className={styles.toggleIcon} />
          </span>
        </summary>
        <div className={styles.faqAnswer}>
          <p>{answer}</p>
        </div>
      </details>
    );
  };

  return (
    <>
      <div className={styles.faqPage} dir="rtl">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <div className={styles.breadcrumbContainer}>
            <Link href="/" className={styles.breadcrumbLink}>
              خانه
            </Link>
            <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
            <span className={styles.breadcrumbCurrent}>سوالات متداول</span>
          </div>
        </nav>

        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <h1 className={styles.title}>سوالات متداول</h1>
            <p className={styles.subtitle}>
              پاسخ به رایج‌ترین سوالات شما درباره خرید، ارسال، پرداخت، بازگشت
              کالا و خدمات آولیس
            </p>
          </div>

          {/* Quick Contact */}
          <div className={styles.quickContact}>
            <span className={styles.quickContactLabel}>نیاز به کمک دارید؟</span>
            <div className={styles.quickContactLinks}>
              <Link href="/contact" className={styles.quickContactLink}>
                <Phone size={18} />
                تماس با ما
              </Link>
              <Link href="/contact" className={styles.quickContactLink}>
                <Mail size={18} />
                ایمیل
              </Link>
              <Link href="/contact" className={styles.quickContactLink}>
                <MessageCircle size={18} />
                پیام فوری
              </Link>
            </div>
          </div>

          {/* FAQ Categories */}
          <div className={styles.faqCategories}>
            {faqCategories.map((category) => {
              const Icon = category.icon;
              return (
                <div key={category.id} className={styles.faqCategory}>
                  <div className={styles.categoryHeader}>
                    <div className={styles.categoryIconWrapper}>
                      <Icon size={22} className={styles.categoryIcon} />
                    </div>
                    <h2 className={styles.categoryTitle}>{category.title}</h2>
                  </div>
                  <div className={styles.categoryQuestions}>
                    {category.questions.map((item, index) => (
                      <FAQItem
                        key={`${category.id}-${index}`}
                        question={item.question}
                        answer={item.answer}
                        index={`${category.id}-${index}`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Still Have Questions */}
          <div className={styles.stillHaveQuestions}>
            <div className={styles.stillHaveQuestionsContent}>
              <h3 className={styles.stillHaveQuestionsTitle}>
                هنوز سوالی دارید؟
              </h3>
              <p className={styles.stillHaveQuestionsText}>
                اگر پاسخ سوال خود را در این صفحه نیافتید، تیم پشتیبانی آولیس
                آماده پاسخگویی به شماست.
              </p>
              <div className={styles.stillHaveQuestionsActions}>
                <Link href="/contact" className={styles.contactButton}>
                  تماس با پشتیبانی
                  <ChevronLeft size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FAQPage;
