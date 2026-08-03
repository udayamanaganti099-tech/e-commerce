import React, { useState, useEffect } from 'react';
import { fetchOrders } from '../services/api';

export const OrderHistoryModal = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      fetchOrders()
        .then((data) => setOrders(data))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2>My Order History</h2>
        <div className="orders-list">
          {loading ? (
            <p className="text-muted text-center py-4">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-muted text-center py-4">You have not placed any orders yet.</p>
          ) : (
            orders.map((order) => (
              <div className="order-card" key={order.id}>
                <div className="order-header">
                  <span>Order #{order.id}</span>
                  <span>Total: ${order.totalAmount.toFixed(2)}</span>
                </div>
                <div className="order-items">
                  {order.orderItems.map((item) => (
                    <div className="order-item-row" key={item.id}>
                      <span>
                        {item.product.name} (x{item.quantity})
                      </span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
