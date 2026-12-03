import { SitemapStream, streamToPromise } from "sitemap";
import categoriesData from "../data/categories.json";

export async function GET() {
  const baseUrl = "https://avelisse.ir";

  try {
    const fragranceCategory = categoriesData.find(
      (cat) => cat.id === "fragrance",
    );
    if (!fragranceCategory) {
      throw new Error("Fragrance category not found");
    }

    const sitemap = new SitemapStream({ hostname: baseUrl });
    const currentDate = new Date().toISOString();

    // Main category
    sitemap.write({
      url: "/fragrance",
      lastmod: currentDate,
      changefreq: "daily",
      priority: 0.9,
    });

    // Sub-categories and sub-sub-categories
    fragranceCategory.children.forEach((subCat) => {
      sitemap.write({
        url: `/fragrance/${subCat.slug}`,
        lastmod: currentDate,
        changefreq: "weekly",
        priority: 0.8,
      });

      subCat.children.forEach((subSubCat) => {
        sitemap.write({
          url: `/fragrance/${subCat.slug}/${subSubCat.slug}`,
          lastmod: currentDate,
          changefreq: "weekly",
          priority: 0.7,
        });
      });
    });

    sitemap.end();
    const xml = await streamToPromise(sitemap).then((data) => data.toString());

    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  } catch (error) {
    console.error("Fragrance sitemap error:", error);
    return new Response(null, { status: 500 });
  }
}
