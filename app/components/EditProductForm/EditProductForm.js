// EditProductForm.js
"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "../../utils/supabase/client";
import styles from "./EditProductForm.module.css";
import {
  Camera,
  Plus,
  Trash2,
  ChevronDown,
  Loader2,
  Lock,
  Search,
  X,
} from "lucide-react";

// Import JSON data directly
import brandsData from "../../data/brands.json";
import categoriesData from "../../data/categories.json";
import sizesData from "../../data/sizes.json";
import { findCategory, getSubcategories } from "../../utils/categoryUtils";

const EditProductForm = ({
  initialData,
  onSubmit,
  submitButtonText = "ویرایش محصول",
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    title: "",
    titleEn: "",
    slug: "",
    description: "",
    price: "",
    discount: "0",
    inStock: true,
    metaTitle: "",
    metaDescription: "",
    brandId: "",
    categoryId: "",
    subcategoryId: "",
    subSubcategoryId: "",
    attributes: {},
  });

  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState("");
  const [existingMainImage, setExistingMainImage] = useState("");
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [existingGalleryImages, setExistingGalleryImages] = useState([]);
  const [sizeVariants, setSizeVariants] = useState([]);
  const [colorVariants, setColorVariants] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filteredSubcategories, setFilteredSubcategories] = useState([]);
  const [filteredSubSubcategories, setFilteredSubSubcategories] = useState([]);

  const [newSizeVariant, setNewSizeVariant] = useState({
    sizeId: "",
    price: "",
    inStock: true,
  });
  const [newColorVariant, setNewColorVariant] = useState({
    colorName: "",
    colorHex: "#000000",
    inStock: true,
  });

  // Brand search states
  const [brandSearchTerm, setBrandSearchTerm] = useState("");
  const [isBrandDropdownOpen, setIsBrandDropdownOpen] = useState(false);
  const [filteredBrands, setFilteredBrands] = useState(brandsData);
  const brandSearchRef = useRef(null);
  const brandDropdownRef = useRef(null);

  const mainImageInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const supabase = createClient();

  // Filter brands based on search term
  useEffect(() => {
    const filtered = brandsData.filter((brand) =>
      brand.name.toLowerCase().includes(brandSearchTerm.toLowerCase()),
    );
    setFilteredBrands(filtered);
  }, [brandSearchTerm]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        brandDropdownRef.current &&
        !brandDropdownRef.current.contains(event.target) &&
        brandSearchRef.current &&
        !brandSearchRef.current.contains(event.target)
      ) {
        setIsBrandDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatPrice = (value) => {
    if (!value && value !== 0) return "";
    const digits = value.toString().replace(/\D/g, "");
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const parsePrice = (value) => {
    if (!value) return "";
    return value.replace(/,/g, "");
  };

  const handlePriceChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "");
    setFormData({ ...formData, price: formatPrice(digits) });
  };

  const handleSizePriceChange = (index, value) => {
    const digits = value.replace(/\D/g, "");
    updateSizeVariant(index, "price", formatPrice(digits));
  };

  const handleNewSizePriceChange = (value) => {
    const digits = value.replace(/\D/g, "");
    setNewSizeVariant({ ...newSizeVariant, price: formatPrice(digits) });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleBrandSelect = (brandId) => {
    setFormData({ ...formData, brandId });
    setBrandSearchTerm("");
    setIsBrandDropdownOpen(false);
    // Find the selected brand name to display in the input
    const selectedBrand = brandsData.find((b) => b.id === brandId);
    if (selectedBrand) {
      setBrandSearchTerm(selectedBrand.name);
    }
  };

  const handleBrandSearchChange = (e) => {
    const value = e.target.value;
    setBrandSearchTerm(value);
    setIsBrandDropdownOpen(true);
    // Clear selected brand if search term doesn't match any brand exactly
    if (value && !brandsData.some((b) => b.name === value)) {
      setFormData({ ...formData, brandId: "" });
    }
  };

  const handleBrandInputFocus = () => {
    setIsBrandDropdownOpen(true);
    // If no search term, show all brands
    if (!brandSearchTerm) {
      setFilteredBrands(brandsData);
    }
  };

  const clearBrandSearch = () => {
    setBrandSearchTerm("");
    setFormData({ ...formData, brandId: "" });
    setFilteredBrands(brandsData);
    setIsBrandDropdownOpen(false);
  };

  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setFormData({
      ...formData,
      categoryId,
      subcategoryId: "",
      subSubcategoryId: "",
    });

    if (categoryId) {
      const subcategories = getSubcategories(categoryId);
      setFilteredSubcategories(subcategories);
    } else {
      setFilteredSubcategories([]);
    }
    setFilteredSubSubcategories([]);
  };

  const handleSubcategoryChange = (e) => {
    const subcategoryId = e.target.value;
    setFormData({
      ...formData,
      subcategoryId,
      subSubcategoryId: "",
    });

    if (subcategoryId) {
      const subcategories = getSubcategories(subcategoryId);
      setFilteredSubSubcategories(subcategories);
    } else {
      setFilteredSubSubcategories([]);
    }
  };

  const handleSubSubcategoryChange = (e) => {
    setFormData({ ...formData, subSubcategoryId: e.target.value });
  };

  useEffect(() => {
    if (!initialData) return;

    setFormData({
      title: initialData.title || "",
      titleEn: initialData.title_en || "",
      slug: initialData.slug || "",
      description: initialData.description || "",
      price: formatPrice(initialData.price?.toString() || ""),
      discount: initialData.discount?.toString() || "0",
      inStock: initialData.in_stock ?? true,
      metaTitle: initialData.meta_title || "",
      metaDescription: initialData.meta_description || "",
      brandId: initialData.brand_id || "",
      categoryId: initialData.category_id || "",
      subcategoryId: initialData.subcategory_id || "",
      subSubcategoryId: initialData.sub_subcategory_id || "",
      attributes: initialData.attributes || {},
    });

    // Set brand search term with the brand name
    if (initialData.brand_id) {
      const brand = brandsData.find((b) => b.id === initialData.brand_id);
      if (brand) {
        setBrandSearchTerm(brand.name);
      }
    }

    if (initialData.main_image) {
      setExistingMainImage(initialData.main_image);
      setMainImagePreview(initialData.main_image);
    }

    if (initialData.product_images?.length > 0) {
      const galleryUrls = initialData.product_images.map(
        (img) => img.image_url,
      );
      setExistingGalleryImages(galleryUrls);
      setGalleryPreviews(galleryUrls);
    }

    if (initialData.size_variants?.length > 0) {
      const formattedSizeVariants = initialData.size_variants.map((v) => ({
        ...v,
        sizeId: v.size || v.sizeId,
        sizeName: v.size || v.sizeName,
        price: v.price?.toString() || "0",
        inStock: v.in_stock ?? v.inStock ?? true,
      }));
      setSizeVariants(formattedSizeVariants);
    }

    if (initialData.color_variants?.length > 0) {
      const formattedColorVariants = initialData.color_variants.map((v) => {
        return {
          id: v.id || `temp-${Date.now()}-${Math.random()}`,
          colorName: v.color_name || v.colorName || v.name || "",
          colorHex: v.color_hex || v.colorHex || v.hex || "#000000",
          inStock: v.in_stock ?? v.inStock ?? true,
          _original: v,
        };
      });

      setColorVariants(formattedColorVariants);
    }

    if (initialData.category_id) {
      const subcategories = getSubcategories(initialData.category_id);
      setFilteredSubcategories(subcategories);

      if (initialData.subcategory_id) {
        const subSubcategories = getSubcategories(initialData.subcategory_id);
        setFilteredSubSubcategories(subSubcategories);
      }
    }
  }, [initialData]);

  const handleMainImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("لطفاً یک فایل تصویری انتخاب کنید");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("حجم تصویر نباید بیشتر از ۵ مگابایت باشد");
      return;
    }

    setMainImageFile(file);
    setMainImagePreview(URL.createObjectURL(file));
    setExistingMainImage("");
    setError("");
  };

  const handleGallerySelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const validFiles = files.filter((file) => {
      if (!file.type.startsWith("image/")) {
        setError(`فایل ${file.name} یک تصویر معتبر نیست`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`حجم تصویر ${file.name} نباید بیشتر از ۵ مگابایت باشد`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setGalleryFiles([...galleryFiles, ...validFiles]);
    setGalleryPreviews([
      ...galleryPreviews,
      ...validFiles.map((file) => URL.createObjectURL(file)),
    ]);
    setError("");
  };

  const removeGalleryImage = (index) => {
    const isExisting = index < existingGalleryImages.length;
    const adjustedIndex = isExisting
      ? index
      : index - existingGalleryImages.length;

    if (isExisting) {
      const updatedExisting = existingGalleryImages.filter(
        (_, i) => i !== adjustedIndex,
      );
      setExistingGalleryImages(updatedExisting);
      setGalleryPreviews(galleryPreviews.filter((_, i) => i !== index));
    } else {
      const updatedFiles = galleryFiles.filter((_, i) => i !== adjustedIndex);
      setGalleryFiles(updatedFiles);
      setGalleryPreviews(galleryPreviews.filter((_, i) => i !== index));
    }
  };

  const removeMainImage = () => {
    if (mainImagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(mainImagePreview);
    }
    setMainImageFile(null);
    setMainImagePreview("");
    setExistingMainImage("");
    if (mainImageInputRef.current) {
      mainImageInputRef.current.value = "";
    }
  };

  const uploadFile = async (file, folder) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const {
      data: { publicUrl },
    } = supabase.storage.from("product-images").getPublicUrl(filePath);

    return publicUrl;
  };

  const addSizeVariant = () => {
    if (!newSizeVariant.sizeId || !newSizeVariant.price) {
      setError("لطفاً سایز و قیمت را وارد کنید");
      return;
    }
    const selectedSize = sizesData.find((s) => s.id === newSizeVariant.sizeId);
    setSizeVariants([
      ...sizeVariants,
      {
        ...newSizeVariant,
        sizeName: selectedSize?.name || newSizeVariant.sizeId,
        id: `temp-${Date.now()}`,
        price: newSizeVariant.price,
      },
    ]);
    setNewSizeVariant({ sizeId: "", price: "", inStock: true });
    setError("");
  };

  const removeSizeVariant = (index) => {
    setSizeVariants(sizeVariants.filter((_, i) => i !== index));
  };

  const updateSizeVariant = (index, field, value) => {
    const updated = [...sizeVariants];
    updated[index] = { ...updated[index], [field]: value };
    setSizeVariants(updated);
  };

  const addColorVariant = () => {
    if (!newColorVariant.colorName.trim()) {
      setError("لطفاً نام رنگ را وارد کنید");
      return;
    }
    if (!newColorVariant.colorHex) {
      setError("لطفاً رنگ را انتخاب کنید");
      return;
    }
    setColorVariants([
      ...colorVariants,
      {
        ...newColorVariant,
        id: `temp-${Date.now()}`,
      },
    ]);
    setNewColorVariant({ colorName: "", colorHex: "#000000", inStock: true });
    setError("");
  };

  const removeColorVariant = (index) => {
    setColorVariants(colorVariants.filter((_, i) => i !== index));
  };

  const updateColorVariant = (index, field, value) => {
    const updated = [...colorVariants];
    updated[index] = { ...updated[index], [field]: value };
    setColorVariants(updated);
  };

  // ---------- PERFUME ATTRIBUTE HELPERS ----------
  const setPerfumeAttr = (key, value) => {
    setFormData((prev) => {
      const nextAttributes = { ...prev.attributes };
      const nextPerfume = { ...(nextAttributes.perfume || {}) };

      if (value === undefined || value === "" || value === null) {
        delete nextPerfume[key];
      } else {
        nextPerfume[key] = value;
      }

      if (Object.keys(nextPerfume).length > 0) {
        nextAttributes.perfume = nextPerfume;
      } else {
        delete nextAttributes.perfume;
      }

      return { ...prev, attributes: nextAttributes };
    });
  };

  const togglePerfumeNote = (note) => {
    const current = formData.attributes.perfume?.scent_notes || [];
    const next = current.includes(note)
      ? current.filter((n) => n !== note)
      : [...current, note];
    setPerfumeAttr("scent_notes", next.length ? next : undefined);
  };

  // ---------- HYGIENIC / MAKEUP ATTRIBUTE HELPERS ----------
  const setHygienicAttr = (key, value) => {
    setFormData((prev) => {
      const nextAttributes = { ...prev.attributes };
      const nextHygienic = { ...(nextAttributes.hygienic || {}) };

      if (value === undefined || value === "" || value === null) {
        delete nextHygienic[key];
      } else {
        nextHygienic[key] = value;
      }

      if (Object.keys(nextHygienic).length > 0) {
        nextAttributes.hygienic = nextHygienic;
      } else {
        delete nextAttributes.hygienic;
      }

      return { ...prev, attributes: nextAttributes };
    });
  };

  const toggleHygienicItem = (key, item) => {
    const current = formData.attributes.hygienic?.[key] || [];
    const next = current.includes(item)
      ? current.filter((n) => n !== item)
      : [...current, item];
    setHygienicAttr(key, next.length ? next : undefined);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      // --- Auth check moved inside try/catch ---
      // const userStr = localStorage.getItem("user");
      // if (!userStr) {
      //   throw new Error("شما وارد سیستم نشده‌اید. لطفاً ابتدا وارد شوید.");
      // }

      // const user = JSON.parse(userStr);
      // if (!user.is_admin) {
      //   throw new Error(
      //     "شما مجوز ایجاد محصول را ندارید. این عملیات فقط برای مدیران سیستم مجاز است.",
      //   );
      // }

      const numericPrice = parsePrice(formData.price);

      if (!formData.title.trim()) throw new Error("عنوان محصول الزامی است");
      if (!formData.titleEn.trim())
        throw new Error("عنوان انگلیسی محصول الزامی است");
      if (!formData.slug.trim()) throw new Error("اسلاگ (آدرس) الزامی است");
      if (!numericPrice || parseFloat(numericPrice) <= 0) {
        throw new Error("قیمت معتبر الزامی است");
      }
      if (!formData.brandId) throw new Error("برند الزامی است");
      if (!formData.categoryId) throw new Error("دسته‌بندی الزامی است");

      const cleanSlug = formData.slug
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

      const productData = {
        title: formData.title.trim(),
        title_en: formData.titleEn.trim(),
        slug: cleanSlug,
        description: formData.description.trim(),
        price: parseFloat(numericPrice),
        discount: parseFloat(formData.discount) || 0,
        in_stock: formData.inStock,
        meta_title: formData.metaTitle.trim(),
        meta_description: formData.metaDescription.trim(),
        brand_id: formData.brandId,
        category_id: formData.categoryId,
        subcategory_id: formData.subcategoryId || null,
        sub_subcategory_id: formData.subSubcategoryId || null,
        attributes: formData.attributes,
      };

      let mainImageUrl = existingMainImage;
      if (mainImageFile) {
        mainImageUrl = await uploadFile(mainImageFile, "main");
      }
      productData.main_image = mainImageUrl;

      const newGalleryUrls = [];
      for (let i = 0; i < galleryFiles.length; i++) {
        const url = await uploadFile(galleryFiles[i], "gallery");
        newGalleryUrls.push(url);
      }

      const allGalleryUrls = [...existingGalleryImages, ...newGalleryUrls];

      const sizeVariantsData = sizeVariants.map((v) => ({
        size: v.sizeId || v.size,
        price: parseFloat(parsePrice(v.price)) || 0,
        in_stock: v.inStock ?? true,
      }));

      const colorVariantsData = colorVariants.map((v) => ({
        color_name: v.colorName || v.color_name || "",
        color_hex: v.colorHex || v.color_hex || "#000000",
        in_stock: v.inStock ?? v.in_stock ?? true,
      }));

      await onSubmit({
        productData,
        mainImageUrl,
        galleryUrls: allGalleryUrls,
        sizeVariants: sizeVariantsData,
        colorVariants: colorVariantsData,
        existingGalleryImages,
      });

      setSuccess("محصول با موفقیت ویرایش شد");
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Get the selected brand name for display
  const getSelectedBrandName = () => {
    if (formData.brandId) {
      const brand = brandsData.find((b) => b.id === formData.brandId);
      return brand ? brand.name : "";
    }
    return "";
  };

  return (
    <div className={styles.container}>
      {loading && (
        <div className={styles.loadingOverlay}>
          <div className={styles.spinnerContainer}>
            <Loader2 className={styles.spinner} size={48} />
            <p className={styles.spinnerText}>در حال ویرایش محصول...</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>اطلاعات پایه</h2>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                عنوان محصول (فارسی) <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className={styles.input}
                required
                dir="rtl"
                placeholder="مثال: کرم ضد آفتاب"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                عنوان محصول (انگلیسی) <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="titleEn"
                value={formData.titleEn}
                onChange={handleInputChange}
                className={styles.input}
                required
                dir="ltr"
                placeholder="Example: Sunscreen Cream"
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                اسلاگ محصول <span className={styles.required}>*</span>
              </label>
              <div className={styles.slugInputWrapper}>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  readOnly
                  className={`${styles.input} ${styles.slugLocked}`}
                  dir="ltr"
                  placeholder="اسلاگ محصول"
                />
                <Lock className={styles.lockIcon} size={18} />
              </div>
              <span className={styles.slugHelp}>اسلاگ قابل ویرایش نیست</span>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>وضعیت موجودی</label>
              <div className={styles.toggleWrapper}>
                <label className={styles.toggleSwitch}>
                  <input
                    type="checkbox"
                    name="inStock"
                    checked={formData.inStock}
                    onChange={handleInputChange}
                  />
                  <span className={styles.toggleSlider}></span>
                </label>
                <span className={styles.toggleLabel}>
                  {formData.inStock ? "موجود" : "ناموجود"}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>توضیحات</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className={`${styles.textarea} ${styles.long_textarea}`}
              dir="rtl"
              placeholder="توضیحات کامل محصول..."
              rows="4"
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                قیمت (تومان) <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="price"
                value={formData.price}
                onChange={handlePriceChange}
                className={`${styles.input} ${styles.priceInput}`}
                required
                placeholder="۰"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>تخفیف (%)</label>
              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleInputChange}
                className={`${styles.input} ${styles.noSpin}`}
                min="0"
                max="100"
                placeholder="۰"
              />
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>دسته‌بندی</h2>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                برند <span className={styles.required}>*</span>
              </label>
              <div className={styles.brandSearchWrapper} ref={brandDropdownRef}>
                <div className={styles.brandSearchContainer}>
                  <Search className={styles.searchIcon} size={18} />
                  <input
                    ref={brandSearchRef}
                    type="text"
                    value={brandSearchTerm}
                    onChange={handleBrandSearchChange}
                    onFocus={handleBrandInputFocus}
                    className={`${styles.input} ${styles.brandSearchInput}`}
                    placeholder="جستجوی برند..."
                    autoComplete="off"
                  />
                  {brandSearchTerm && (
                    <button
                      type="button"
                      onClick={clearBrandSearch}
                      className={styles.clearSearchBtn}>
                      <X size={16} />
                    </button>
                  )}
                  <ChevronDown
                    className={`${styles.selectIcon} ${isBrandDropdownOpen ? styles.dropdownOpen : ""}`}
                    size={16}
                  />
                </div>
                {isBrandDropdownOpen && (
                  <div className={styles.brandDropdown}>
                    {filteredBrands.length > 0 ? (
                      filteredBrands.map((brand) => (
                        <div
                          key={brand.id}
                          className={`${styles.brandOption} ${
                            formData.brandId === brand.id
                              ? styles.brandOptionSelected
                              : ""
                          }`}
                          onClick={() => handleBrandSelect(brand.id)}>
                          <span className={styles.brandOptionName}>
                            {brand.name}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className={styles.noBrandResult}>
                        <span>برندی یافت نشد</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>
                دسته‌بندی اصلی <span className={styles.required}>*</span>
              </label>
              <div className={styles.selectWrapper}>
                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleCategoryChange}
                  className={styles.select}
                  required>
                  <option value="">انتخاب دسته‌بندی</option>
                  {categoriesData.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className={styles.selectIcon} size={16} />
              </div>
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>زیردسته‌بندی</label>
              <div className={styles.selectWrapper}>
                <select
                  name="subcategoryId"
                  value={formData.subcategoryId}
                  onChange={handleSubcategoryChange}
                  className={styles.select}
                  disabled={!formData.categoryId}>
                  <option value="">انتخاب زیردسته‌بندی</option>
                  {filteredSubcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className={styles.selectIcon} size={16} />
              </div>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>زیردسته‌بندی سطح ۲</label>
              <div className={styles.selectWrapper}>
                <select
                  name="subSubcategoryId"
                  value={formData.subSubcategoryId}
                  onChange={handleSubSubcategoryChange}
                  className={styles.select}
                  disabled={!formData.subcategoryId}>
                  <option value="">انتخاب زیردسته‌بندی سطح ۲</option>
                  {filteredSubSubcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className={styles.selectIcon} size={16} />
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* ویژگی‌های عطر — اختیاری                                    */}
        {/* ============================================================ */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>ویژگی‌های عطر (اختیاری)</h2>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>طبع عطر</label>
              <div className={styles.selectWrapper}>
                <select
                  value={formData.attributes.perfume?.temperature || ""}
                  onChange={(e) =>
                    setPerfumeAttr("temperature", e.target.value)
                  }
                  className={styles.select}>
                  <option value="">انتخاب طبع</option>
                  <option value="cool">خنک</option>
                  <option value="warm">گرم</option>
                </select>
                <ChevronDown className={styles.selectIcon} size={16} />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>نت‌های رایحه</label>
              <div className={styles.checkboxGroup}>
                {[
                  { value: "gourmand", label: "گورماند" },
                  { value: "aromatic", label: "آروماتیک" },
                  { value: "woody", label: "چوبی" },
                  { value: "fruity", label: "میوه‌ای" },
                  { value: "floral", label: "گلی" },
                  { value: "spicy", label: "تند و ادویه‌ای" },
                  { value: "citrus", label: "ترش و مرکباتی" },
                  { value: "bitter", label: "تلخ" },
                  { value: "sweet", label: "شیرین" },
                  { value: "fresh", label: "تازه و خنک" },
                  { value: "aquatic", label: "آبی و دریایی" },
                  { value: "marine", label: "اقیانوسی و دریایی" },
                  { value: "green", label: "سبز و گیاهی" },
                  { value: "herbal", label: "گیاهی و علفی" },
                  { value: "earthy", label: "خاکی" },
                  { value: "mossy", label: "خزه‌ای" },
                  { value: "leather", label: "چرمی" },
                  { value: "smoky", label: "دودی" },
                  { value: "oud", label: "عودی" },
                  { value: "musky", label: "مشکی" },
                  { value: "amber", label: "کهربایی" },
                  { value: "powdery", label: "پودری" },
                  { value: "balsamic", label: "بالزامی" },
                  { value: "resinous", label: "رزینی" },
                  { value: "incense", label: "بخور و صمغی" },
                  { value: "vanilla", label: "وانیلی" },
                  { value: "creamy", label: "خامه‌ای و کرمی" },
                  { value: "nutty", label: "آجیلی و مغزی" },
                  { value: "salty", label: "شور و نمکی" },
                  { value: "metallic", label: "فلزی" },
                  { value: "ozonic", label: "اوزونی و هوای پاک" },
                  { value: "aldehydic", label: "آلدهیدی" },
                  { value: "animalic", label: "حیوانی" },
                  { value: "floral_fruity", label: "گلی و میوه‌ای" },
                  { value: "white_floral", label: "گل‌های سفید" },
                  { value: "rose", label: "گلابی و رز" },
                  { value: "lavender", label: "اسطوخودوسی" },
                  { value: "tropical", label: "میوه‌های استوایی" },
                  { value: "berry", label: "توتی و بری" },
                  { value: "aquatic_fresh", label: "آبی و فرش" },
                  { value: "warm_spicy", label: "ادویه‌ای گرم" },
                  { value: "dry_woody", label: "چوبی خشک" },
                  { value: "soft_woody", label: "چوبی ملایم" },
                  { value: "oriental", label: "شرقی" },
                  { value: "chypre", label: "شیپغ" },
                  { value: "fougere", label: "فوژه" },
                ].map((note) => {
                  const selected =
                    formData.attributes.perfume?.scent_notes?.includes(
                      note.value,
                    ) || false;
                  return (
                    <label key={note.value} className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => togglePerfumeNote(note.value)}
                      />
                      {note.label}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>ماندگاری</label>
            <div className={styles.selectWrapper}>
              <select
                value={formData.attributes.perfume?.longevity || ""}
                onChange={(e) => setPerfumeAttr("longevity", e.target.value)}
                className={styles.select}>
                <option value="">انتخاب ماندگاری</option>
                <option value="low">کم</option>
                <option value="medium">متوسط</option>
                <option value="high">زیاد</option>
              </select>
              <ChevronDown className={styles.selectIcon} size={16} />
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* ویژگی‌های آرایشی و بهداشتی — اختیاری                        */}
        {/* ============================================================ */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            ویژگی‌های آرایشی و بهداشتی (اختیاری)
          </h2>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>نوع پوست</label>
              <div className={styles.checkboxGroup}>
                {[
                  { value: "dry", label: "خشک" },
                  { value: "oily", label: "چرب" },
                  { value: "normal", label: "نرمال" },
                  { value: "sensitive", label: "حساس" },
                ].map((item) => {
                  const selected =
                    formData.attributes.hygienic?.skin_type?.includes(
                      item.value,
                    ) || false;
                  return (
                    <label key={item.value} className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() =>
                          toggleHygienicItem("skin_type", item.value)
                        }
                      />
                      {item.label}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>نوع محصول</label>
              <div className={styles.selectWrapper}>
                <select
                  value={formData.attributes.hygienic?.product_type || ""}
                  onChange={(e) =>
                    setHygienicAttr("product_type", e.target.value)
                  }
                  className={styles.select}>
                  <option value="">انتخاب نوع</option>
                  <option value="cream">کرم</option>
                  <option value="serum">سرم</option>
                  <option value="cleanser">شوینده</option>
                  <option value="makeup">آرایشی</option>
                  <option value="mask">ماسک</option>
                </select>
                <ChevronDown className={styles.selectIcon} size={16} />
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>نگرانی‌های پوستی</label>
            <div className={styles.checkboxGroup}>
              {[
                { value: "acne", label: "جوش" },
                { value: "wrinkles", label: "چین و چروک" },
                { value: "pores", label: "منافذ باز" },
                { value: "pigmentation", label: "لک" },
              ].map((item) => {
                const selected =
                  formData.attributes.hygienic?.concerns?.includes(
                    item.value,
                  ) || false;
                return (
                  <label key={item.value} className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() =>
                        toggleHygienicItem("concerns", item.value)
                      }
                    />
                    {item.label}
                  </label>
                );
              })}
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>ضد آفتاب (SPF)</label>
            <div className={styles.toggleWrapper}>
              <label className={styles.toggleSwitch}>
                <input
                  type="checkbox"
                  checked={formData.attributes.hygienic?.spf_present || false}
                  onChange={(e) =>
                    setHygienicAttr(
                      "spf_present",
                      e.target.checked || undefined,
                    )
                  }
                />
                <span className={styles.toggleSlider}></span>
              </label>
              <span className={styles.toggleLabel}>
                {formData.attributes.hygienic?.spf_present ? "دارد" : "ندارد"}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>اطلاعات سئو</h2>

          <div className={styles.formGroup}>
            <label className={styles.label}>عنوان متا</label>
            <input
              type="text"
              name="metaTitle"
              value={formData.metaTitle}
              onChange={handleInputChange}
              className={styles.input}
              dir="rtl"
              placeholder="عنوان برای موتورهای جستجو"
              maxLength="60"
            />
            <span className={styles.charCount}>
              {formData.metaTitle?.length || 0}/۶۰
            </span>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>توضیحات متا</label>
            <textarea
              name="metaDescription"
              value={formData.metaDescription}
              onChange={handleInputChange}
              className={styles.textarea}
              dir="rtl"
              placeholder="توضیحات برای موتورهای جستجو"
              rows="2"
              maxLength="160"
            />
            <span className={styles.charCount}>
              {formData.metaDescription?.length || 0}/۱۶۰
            </span>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>تصاویر محصول</h2>

          <div className={styles.imageUploadArea}>
            <h3 className={styles.subSectionTitle}>
              تصویر اصلی <span className={styles.badge}>الزامی</span>
            </h3>
            <div className={styles.mainImageUpload}>
              {mainImagePreview ? (
                <div className={styles.mainImagePreview}>
                  <img src={mainImagePreview} alt="تصویر اصلی" />
                  <button
                    type="button"
                    onClick={removeMainImage}
                    className={styles.removeImageBtn}
                    title="حذف تصویر">
                    <Trash2 size={18} />
                  </button>
                </div>
              ) : (
                <div
                  className={styles.uploadBox}
                  onClick={() => mainImageInputRef.current?.click()}>
                  <Camera className={styles.uploadIcon} size={48} />
                  <p>برای انتخاب تصویر اصلی کلیک کنید</p>
                  <span className={styles.uploadHint}>
                    JPEG, PNG, WebP (حداکثر ۵ مگابایت)
                  </span>
                </div>
              )}
              <input
                ref={mainImageInputRef}
                type="file"
                accept="image/*"
                onChange={handleMainImageSelect}
                style={{ display: "none" }}
              />
            </div>

            <div className={styles.galleryUpload}>
              <h3 className={styles.subSectionTitle}>گالری تصاویر</h3>
              <div className={styles.galleryGrid}>
                {galleryPreviews.map((preview, index) => (
                  <div key={index} className={styles.galleryItem}>
                    <img src={preview} alt={`گالری ${index + 1}`} />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(index)}
                      className={styles.removeImageBtn}
                      title="حذف تصویر">
                      <Trash2 size={16} />
                    </button>
                    {index < existingGalleryImages.length && (
                      <span className={styles.existingBadge}>موجود</span>
                    )}
                  </div>
                ))}
                <div
                  className={styles.addGalleryBox}
                  onClick={() => galleryInputRef.current?.click()}>
                  <Plus className={styles.plusIcon} size={36} />
                  <span>افزودن تصویر</span>
                </div>
              </div>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleGallerySelect}
                style={{ display: "none" }}
              />
              <p className={styles.galleryHint}>
                می‌توانید چندین تصویر را همزمان انتخاب کنید
              </p>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>متغیرهای سایز</h2>

          {sizeVariants.length > 0 ? (
            <div className={styles.variantsList}>
              {sizeVariants.map((variant, index) => (
                <div key={index} className={styles.variantItem}>
                  <span className={styles.variantLabel}>
                    {variant.sizeName || variant.size}
                  </span>
                  <input
                    type="text"
                    placeholder="قیمت"
                    value={variant.price || "0"}
                    onChange={(e) =>
                      handleSizePriceChange(index, e.target.value)
                    }
                    className={`${styles.variantInput} ${styles.priceInput}`}
                  />
                  <div className={styles.toggleWrapperSmall}>
                    <label className={styles.toggleSwitchSmall}>
                      <input
                        type="checkbox"
                        checked={variant.inStock ?? true}
                        onChange={(e) =>
                          updateSizeVariant(index, "inStock", e.target.checked)
                        }
                      />
                      <span className={styles.toggleSliderSmall}></span>
                    </label>
                    <span className={styles.toggleLabelSmall}>
                      {(variant.inStock ?? true) ? "موجود" : "ناموجود"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSizeVariant(index)}
                    className={styles.removeVariantBtn}
                    title="حذف سایز">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p
              style={{
                color: "var(--secondary-text)",
                textAlign: "right",
                padding: "8px 0",
              }}>
              هیچ سایزی برای این محصول ثبت نشده است
            </p>
          )}

          <div className={styles.addVariantRow}>
            <div className={styles.selectWrapper}>
              <select
                value={newSizeVariant.sizeId}
                onChange={(e) =>
                  setNewSizeVariant({
                    ...newSizeVariant,
                    sizeId: e.target.value,
                  })
                }
                className={`${styles.select} ${styles.variantSelect}`}>
                <option value="">انتخاب سایز</option>
                {sizesData.map((size) => (
                  <option key={size.id} value={size.id}>
                    {size.name}
                  </option>
                ))}
              </select>
              <ChevronDown className={styles.selectIcon} size={16} />
            </div>
            <input
              type="text"
              placeholder="قیمت"
              value={newSizeVariant.price}
              onChange={(e) => handleNewSizePriceChange(e.target.value)}
              className={`${styles.variantInput} ${styles.priceInput}`}
            />
            <div className={styles.toggleWrapperSmall}>
              <label className={styles.toggleSwitchSmall}>
                <input
                  type="checkbox"
                  checked={newSizeVariant.inStock}
                  onChange={(e) =>
                    setNewSizeVariant({
                      ...newSizeVariant,
                      inStock: e.target.checked,
                    })
                  }
                />
                <span className={styles.toggleSliderSmall}></span>
              </label>
              <span className={styles.toggleLabelSmall}>
                {newSizeVariant.inStock ? "موجود" : "ناموجود"}
              </span>
            </div>
            <button
              type="button"
              onClick={addSizeVariant}
              className={styles.addVariantBtn}>
              افزودن
            </button>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>متغیرهای رنگ</h2>

          {colorVariants.length > 0 ? (
            <div className={styles.variantsList}>
              {colorVariants.map((variant, index) => (
                <div key={index} className={styles.variantItem}>
                  <div className={styles.colorInputWrapper}>
                    <input
                      type="color"
                      value={variant.colorHex || "#000000"}
                      onChange={(e) =>
                        updateColorVariant(index, "colorHex", e.target.value)
                      }
                      className={styles.colorPickerHidden}
                    />
                    <div className={styles.colorDisplay}>
                      <div
                        className={styles.colorPreview}
                        style={{
                          backgroundColor: variant.colorHex || "#000000",
                        }}
                      />
                      <span className={styles.colorHexText}>
                        {variant.colorHex || "#000000"}
                      </span>
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="نام رنگ"
                    value={variant.colorName || ""}
                    onChange={(e) =>
                      updateColorVariant(index, "colorName", e.target.value)
                    }
                    className={styles.variantInput}
                    dir="rtl"
                  />
                  <div className={styles.toggleWrapperSmall}>
                    <label className={styles.toggleSwitchSmall}>
                      <input
                        type="checkbox"
                        checked={variant.inStock ?? true}
                        onChange={(e) =>
                          updateColorVariant(index, "inStock", e.target.checked)
                        }
                      />
                      <span className={styles.toggleSliderSmall}></span>
                    </label>
                    <span className={styles.toggleLabelSmall}>
                      {(variant.inStock ?? true) ? "موجود" : "ناموجود"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeColorVariant(index)}
                    className={styles.removeVariantBtn}
                    title="حذف رنگ">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p
              style={{
                color: "var(--secondary-text)",
                textAlign: "right",
                padding: "8px 0",
              }}>
              هیچ رنگی برای این محصول ثبت نشده است
            </p>
          )}

          <div className={styles.addVariantRow}>
            <div className={styles.colorInputWrapper}>
              <input
                type="color"
                value={newColorVariant.colorHex}
                onChange={(e) =>
                  setNewColorVariant({
                    ...newColorVariant,
                    colorHex: e.target.value,
                  })
                }
                className={styles.colorPickerHidden}
              />
              <div className={styles.colorDisplay}>
                <div
                  className={styles.colorPreview}
                  style={{ backgroundColor: newColorVariant.colorHex }}
                />
                <span className={styles.colorHexText}>
                  {newColorVariant.colorHex}
                </span>
              </div>
            </div>
            <input
              type="text"
              placeholder="نام رنگ"
              value={newColorVariant.colorName}
              onChange={(e) =>
                setNewColorVariant({
                  ...newColorVariant,
                  colorName: e.target.value,
                })
              }
              className={styles.variantInput}
              dir="rtl"
            />
            <div className={styles.toggleWrapperSmall}>
              <label className={styles.toggleSwitchSmall}>
                <input
                  type="checkbox"
                  checked={newColorVariant.inStock}
                  onChange={(e) =>
                    setNewColorVariant({
                      ...newColorVariant,
                      inStock: e.target.checked,
                    })
                  }
                />
                <span className={styles.toggleSliderSmall}></span>
              </label>
              <span className={styles.toggleLabelSmall}>
                {newColorVariant.inStock ? "موجود" : "ناموجود"}
              </span>
            </div>
            <button
              type="button"
              onClick={addColorVariant}
              className={styles.addVariantBtn}>
              افزودن
            </button>
          </div>
        </div>

        <div className={styles.formActions}>
          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}>
            {loading ? "در حال ویرایش..." : submitButtonText}
          </button>
        </div>

        {success && <div className={styles.success}>{success}</div>}
        {error && <div className={styles.error}>{error}</div>}
      </form>
    </div>
  );
};

export default EditProductForm;
