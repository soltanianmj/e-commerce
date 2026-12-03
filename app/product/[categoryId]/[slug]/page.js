import { createClient } from "../../../utils/supabase/server";
import { notFound } from "next/navigation";
import ProductCardWithCart from "../../../components/ProductCardWithCart/ProductCardWithCart";
import SnapProductGrid from "../../../components/SnapProductGrid/SnapProductGrid";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import styles from "./page.module.css";
import { ChevronLeft } from "lucide-react";

// Generate metadata dynamically
export async function generateMetadata({ params }) {
  const { categoryId, slug } = await params;
  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("category_id", categoryId)
    .eq("slug", slug)
    .single();

  if (error || !product) {
    return {
      title: "محصول یافت نشد",
      description: "محصول مورد نظر در فروشگاه موجود نمی‌باشد.",
    };
  }

  // Get gallery images for OG image
  const { data: galleryImages } = await supabase
    .from("product_images")
    .select("image_url")
    .eq("product_id", product.id)
    .order("display_order", { ascending: true })
    .limit(1);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://avelisse.ir";

  const productUrl = `${siteUrl}/product/${categoryId}/${slug}`;

  // Get the main image or first gallery image
  let ogImageUrl = null;

  if (product.main_image) {
    ogImageUrl = product.main_image;
  } else if (
    galleryImages &&
    galleryImages.length > 0 &&
    galleryImages[0].image_url
  ) {
    ogImageUrl = galleryImages[0].image_url;
  }

  // Clean up the image URL
  let fullOgImageUrl;

  if (ogImageUrl) {
    if (ogImageUrl.startsWith("http://") || ogImageUrl.startsWith("https://")) {
      fullOgImageUrl = ogImageUrl;
    } else if (ogImageUrl.startsWith("/")) {
      fullOgImageUrl = `${siteUrl}${ogImageUrl}`;
    } else {
      fullOgImageUrl = `${siteUrl}/${ogImageUrl}`;
    }
  } else {
    fullOgImageUrl = `${siteUrl}/default-og-image.jpg`;
  }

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

  return {
    title: product.meta_title,
    description: product.meta_description,

    keywords: `${product.title}, ${product.title_en}, ${getCategoryName(
      product.category_id,
    )}, محصولات آرایشی, محصولات بهداشتی`,

    alternates: {
      canonical: productUrl,
    },

    openGraph: {
      title: product.title,
      description: product.meta_description,
      url: productUrl,
      siteName: "فروشگاه محصولات آرایشی و بهداشتی",
      images: [
        {
          url: fullOgImageUrl,
          width: 600,
          height: 600,
          alt: product.title,
          type: "image/jpeg",
          secureUrl: fullOgImageUrl,
        },
      ],
      locale: "fa_IR",
      type: "website",
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const { categoryId, slug } = await params;
  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("category_id", categoryId)
    .eq("slug", slug)
    .single();

  if (error || !product) {
    notFound();
  }

  const { data: relatedProduct } = await supabase
    .from("products")
    .select("*")
    .eq("sub_subcategory_id", product.sub_subcategory_id)
    .neq("slug", slug)
    .order("created_at", { ascending: false })
    .limit(16);

  const { data: galleryImages } = await supabase
    .from("product_images")
    .select("image_url")
    .eq("product_id", product.id)
    .order("display_order", { ascending: true });

  const { data: sizeVariants } = await supabase
    .from("product_size_variants")
    .select("*")
    .eq("product_id", product.id)
    .order("size", { ascending: true });

  const { data: colorVariants } = await supabase
    .from("product_color_variants")
    .select("*")
    .eq("product_id", product.id)
    .order("color_name", { ascending: true });

  const galleryImageUrls = galleryImages?.map((img) => img.image_url) || [];

  const productForCard = {
    ...product,
    sizes: sizeVariants || [],
    colors: colorVariants || [],
    gallery_images: galleryImageUrls,
  };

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
    <div className={styles.wrapper}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="مسیر صفحه">
        <div className={styles.breadcrumbContainer}>
          <Link href="/" className={styles.breadcrumbLink}>
            خانه
          </Link>

          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />

          <Link
            href={`/${product.category_id}`}
            className={styles.breadcrumbLink}>
            {getCategoryName(product.category_id)}
          </Link>

          <ChevronLeft size={16} className={styles.breadcrumbSeparator} />

          <span className={styles.breadcrumbCurrent}>{product.title}</span>
        </div>
      </nav>

      <div className={styles.titleWrapper}>
        <h1 className={styles.productTitle}>{product.title}</h1>

        <p className={styles.productTitleEn}>{product.title_en}</p>
      </div>

      <div className={styles.container}>
        {/* Left Column - Product Details */}
        <div className={styles.leftColumn}>
          <div className={styles.detailsContent}>
            {/* Description */}
            <div className={styles.descriptionSection}>
              <h2 className={styles.sectionTitle}>توضیحات محصول</h2>

              <div className={styles.description}>
                {product.description ? (
                  <Markdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                    components={{
                      h1: ({ node, ...props }) => (
                        <h1 className={styles.markdownH1} {...props} />
                      ),

                      h2: ({ node, ...props }) => (
                        <h2 className={styles.markdownH2} {...props} />
                      ),

                      h3: ({ node, ...props }) => (
                        <h3 className={styles.markdownH3} {...props} />
                      ),

                      h4: ({ node, ...props }) => (
                        <h4 className={styles.markdownH4} {...props} />
                      ),

                      p: ({ node, ...props }) => (
                        <p className={styles.markdownP} {...props} />
                      ),

                      ul: ({ node, ...props }) => (
                        <ul className={styles.markdownUl} {...props} />
                      ),

                      ol: ({ node, ...props }) => (
                        <ol className={styles.markdownOl} {...props} />
                      ),

                      li: ({ node, ...props }) => (
                        <li className={styles.markdownLi} {...props} />
                      ),

                      a: ({ node, ...props }) => (
                        <a className={styles.markdownA} {...props} />
                      ),

                      strong: ({ node, ...props }) => (
                        <strong className={styles.markdownStrong} {...props} />
                      ),

                      em: ({ node, ...props }) => (
                        <em className={styles.markdownEm} {...props} />
                      ),

                      code: ({ node, inline, ...props }) =>
                        inline ? (
                          <code
                            className={styles.markdownCodeInline}
                            {...props}
                          />
                        ) : (
                          <code
                            className={styles.markdownCodeBlock}
                            {...props}
                          />
                        ),

                      pre: ({ node, ...props }) => (
                        <pre className={styles.markdownPre} {...props} />
                      ),

                      blockquote: ({ node, ...props }) => (
                        <blockquote
                          className={styles.markdownBlockquote}
                          {...props}
                        />
                      ),

                      img: ({ node, ...props }) => (
                        <img className={styles.markdownImg} {...props} />
                      ),

                      table: ({ node, ...props }) => {
                        const hasLongContent = node.children?.some((row) =>
                          row.children?.some(
                            (cell) => cell.children?.[0]?.value?.length > 50,
                          ),
                        );

                        return (
                          <div className={styles.markdownTableWrapper}>
                            <table
                              className={`${styles.markdownTable} ${
                                hasLongContent ? styles["wrap-cells"] : ""
                              }`}
                              {...props}
                            />
                          </div>
                        );
                      },

                      th: ({ node, ...props }) => (
                        <th className={styles.markdownTh} {...props} />
                      ),

                      td: ({ node, ...props }) => (
                        <td className={styles.markdownTd} {...props} />
                      ),
                    }}>
                    {product.description}
                  </Markdown>
                ) : (
                  "توضیحاتی برای این محصول ثبت نشده است."
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Product Card */}
        <div className={styles.rightColumn}>
          <div className={styles.stickyCardWrapper}>
            <ProductCardWithCart product={productForCard} />
          </div>
        </div>
      </div>

      <SnapProductGrid
        data={relatedProduct || []}
        title="محصولات مشابه"
        showDots={true}
        autoScroll={true}
      />
    </div>
  );
}
