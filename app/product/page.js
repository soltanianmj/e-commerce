// app/page.js
import { createClient } from "../utils/supabase/server";
import ProductCard from "../components/ProductCard/ProductCard";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import styles from "./page.module.css";

// Generate metadata for the home/products page

export const metadata = {
  title: "آولیس (AVELISSE) | خرید عطر و محصولات آرایشی و بهداشتی",
  description:
    "فروشگاه تخصصی عطر و محصولات آرایشی و بهداشتی. خرید از بهترین برندهای عطر و زیبایی با تضمین اصالت کالا و ارسال به سراسر کشور.",

  alternates: {
    canonical: "https://avelisse.ir/",
  },

  openGraph: {
    title: "آولیس (AVELISSE) | فروشگاه عطر و زیبایی",
    description: "تجربه خرید عطرهای لوکس و محصولات آرایشی و بهداشتی از آولیس.",
    url: "https://avelisse.ir/",
    siteName: "AVELISSE | آولیس",
    images: [
      {
        url: "https://avelisse.ir/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "AVELISSE - آولیس",
      },
    ],
    locale: "fa_IR",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function Home() {
  const supabase = await createClient();
  // Get initial 15 products using range
  const { data: initialProducts } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
    .range(0, 14);

  return (
    <>
      <nav dir="rtl" className={styles.breadcrumb} aria-label="مسیر صفحه">
        <div className={styles.breadcrumbContainer}>
          <Link href="/" className={styles.breadcrumbLink}>
            خانه
          </Link>
          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
          <span className={styles.breadcrumbCurrent}>فروشگاه</span>
        </div>
      </nav>

      <ProductCard
        data={initialProducts || []}
        showLoadMore={true}
        columns={5}
        limit={15}
        title="همه محصولات"
      />
    </>
  );
}
