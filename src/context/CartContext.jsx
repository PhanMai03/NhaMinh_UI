import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartApi } from '../api/cartApi';
import { useAuth } from './AuthContext';

const EMPTY_CART = { items: [], totalQuantity: 0, totalAmount: 0 };
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      setError('');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await cartApi.get();
      setCart(data);
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải giỏ hàng.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (payload) => {
    const updated = await cartApi.add(payload);
    setCart(updated);
    return updated;
  };

  const updateQuantity = async (id, quantity) => {
    await cartApi.updateQuantity(id, quantity);
    await refreshCart();
  };

  const removeItem = async (id) => {
    await cartApi.remove(id);
    await refreshCart();
  };

  const clearCart = async () => {
    await cartApi.clear();
    setCart(EMPTY_CART);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
