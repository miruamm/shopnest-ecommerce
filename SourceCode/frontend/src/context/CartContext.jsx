import { createContext, useContext, useEffect, useMemo, useState } from 'react';

// The cart lives in the browser (localStorage), so it survives a page refresh.
const CartContext = createContext(null);
const STORAGE_KEY = 'shopnest-cart';

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    /** Adds a product. Never more than the stock. Returns false if nothing could be added. */
    const add = (product, quantity = 1) => {
      const existing = items.find((i) => i.productId === product.id);
      const current = existing?.quantity || 0;
      const next = Math.min(current + quantity, product.stock);
      if (next <= current) return false;
      setItems((prev) =>
        existing
          ? prev.map((i) => (i.productId === product.id ? { ...i, quantity: next, stock: product.stock } : i))
          : [...prev, { productId: product.id, name: product.name, price: product.price,
                        category: product.category, imageUrl: product.imageUrl, stock: product.stock, quantity: next }],
      );
      return true;
    };
    const setQuantity = (productId, quantity) =>
      setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) } : i)));
    const remove = (productId) => setItems((prev) => prev.filter((i) => i.productId !== productId));
    const clear = () => setItems([]);
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const total = items.reduce((sum, i) => sum + i.quantity * Number(i.price), 0);
    return { items, add, setQuantity, remove, clear, count, total };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
