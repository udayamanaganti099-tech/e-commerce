import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const ProductCard = ({ product, onNotify, onOpenAuth }) => {
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      onOpenAuth();
      onNotify('Please sign in to add items to your cart', 'error');
      return;
    }
    try {
      await addItem(product.id, 1);
      onNotify(`${product.name} added to cart!`, 'success');
    } catch (err) {
      onNotify('Failed to add item to cart', 'error');
    }
  };

  return (
    <div className="card">
      <h3 className="product-title">{product.name}</h3>
      <div className="product-category">In Stock: {product.quantity}</div>
      <p className="text-muted mb-4">{product.description || 'High quality curated product.'}</p>
      <div className="mt-auto">
        <div className="product-price">${product.price.toFixed(2)}</div>
        <button className="btn-primary" style={{ width: '100%' }} onClick={handleAddToCart}>
          Add to Cart
        </button>
      </div>
    </div>
  );
};
