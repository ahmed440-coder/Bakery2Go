/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'bakery2go_cart';

const readCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    const productId = String(product._id || product.productId);
    if (!productId || product.isAvailable === false) return;

    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);

      if (existing) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
            : item
        );
      }

      return [
        ...current,
        {
          productId,
          name: product.name,
          price: Number(product.price) || 0,
          image: product.image || '',
          category: product.category || 'pain',
          quantity: Math.min(99, Math.max(1, quantity)),
        },
      ];
    });
  }, []);

  const setQuantity = useCallback((productId, quantity) => {
    const next = Math.min(99, Math.max(0, Number(quantity) || 0));
    setItems((current) =>
      next === 0
        ? current.filter((item) => item.productId !== String(productId))
        : current.map((item) =>
            item.productId === String(productId)
              ? { ...item, quantity: next }
              : item
          )
    );
  }, []);

  const increment = useCallback((productId) => {
    setItems((current) =>
      current.map((item) =>
        item.productId === String(productId)
          ? { ...item, quantity: Math.min(99, item.quantity + 1) }
          : item
      )
    );
  }, []);

  const decrement = useCallback((productId) => {
    setItems((current) =>
      current
        .map((item) =>
          item.productId === String(productId)
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((current) =>
      current.filter((item) => item.productId !== String(productId))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        addItem,
        setQuantity,
        increment,
        decrement,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
