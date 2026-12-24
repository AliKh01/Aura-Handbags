import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("aura-cart");
      const items = savedCart ? JSON.parse(savedCart) : [];
      // Never keep cost_price in the cart / localStorage
      return items.map(({ cost_price, ...item }) => item);
    } catch {
      return [];
    }
  });

  // Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem("aura-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Add product to cart
  // Add product to cart
  const addToCart = (product, color, quantity = 1) => {
    const selectedVariant = product.variants?.[color];

    const stock = Number(selectedVariant?.stock ?? product.stock) || 0;

    const variantImages =
      selectedVariant?.images || product.images;

    const selectedImages =
      variantImages?.length > 0
        ? variantImages
        : [product.image];

    // Check if the same product and color already exist
    const existingItem = cartItems.find(
      (item) =>
        item.id === product.id &&
        item.selectedColor === color
    );

    // Calculate the new quantity
    const currentQuantity = existingItem?.quantity || 0;
    const newQuantity = currentQuantity + quantity;

    // Prevent exceeding available stock
    if (newQuantity > stock) {
      return false;
    }

    // Make sure the selected variant exists
    if (!selectedVariant?.id) {
      console.error("Selected product variant was not found.");
      return false;
    }

    setCartItems((prevItems) => {
      if (existingItem) {
        return prevItems.map((item) =>
          item.id === product.id &&
            item.selectedColor === color
            ? { ...item, quantity: newQuantity }
            : item
        );
      }

      const { cost_price, ...safeProduct } = product;

      return [
        ...prevItems,
        {
          ...safeProduct,
          variant_id: selectedVariant.id ?? product.variant_id,
          image: selectedImages[0],
          images: selectedImages,
          selectedColor: color,
          quantity,
        },
      ];
    });

    return true;
  };
  // Remove product from cart
  const removeFromCart = (productId, color) => {
    setCartItems((prevItems) =>
      prevItems.filter(
        (item) =>
          !(item.id === productId && item.selectedColor === color)
      )
    );
  };

  // Update product quantity
  const updateQuantity = (productId, color, quantity) => {
    const requestedQuantity = Math.floor(Number(quantity));
    if (!Number.isFinite(requestedQuantity) || requestedQuantity < 1) return;

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== productId || item.selectedColor !== color) {
          return item;
        }

        const availableStock = Number(item.stock);
        const safeQuantity =
          Number.isFinite(availableStock) && availableStock > 0
            ? Math.min(requestedQuantity, availableStock)
            : requestedQuantity;

        return { ...item, quantity: safeQuantity };
      })
    );
  };

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Total number of products
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Cart subtotal
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    subtotal,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}