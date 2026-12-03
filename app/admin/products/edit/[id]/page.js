// app/admin/products/edit/[id]/page.js
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import EditProductForm from "../../../../components/EditProductForm/EditProductForm";
import { createClient } from "../../../../utils/supabase/client";
import styles from "./page.module.css";
import { Loader2 } from "lucide-react";

export default function EditProductPage() {
  const [loading, setLoading] = useState(false);
  const [initialData, setInitialData] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();
  const params = useParams();
  const productId = params.id;
  const supabase = createClient();

  useEffect(() => {
    if (productId) {
      fetchProductData(productId);
    } else {
      router.push("/admin/products/edit");
    }
  }, [productId]);

  const fetchProductData = async (id) => {
    setFetchLoading(true);
    setError("");
    try {
      if (!id || id.length < 10) {
        throw new Error("شناسه محصول معتبر نیست");
      }

      const { data: product, error: productError } = await supabase
        .from("products")
        .select(
          `
          id,
          title,
          title_en,
          slug,
          description,
          price,
          discount,
          in_stock,
          meta_title,
          meta_description,
          main_image,
          brand_id,
          category_id,
          subcategory_id,
          sub_subcategory_id,
          attributes,
          created_at,
          updated_at,
          product_images (
            id,
            image_url,
            is_primary,
            display_order
          ),
          product_size_variants (
            id,
            size,
            price,
            in_stock
          ),
          product_color_variants (
            id,
            color_hex,
            in_stock,
            color_name
          )
        `,
        )
        .eq("id", id)
        .single();

      if (productError) {
        if (productError.code === "PGRST116") {
          throw new Error("محصول مورد نظر یافت نشد");
        }
        throw productError;
      }

      if (!product) {
        throw new Error("محصول مورد نظر یافت نشد");
      }

      // Transform data to match the EditProductForm expected format
      const transformedData = {
        ...product,
        size_variants:
          product.product_size_variants?.map((v) => ({
            id: v.id,
            sizeId: v.size,
            size: v.size,
            price: v.price.toString(),
            inStock: v.in_stock ?? true,
            sizeName: v.size,
          })) || [],
        color_variants:
          product.product_color_variants?.map((v) => ({
            id: v.id,
            colorHex: v.color_hex,
            color_hex: v.color_hex,
            colorName: v.color_name || "",
            inStock: v.in_stock ?? true,
          })) || [],
        product_images:
          product.product_images?.sort(
            (a, b) => (a.display_order || 0) - (b.display_order || 0),
          ) || [],
      };

      setInitialData(transformedData);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching product:", err);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (data) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const {
        productData,
        mainImageUrl,
        galleryUrls,
        sizeVariants,
        colorVariants,
        existingGalleryImages,
      } = data;

      // Update product
      const { error: productError } = await supabase
        .from("products")
        .update({
          title: productData.title,
          title_en: productData.title_en,
          slug: productData.slug,
          description: productData.description,
          price: productData.price,
          discount: productData.discount,
          in_stock: productData.in_stock,
          meta_title: productData.meta_title,
          meta_description: productData.meta_description,
          main_image: mainImageUrl || productData.main_image,
          brand_id: productData.brand_id,
          category_id: productData.category_id,
          subcategory_id: productData.subcategory_id,
          sub_subcategory_id: productData.sub_subcategory_id,
          attributes: productData.attributes,
          updated_at: new Date().toISOString(),
        })
        .eq("id", productId);

      if (productError) throw productError;

      // Handle gallery images - delete existing
      const { error: deleteError } = await supabase
        .from("product_images")
        .delete()
        .eq("product_id", productId);

      if (deleteError) throw deleteError;

      const uniqueGalleryUrls = [...new Set(galleryUrls || [])];

      if (uniqueGalleryUrls.length > 0) {
        const imageData = uniqueGalleryUrls.map((url, index) => ({
          product_id: productId,
          image_url: url,
          is_primary: index === 0,
          display_order: index,
        }));

        const { error: imageError } = await supabase
          .from("product_images")
          .insert(imageData);

        if (imageError) throw imageError;
      }

      // Handle size variants - delete existing
      const { error: deleteSizeError } = await supabase
        .from("product_size_variants")
        .delete()
        .eq("product_id", productId);

      if (deleteSizeError) throw deleteSizeError;

      if (sizeVariants && sizeVariants.length > 0) {
        const sizeData = sizeVariants.map((v) => ({
          product_id: productId,
          size: v.size,
          price: v.price,
          in_stock: v.in_stock ?? true,
        }));

        const { error: sizeError } = await supabase
          .from("product_size_variants")
          .insert(sizeData);

        if (sizeError) throw sizeError;
      }

      // Handle color variants - delete existing
      const { error: deleteColorError } = await supabase
        .from("product_color_variants")
        .delete()
        .eq("product_id", productId);

      if (deleteColorError) throw deleteColorError;

      if (colorVariants && colorVariants.length > 0) {
        const colorData = colorVariants.map((v) => ({
          product_id: productId,
          color_hex: v.color_hex,
          color_name: v.color_name || "",
          in_stock: v.in_stock ?? true,
        }));

        const { error: colorError } = await supabase
          .from("product_color_variants")
          .insert(colorData);

        if (colorError) throw colorError;
      }

      // Fetch updated product data to refresh the form
      await fetchProductData(productId);

      setSuccess("محصول با موفقیت ویرایش شد");
    } catch (error) {
      console.error("Error updating product:", error);
      setError("خطا در ویرایش محصول: " + error.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Loader2 className={styles.loadingSpinner} size={48} />
        <p className={styles.loadingText}>در حال بارگذاری اطلاعات محصول...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <div className={styles.errorBox}>
            <h2 className={styles.errorTitle}>خطا</h2>
            <p className={styles.errorMessage}>{error}</p>
            <button
              onClick={() => router.push("/admin/products/edit")}
              className={styles.backButton}>
              بازگشت به لیست محصولات
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {initialData && (
        <EditProductForm
          initialData={initialData}
          onSubmit={handleSubmit}
          submitButtonText="ویرایش محصول"
          loading={loading}
        />
      )}
    </div>
  );
}
