// app/store/cartAtom.js
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

// Maximum quantity per variant
const MAX_QUANTITY_PER_VARIANT = 5;

// Create atom with localStorage persistence
export const cartAtom = atomWithStorage("shopping-cart", []);

export const addToCartAtom = atom(
  null,
  (get, set, { product, selectedColor, selectedSize, quantity }) => {
    const currentCart = get(cartAtom);

    // Use the actual color name or size name for the cart key
    const colorKey = product.selectedColor || "no-color";
    const sizeKey = product.selectedSize || "no-size";
    const cartKey = `${product.id}-${colorKey}-${sizeKey}`;

    const existingItem = currentCart.find((item) => item.cartKey === cartKey);

    if (existingItem) {
      // Check if adding more would exceed max limit per variant
      const newQuantity = existingItem.quantity + quantity;
      const finalQuantity = Math.min(newQuantity, MAX_QUANTITY_PER_VARIANT);

      if (newQuantity > MAX_QUANTITY_PER_VARIANT) {
        // Limit to max quantity per variant
        set(
          cartAtom,
          currentCart.map((item) =>
            item.cartKey === cartKey
              ? { ...item, quantity: MAX_QUANTITY_PER_VARIANT }
              : item,
          ),
        );
        return;
      }

      set(
        cartAtom,
        currentCart.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: finalQuantity }
            : item,
        ),
      );
    } else {
      // Check if adding would exceed the variant limit
      const variantInStock = product.in_stock !== false;

      if (!variantInStock) {
        // Variant is out of stock
        return;
      }

      // Check if quantity exceeds max per variant
      const finalQuantity = Math.min(quantity, MAX_QUANTITY_PER_VARIANT);

      // Store the product with all necessary fields
      set(cartAtom, [
        ...currentCart,
        {
          ...product,
          cartKey,
          selectedColor: product.selectedColor || "",
          selectedColorHex: product.selectedColorHex || "",
          selectedSize: product.selectedSize || "",
          quantity: finalQuantity,
          // Store variant IDs for reference only (not displayed)
          colorId: selectedColor || null,
          sizeId: selectedSize || null,
        },
      ]);
    }
  },
);

export const removeFromCartAtom = atom(null, (get, set, cartKey) => {
  const currentCart = get(cartAtom);
  set(
    cartAtom,
    currentCart.filter((item) => item.cartKey !== cartKey),
  );
});

export const updateQuantityAtom = atom(
  null,
  (get, set, { cartKey, quantity }) => {
    const currentCart = get(cartAtom);
    if (quantity <= 0) {
      set(
        cartAtom,
        currentCart.filter((item) => item.cartKey !== cartKey),
      );
    } else {
      // Find the item being updated
      const itemToUpdate = currentCart.find((item) => item.cartKey === cartKey);
      if (!itemToUpdate) return;

      // Check stock availability for this variant
      const variantInStock = itemToUpdate.in_stock !== false;

      if (!variantInStock) {
        // Variant is out of stock, remove it
        set(
          cartAtom,
          currentCart.filter((item) => item.cartKey !== cartKey),
        );
        return;
      }

      // Limit quantity to MAX_QUANTITY_PER_VARIANT
      const finalQuantity = Math.min(quantity, MAX_QUANTITY_PER_VARIANT);

      set(
        cartAtom,
        currentCart.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: finalQuantity }
            : item,
        ),
      );
    }
  },
);

export const cartTotalAtom = atom((get) => {
  const cart = get(cartAtom);
  return cart.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
});

export const cartCountAtom = atom((get) => {
  const cart = get(cartAtom);
  return cart.reduce((count, item) => count + item.quantity, 0);
});

// Clear cart atom (useful for logout or testing)
export const clearCartAtom = atom(null, (get, set) => {
  set(cartAtom, []);
});
