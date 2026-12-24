import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'cart';

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter(i => i?.product?._id && i.qty > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart); // [{ product, qty }]

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(items)), [items]);

  /* Quantity stays between 1 and what is in stock. */
  const setQty = (id, qty) =>
    setItems(list => list.map(i =>
      i.product._id === id ? { ...i, qty: Math.min(Math.max(qty, 1), i.product.stock) } : i));

  const add = product =>
    setItems(list => {
      const existing = list.find(i => i.product._id === product._id);
      if (!existing) return [...list, { product, qty: 1 }];
      const qty = Math.min(existing.qty + 1, product.stock);
      return list.map(i => (i === existing ? { product, qty } : i));
    });

  const remove = id => setItems(list => list.filter(i => i.product._id !== id));
  const clear  = () => setItems([]);

  const { count, total } = useMemo(() => ({
    count: items.reduce((sum, i) => sum + i.qty, 0),
    total: items.reduce((cents, i) => cents + Math.round(i.product.price * 100) * i.qty, 0) / 100,
  }), [items]);

  return (
    <CartContext.Provider value={{ items, count, total, add, setQty, remove, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
