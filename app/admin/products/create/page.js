// page.js
"use client";
import { useState } from "react";
import ProductForm from "../../../components/ProductForm/ProductForm";
import { createClient } from "../../../utils/supabase/client";

export default function CreateProductPage() {
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const {
        productData,
        mainImageUrl,
        galleryUrls,
        sizeVariants,
        colorVariants,
      } = data;

      // Insert product
      const { data: product, error: productError } = await supabase
        .from("products")
        .insert([productData])
        .select()
        .single();

      if (productError) throw productError;

      // Insert gallery images
      if (galleryUrls.length > 0) {
        const imageData = galleryUrls.map((url, index) => ({
          product_id: product.id,
          image_url: url,
          is_primary: index === 0,
          display_order: index,
        }));

        const { error: imageError } = await supabase
          .from("product_images")
          .insert(imageData);

        if (imageError) throw imageError;
      }

      // Insert size variants
      if (sizeVariants.length > 0) {
        const sizeData = sizeVariants.map((v) => ({
          product_id: product.id,
          ...v,
        }));

        const { error: sizeError } = await supabase
          .from("product_size_variants")
          .insert(sizeData);

        if (sizeError) throw sizeError;
      }

      // Insert color variants
      if (colorVariants.length > 0) {
        const colorData = colorVariants.map((v) => ({
          product_id: product.id,
          ...v,
        }));

        const { error: colorError } = await supabase
          .from("product_color_variants")
          .insert(colorData);

        if (colorError) throw colorError;
      }

      // Show success message (handled in ProductForm)
    } catch (error) {
      console.error("Error creating product:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProductForm
      onSubmit={handleSubmit}
      submitButtonText="ایجاد محصول"
      loading={loading}
    />
  );
}
