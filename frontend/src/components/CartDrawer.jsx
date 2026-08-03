import React from 'react';
import { useCart } from '../context/CartContext';

export const CartDrawer = ({ isOpen, onClose, onNotify }) => {
  const { cartItems, totalAmount, removeItem, checkout } = useCart();

  if (!isOpen) return null;

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      onNotify('Your cart is empty!', 'error');
      return;
    }
    try {
      await checkout();
      onNotify('🎉 Order placed successfully!', 'success');
      onClose();
    } catch (err) {
      onNotify(err.message || 'Error placing order', 'error');
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2>Your Shopping Cart</h2>
        <div className="cart-items">
          {cartItems.length === 0 ? (
            <p className="text-muted text-center py-4">Your cart is empty.</p>
          ) : (
            cartItems.map((item) => (
              <div className="cart-item" key={item.id}>
                <div className="cart-item-info">
                  <h4>{item.product.name}</h4>
                  <div className="text-muted">
                    ${item.product.price.toFixed(2)} x {item.quantity}
                  </div>
                </div>
                <div className="cart-item-controls">
                  <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                  <button className="remove-btn" onClick={() => removeItem(item.product.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="cart-footer">
          <div className="cart-total">Total: ${totalAmount.toFixed(2)}</div>
          <button className="btn-primary" onClick={handleCheckout}>
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
};
