// app/[categoryId]/page.js
import { createClient } from "../utils/supabase/server";
import ProductCard from "../components/ProductCard/ProductCard";
import categoriesData from "../data/categories.json";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import styles from "./page.module.css";

// Generate metadata dynamically
export async function generateMetadata({ params }) {
  const { categoryId } = await params;

  // Get category name based on category_id
  const getCategoryName = (categoryId) => {
    return categoryId === "hair"
      ? "مو"
      : categoryId === "hygienic"
        ? "بهداشتی"
        : categoryId === "makeup"
          ? "آرایشی"
          : "عطر";
  };

  const categoryName = getCategoryName(categoryId);
  const baseUrl = "https://avelisse.ir";

  return {
    title: `محصولات ${categoryName} | آولیس - فروشگاه تخصصی عطر و محصولات آرایشی`,
    description: `خرید محصولات ${categoryName} اصل و با کیفیت از آولیس. فروشگاه تخصصی عطر، آرایشی و بهداشتی با ضمانت اصالت و بهترین قیمت.`,
    alternates: {
      canonical: `${baseUrl}/${categoryId}`,
    },
    openGraph: {
      title: `محصولات ${categoryName} | آولیس`,
      description: `خرید محصولات ${categoryName} اصل و با کیفیت از آولیس. فروشگاه تخصصی عطر، آرایشی و بهداشتی با ضمانت اصالت.`,
      url: `${baseUrl}/${categoryId}`,
      siteName: "آولیس",
      images: [
        {
          url: `${baseUrl}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: `محصولات ${categoryName} آولیس`,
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
}

export default async function CategoryPage({ params }) {
  const { categoryId } = await params;
  const supabase = await createClient();

  // Validate category exists
  const category = categoriesData.find((cat) => cat.id === categoryId);
  if (!category) {
    notFound();
  }

  // Get subcategories (children) for this category
  const subcategories = category.children || [];

  // Fetch products for this category
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("category_id", categoryId)
    .order("created_at", { ascending: false })
    .limit(15);

  if (error) {
    console.error("Error fetching products:", error);
    return <div>خطا در بارگذاری محصولات</div>;
  }

  // Get category name based on category_id
  const getCategoryName = (categoryId) => {
    return categoryId === "hair"
      ? "مو"
      : categoryId === "hygienic"
        ? "بهداشتی"
        : categoryId === "makeup"
          ? "آرایشی"
          : "عطر";
  };

  return (
    <>
      <nav dir="rtl" className={styles.breadcrumb} aria-label="مسیر صفحه">
        <div className={styles.breadcrumbContainer}>
          <Link href="/" className={styles.breadcrumbLink}>
            خانه
          </Link>
          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
          <span className={styles.breadcrumbCurrent}>
            {getCategoryName(categoryId)}
          </span>
        </div>
      </nav>

      {subcategories.length > 0 && (
        <div className={styles.subcategoriesSection} dir="rtl">
          <div className={styles.subcategoriesContainer}>
            <p className={styles.subcategoriesTitle}>
              فیلتر بر اساس زیر دسته ها
            </p>
            <div className={styles.subcategoriesList}>
              {subcategories.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/${categoryId}/${sub.id}`}
                  className={styles.subcategoryLink}>
                  <span className={styles.subcategoryName}>{sub.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <ProductCard
        data={products || []}
        categoryId={categoryId}
        title={category?.name || "محصولات"}
        columns={5}
        limit={15}
      />
    </>
  );
}
