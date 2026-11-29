import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'muebleria_jota_cart';

const loadInitialCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error('Error guardando carrito en localStorage:', err);
    }
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    if (!product || !product._id) return;
    const qtyToAdd = Math.max(1, Number(quantity) || 1);

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item._id === product._id);

      if (existingIndex > -1) {
        const updated = [...prevItems];
        const maxStock = typeof product.stock === 'number' ? product.stock : Infinity;
        const nextQty = Math.min(updated[existingIndex].cantidad + qtyToAdd, maxStock);
        updated[existingIndex] = {
          ...updated[existingIndex],
          cantidad: nextQty,
        };
        return updated;
      }

      const maxStock = typeof product.stock === 'number' ? product.stock : Infinity;
      const initialQty = Math.min(qtyToAdd, maxStock);
      if (initialQty < 1) return prevItems;

      return [
        ...prevItems,
        {
          _id: product._id,
          nombre: product.nombre,
          precio: Number(product.precio) || 0,
          imagen: product.imagen || '',
          stock: product.stock,
          cantidad: initialQty,
        },
      ];
    });
  };

  const removeFromCart = (productId) => {
    setItems((prevItems) => prevItems.filter((item) => item._id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item._id !== productId) return item;
        const maxStock = typeof item.stock === 'number' ? item.stock : Infinity;
        return {
          ...item,
          cantidad: Math.min(Math.floor(qty), maxStock),
        };
      })
    );
  };

  const clearCart = () => {
    setItems([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (err) {
      console.error('Error limpiando carrito de localStorage:', err);
    }
  };

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.cantidad, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((acc, item) => acc + item.precio * item.cantidad, 0),
    [items]
  );

  const value = {
    items,
    totalItems,
    totalPrice,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe utilizarse dentro de un CartProvider');
  }
  return context;
};

export default CartContext;
