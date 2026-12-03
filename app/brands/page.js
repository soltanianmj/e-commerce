// app/brands/page.js
import brandsData from "../data/brands.json";
import Link from "next/link";
import styles from "./page.module.css";
import { ChevronLeft } from "lucide-react";
import BrandsClient from "./BrandsClient";

export const metadata = {
  title: "برندهای لوکس و معتبر عطر و محصولات آرایشی و بهداشتی | آولیس",
  description:
    "مجموعه‌ای از بهترین برندهای عطر، محصولات آرایشی و بهداشتی جهان با ضمانت اصالت و کیفیت در فروشگاه اینترنتی آولیس",
  alternates: {
    canonical: "https://avelisse.ir/brands",
  },
};

export default function BrandsPage() {
  return (
    <>
      <div className={styles.pageWrapper} dir="rtl">
        {/* مسیر هدایت (Breadcrumb) */}
        <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
          <div className={styles.breadcrumbContainer}>
            <Link href="/" className={styles.breadcrumbLink}>
              خانه
            </Link>
            <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
            <span className={styles.breadcrumbCurrent}>برندها</span>
          </div>
        </nav>

        <div className={styles.container}>
          {/* بخش هدر */}
          <div className={styles.topSection}>
            <div className={styles.topSectionContent}>
              <div className={styles.headerContent}>
                <div className={styles.headerText}>
                  <h1 className={styles.title}>برندهای آولیس</h1>
                  <p className={styles.subtitle}>
                    مجموعه‌ای از برندهای لوکس و معتبر عطر، آرایشی و بهداشتی را
                    کشف کنید
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* بخش جستجو و نمایش برندها (کلاینت کامپوننت) */}
          <BrandsClient brandsData={brandsData} />
        </div>
      </div>
    </>
  );
}
