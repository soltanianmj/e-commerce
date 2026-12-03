// app/[categoryId]/[subcategoryId]/page.js
import { createClient } from "../../utils/supabase/server";
import ProductCard from "../../components/ProductCard/ProductCard";
import categoriesData from "../../data/categories.json";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import styles from "./page.module.css";

// Generate metadata dynamically
export async function generateMetadata({ params }) {
  const { categoryId, subcategoryId } = await params;

  // Get category name
  const getCategoryName = (categoryId) => {
    return categoryId === "hair"
      ? "مو"
      : categoryId === "hygienic"
        ? "بهداشتی"
        : categoryId === "makeup"
          ? "آرایشی"
          : "عطر";
  };

  // Find the subcategory
  const category = categoriesData.find((cat) => cat.id === categoryId);
  const subcategory = category?.children?.find(
    (sub) => sub.id === subcategoryId,
  );

  const categoryName = getCategoryName(categoryId);
  const subcategoryName = subcategory?.name || "محصولات";
  const baseUrl = "https://avelisse.ir";

  return {
    title: `${subcategoryName} | ${categoryName} | آولیس - فروشگاه تخصصی عطر و محصولات آرایشی`,
    description: `خرید محصولات ${subcategoryName} اصل و با کیفیت از آولیس. فروشگاه تخصصی عطر، آرایشی و بهداشتی با ضمانت اصالت و بهترین قیمت.`,
    alternates: {
      canonical: `${baseUrl}/${categoryId}/${subcategoryId}`,
    },
    openGraph: {
      title: `${subcategoryName} | ${categoryName} | آولیس`,
      description: `خرید محصولات ${subcategoryName} اصل و با کیفیت از آولیس. فروشگاه تخصصی عطر، آرایشی و بهداشتی با ضمانت اصالت.`,
      url: `${baseUrl}/${categoryId}/${subcategoryId}`,
      siteName: "آولیس",
      images: [
        {
          url: `${baseUrl}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: `${subcategoryName} | ${categoryName} آولیس`,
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

export default async function SubcategoryPage({ params }) {
  const { categoryId, subcategoryId } = await params;
  const supabase = await createClient();

  // Validate category exists
  const category = categoriesData.find((cat) => cat.id === categoryId);
  if (!category) {
    notFound();
  }

  // Find the subcategory
  const subcategory = category.children?.find(
    (sub) => sub.id === subcategoryId,
  );
  if (!subcategory) {
    notFound();
  }

  // Get sub-subcategories (children of this subcategory)
  const subSubcategories = subcategory.children || [];

  // Get category name
  const getCategoryName = (categoryId) => {
    return categoryId === "hair"
      ? "مو"
      : categoryId === "hygienic"
        ? "بهداشتی"
        : categoryId === "makeup"
          ? "آرایشی"
          : "عطر";
  };

  // Fetch products for this subcategory
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("subcategory_id", subcategoryId)
    .order("created_at", { ascending: false })
    .limit(15);

  if (error) {
    console.error("Error fetching products:", error);
    return <div>خطا در بارگذاری محصولات</div>;
  }

  return (
    <>
      <nav dir="rtl" className={styles.breadcrumb} aria-label="مسیر صفحه">
        <div className={styles.breadcrumbContainer}>
          <Link href="/" className={styles.breadcrumbLink}>
            خانه
          </Link>
          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
          <Link href={`/${categoryId}`} className={styles.breadcrumbLink}>
            {getCategoryName(categoryId)}
          </Link>
          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
          <span className={styles.breadcrumbCurrent}>{subcategory.name}</span>
        </div>
      </nav>

      {/* Sub-Subcategories Section */}
      {subSubcategories.length > 0 && (
        <div className={styles.subcategoriesSection} dir="rtl">
          <div className={styles.subcategoriesContainer}>
            <p className={styles.subcategoriesTitle}>
              فیلتر بر اساس زیر دسته ها
            </p>
            <div className={styles.subcategoriesList}>
              {subSubcategories.map((subSub) => (
                <Link
                  key={subSub.id}
                  href={`/${categoryId}/${subcategoryId}/${subSub.id}`}
                  className={styles.subcategoryLink}>
                  <span className={styles.subcategoryName}>{subSub.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <ProductCard
        data={products || []}
        categoryId={categoryId}
        title={subcategory.name || "محصولات"}
        columns={5}
        limit={15}
      />
    </>
  );
}
