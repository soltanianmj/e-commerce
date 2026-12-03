// app/brands/[slug]/page.js
import { createClient } from "../../utils/supabase/server";
import brandsData from "../../data/brands.json";
import ProductCard from "../../components/ProductCard/ProductCard";
import styles from "./page.module.css";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// Generate metadata for each brand
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const brand = brandsData.find((b) => b.slug === slug);

  if (!brand) {
    return {
      title: "برند پیدا نشد",
      description: "برند مورد نظر یافت نشد",
    };
  }

  const brandName = brand.persian_name;
  const brandDescription =
    brand.description ||
    `محصولات اصلی و با کیفیت برند ${brandName} در فروشگاه اینترنتی آولیس`;

  return {
    title: ` محصولات اصلی و با کیفیت برند ${brandName} | آولیس`,
    description: brandDescription,
    alternates: {
      canonical: `https://avelisse.ir/brands/${brand.slug}`,
    },
    openGraph: {
      title: `${brandName} | محصولات اصلی و با کیفیت | آولیس`,
      description: brandDescription,
      url: `https://avelisse.ir/brands/${brand.slug}`,
      siteName: "آولیس",
      locale: "fa_IR",
      type: "website",
    },
  };
}

// Generate static paths
export async function generateStaticParams() {
  return brandsData.map((brand) => ({
    slug: brand.slug,
  }));
}

export default async function BrandPage({ params }) {
  const { slug } = await params;

  // Find the brand from the JSON data
  const brand = brandsData.find((b) => b.slug === slug);

  if (!brand) {
    notFound();
  }

  const supabase = await createClient();

  // Get initial 15 products for this brand
  const { data: initialProducts, count } = await supabase
    .from("products")
    .select("*", { count: "exact" })
    .eq("brand_id", brand.id)
    .order("created_at", { ascending: false })
    .range(0, 14);

  return (
    <>
      {/* Breadcrumb */}
      <nav dir="rtl" className={styles.breadcrumb} aria-label="مسیر صفحه">
        <div className={styles.breadcrumbContainer}>
          <Link href="/" className={styles.breadcrumbLink}>
            خانه
          </Link>
          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
          <Link href="/brands" className={styles.breadcrumbLink}>
            برندها
          </Link>
          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />
          <span className={styles.breadcrumbCurrent}>{brand.persian_name}</span>
        </div>
      </nav>

      {/* Brand Description */}
      {brand.description && (
        <section dir="rtl" className={styles.brandDescriptionSection}>
          <div className={styles.brandDescriptionContainer}>
            <h1 className={styles.brandTitle}>
              محصولات برند {brand.persian_name}
            </h1>
            <p className={styles.brandDescription}>{brand.description}</p>
            <p className={styles.brandDescriptionLink}>
              محصولات این برند را می‌توانید در کنار سایر{" "}
              <Link href="/brands" className={styles.inlineLink}>
                برندهای عطر و ادکلن
              </Link>{" "}
              در فروشگاه اینترنتی آولیس مشاهده کنید.
            </p>
          </div>
        </section>
      )}

      {/* Products */}
      <ProductCard
        data={initialProducts || []}
        showLoadMore={true}
        limit={15}
        columns={5}
        // title={`محصولات برند ${brand.persian_name}`}
        brandId={brand.id}
        totalCount={count || 0}
      />
    </>
  );
}
