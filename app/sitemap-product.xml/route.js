import { SitemapStream, streamToPromise } from "sitemap";
import { createClient } from "../utils/supabase/server";

export async function GET() {
  const baseUrl = "https://avelisse.ir";
  const supabase = await createClient();

  try {
    const { data: allproducts = [], error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const sitemap = new SitemapStream({ hostname: baseUrl });

    allproducts.forEach((el) => {
      sitemap.write({
        url: `/product/${el.category_id}/${el.slug}`,
        lastmod: el.updated_at || el.created_at,
        changefreq: "weekly",
        priority: 0.9,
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
    console.error("Product sitemap error:", error);
    return new Response(null, { status: 500 });
  }
}
