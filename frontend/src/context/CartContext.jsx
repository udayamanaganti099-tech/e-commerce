import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { fetchCart, addToCart as apiAddToCart, removeFromCart as apiRemoveFromCart, placeOrder as apiPlaceOrder } from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadCart = async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }
    try {
      setLoading(true);
      const items = await fetchCart();
      setCartItems(items);
    } catch (err) {
      console.error('Failed to load cart:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [isAuthenticated]);

  const addItem = async (productId, quantity = 1) => {
    await apiAddToCart(productId, quantity);
    await loadCart();
  };

  const removeItem = async (productId) => {
    await apiRemoveFromCart(productId);
    await loadCart();
  };

  const checkout = async () => {
    const order = await apiPlaceOrder();
    await loadCart();
    return order;
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.quantity * item.product.price, 0);

  return (
    <CartContext.Provider value={{ cartItems, totalCount, totalAmount, loading, loadCart, addItem, removeItem, checkout }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
