import { SitemapStream, streamToPromise } from "sitemap";
import brandsData from "../data/brands.json";

export async function GET() {
  const baseUrl = "https://avelisse.ir";

  try {
    const sitemap = new SitemapStream({ hostname: baseUrl });
    const currentDate = new Date().toISOString();

    brandsData.forEach((brand) => {
      sitemap.write({
        url: `/brands/${brand.slug}`,
        changefreq: "weekly",
        priority: 0.8,
        lastmod: currentDate,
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
    console.error("Brand sitemap error:", error);
    return new Response(null, { status: 500 });
  }
}
