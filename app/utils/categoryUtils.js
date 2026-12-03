// utils/categoryUtils.js
import categoriesData from "../data/categories.json";

// Helper to build href from category path
const buildHref = (category, parentPath = "") => {
  const path = parentPath
    ? `${parentPath}/${category.slug}`
    : `/${category.slug}`;
  return path;
};

// Convert categories to navigation format with generated href
export const convertCategoriesToNavItems = (categories, parentPath = "") => {
  return categories.map((category) => {
    const href = parentPath
      ? `${parentPath}/${category.slug}`
      : `/${category.slug}`;

    return {
      key: category.id,
      name: category.name,
      href: href,
      hasSubmenu: category.children && category.children.length > 0,
      submenu: category.children
        ? convertCategoriesToNavItems(category.children, href)
        : [],
    };
  });
};

// Find a category by ID recursively
export const findCategory = (id, categories = categoriesData) => {
  for (const category of categories) {
    if (category.id === id) return category;
    if (category.children) {
      const found = findCategory(id, category.children);
      if (found) return found;
    }
  }
  return null;
};

// Find a category by slug recursively
export const findCategoryBySlug = (slug, categories = categoriesData) => {
  for (const category of categories) {
    if (category.slug === slug) return category;
    if (category.children) {
      const found = findCategoryBySlug(slug, category.children);
      if (found) return found;
    }
  }
  return null;
};

// Get category href by ID (builds full path)
export const getCategoryHref = (
  id,
  categories = categoriesData,
  parentPath = "",
) => {
  for (const category of categories) {
    const currentPath = parentPath
      ? `${parentPath}/${category.slug}`
      : `/${category.slug}`;
    if (category.id === id) {
      return currentPath;
    }
    if (category.children) {
      const found = getCategoryHref(id, category.children, currentPath);
      if (found) return found;
    }
  }
  return null;
};

// Get category name by ID
export const getCategoryName = (id, categories = categoriesData) => {
  const category = findCategory(id, categories);
  return category?.name || "";
};

// Get subcategories for a given category ID
export const getSubcategories = (categoryId, categories = categoriesData) => {
  const category = findCategory(categoryId, categories);
  return category?.children || [];
};

// Get full path of a category (for breadcrumbs)
export const getCategoryPath = (id, categories = categoriesData, path = []) => {
  for (const category of categories) {
    const currentPath = [...path, category];
    if (category.id === id) {
      return currentPath;
    }
    if (category.children) {
      const found = getCategoryPath(id, category.children, currentPath);
      if (found) return found;
    }
  }
  return null;
};

// Get all leaf categories (categories with no children)
export const getLeafCategories = (categories = categoriesData) => {
  let leaves = [];
  for (const category of categories) {
    if (!category.children || category.children.length === 0) {
      leaves.push(category);
    } else {
      leaves = [...leaves, ...getLeafCategories(category.children)];
    }
  }
  return leaves;
};

// Check if a category has children
export const hasChildren = (categoryId, categories = categoriesData) => {
  const category = findCategory(categoryId, categories);
  return category?.children && category.children.length > 0;
};

// Get category by href
export const getCategoryByHref = (href, categories = categoriesData) => {
  const slug = href.split("/").pop();
  return findCategoryBySlug(slug, categories);
};
