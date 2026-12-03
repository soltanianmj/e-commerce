// app/[categoryId]/[subcategoryId]/[subSubcategoryId]/page.js
import { createClient } from "../../../utils/supabase/server";
import ProductCard from "../../../components/ProductCard/ProductCard";
import categoriesData from "../../../data/categories.json";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import styles from "./page.module.css";

// Generate metadata dynamically
export async function generateMetadata({ params }) {
  const { categoryId, subcategoryId, subSubcategoryId } = await params;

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

  // Validate and find the sub-subcategory
  const category = categoriesData.find((cat) => cat.id === categoryId);
  const subcategory = category?.children?.find(
    (sub) => sub.id === subcategoryId,
  );
  const subSubcategory = subcategory?.children?.find(
    (subsub) => subsub.id === subSubcategoryId,
  );

  const categoryName = getCategoryName(categoryId);
  const subcategoryName = subcategory?.name || "محصولات";
  const subSubcategoryName = subSubcategory?.name || "محصولات";
  const baseUrl = "https://avelisse.ir";

  return {
    title: `${subSubcategoryName} | ${subcategoryName} | ${categoryName} | آولیس - فروشگاه تخصصی عطر و محصولات آرایشی`,
    description: `خرید ${subSubcategoryName} اصل و با کیفیت از آولیس. فروشگاه تخصصی عطر، آرایشی و بهداشتی با ضمانت اصالت و بهترین قیمت.`,
    alternates: {
      canonical: `${baseUrl}/${categoryId}/${subcategoryId}/${subSubcategoryId}`,
    },
    openGraph: {
      title: `${subSubcategoryName} | ${subcategoryName} | ${categoryName} | آولیس`,
      description: `خرید ${subSubcategoryName} اصل و با کیفیت از آولیس. فروشگاه تخصصی عطر، آرایشی و بهداشتی با ضمانت اصالت.`,
      url: `${baseUrl}/${categoryId}/${subcategoryId}/${subSubcategoryId}`,
      siteName: "AVELISSE | آولیس",
      images: [
        {
          url: `${baseUrl}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: `${subSubcategoryName} | ${subcategoryName} آولیس`,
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

export default async function SubSubcategoryPage({ params }) {
  const { categoryId, subcategoryId, subSubcategoryId } = await params;
  const supabase = await createClient();

  // Validate category exists
  const category = categoriesData.find((cat) => cat.id === categoryId);
  if (!category) {
    notFound();
  }

  // Validate subcategory exists
  const subcategory = category.children?.find(
    (sub) => sub.id === subcategoryId,
  );
  if (!subcategory) {
    notFound();
  }

  // Validate sub-subcategory exists
  const subSubcategory = subcategory.children?.find(
    (subsub) => subsub.id === subSubcategoryId,
  );
  if (!subSubcategory) {
    notFound();
  }

  // Fetch products for this sub-subcategory
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("category_id", categoryId)
    .eq("subcategory_id", subcategoryId)
    .eq("sub_subcategory_id", subSubcategoryId)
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
      {/* Breadcrumb */}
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
          <Link
            href={`/${categoryId}/${subcategoryId}`}
            className={styles.breadcrumbLink}>
            {subcategory.name}
          </Link>
          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
          <span className={styles.breadcrumbCurrent}>
            {subSubcategory.name}
          </span>
        </div>
      </nav>

      <ProductCard
        data={products || []}
        categoryId={categoryId}
        subcategoryId={subcategoryId}
        subSubcategoryId={subSubcategoryId}
        title={subSubcategory?.name || "محصولات"}
        columns={5}
        limit={15}
      />
    </>
  );
}
