import { SitemapStream, streamToPromise } from "sitemap";

export async function GET() {
  const baseUrl = "https://avelisse.ir";
  const currentDate = new Date().toISOString();

  const corePages = ["", "product", "brands", "fragrance"];

  const utilityPages = [
    "about",
    "contact",
    "faq",
    "returns",
    "guide",
    "privacy",
    "terms",
  ];

  const sitemap = new SitemapStream({ hostname: baseUrl });

  corePages.forEach((route) => {
    sitemap.write({
      url: `/${route}`,
      lastmod: currentDate,
      changefreq: route === "" ? "daily" : "weekly",
      priority: route === "" ? 1.0 : 0.8,
    });
  });

  utilityPages.forEach((route) => {
    sitemap.write({
      url: `/${route}`,
      lastmod: currentDate,
      changefreq: "yearly",
      priority: 0.3,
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
}
