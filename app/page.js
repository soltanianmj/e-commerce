import styles from "./page.module.css";
import { createClient } from "./utils/supabase/server";
import BannerSlider from "./components/BannerSlider/BannerSlider";
import SnapProductGrid from "./components/SnapProductGrid/SnapProductGrid";

export default async function Home() {
  const slides = [
    {
      // Desktop: 1440x400px (3.6:1)
      image:
        "https://gyfjvzajptnhalgjwtcx.supabase.co/storage/v1/object/public/banner/desktop/nature-banner-1440x400.webp",
      // Tablet: 768x300px (2.56:1)

      mobileImage:
        "https://gyfjvzajptnhalgjwtcx.supabase.co/storage/v1/object/public/banner/mobile/nature-banner-480x200.webp",
      href: "/product/hygienic/day-and-night-anti-spot-cream-volume-genobiotic",
      alt: "کرم ضد لک روز و شب ژنوبایوتیک",
    },
    {
      image:
        "https://gyfjvzajptnhalgjwtcx.supabase.co/storage/v1/object/public/banner/desktop/tech-banner-1440x400.webp",
      tabletImage:
        "https://gyfjvzajptnhalgjwtcx.supabase.co/storage/v1/object/public/banner/tablet/tech-banner-768x300.webp",
      mobileImage:
        "https://gyfjvzajptnhalgjwtcx.supabase.co/storage/v1/object/public/banner/mobile/tech-banner-480x200.webp",
      href: "/product/hygienic/facial-exfoliating-serum-contains-alpha-and-beta-hydroxy-acids-genobiotic",
      alt: "سرم آلفا و بتاهیدروکسی اسید ژنوبایوتیک",
    },
    {
      image:
        "https://gljstedyagdojkwfgdup.supabase.co/storage/v1/object/public/banner/fusion-water-geno-web.jpeg",
      mobileImage:
        "https://gljstedyagdojkwfgdup.supabase.co/storage/v1/object/public/banner/fusion-water-geno-mob.jpeg",
      href: "/product/hygienic/fusion-water-sunscreen-genobiotic",
      alt: "ضد آفتاب بی رنگ فیوژن واتر ژنوبایوتیک",
    },
  ];

  // header
  // banner slider
  // [cool-bitter] [cool-sweet] [warm-bitter] [warm-sweet]
  // discount banner
  // [cool] [sweet]
  // brand slider
  // blog

  const supabase = await createClient();

  const { data: lalique } = await supabase
    .from("products")
    .select(
      "id, title, price, discount, main_image, category_id, slug, in_stock",
    )
    .eq("brand_id", "lalique")
    .order("created_at", { ascending: false })
    .limit(16);

  return (
    <div className={styles.page}>
      {/* <BannerSlider
        slides={slides}
        autoPlay={true}
        autoPlayInterval={4000}
        showArrows={true}
        showDots={true}
        pauseOnHover={true}
      /> */}

      <SnapProductGrid
        data={lalique || []}
        title=" محصولات برند لالیک"
        showDots={true}
        autoScroll={true}
      />
    </div>
  );
}
