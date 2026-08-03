import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { OrderHistoryModal } from './components/OrderHistoryModal';
import { NotificationToast } from './components/NotificationToast';
import { fetchCategories, fetchProducts } from './services/api';

export function App() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3200);
  };

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
    fetchProducts().then(setProducts).catch(console.error);
  }, []);

  const filteredProducts = selectedCategory
    ? products.filter(p => p.category && p.category.id === Number(selectedCategory))
    : products;

  return (
    <div>
      <Navbar
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
      />

      <Hero />

      <main className="container">
        <section id="categories" className="section">
          <h2 className="section-title">Shop by Category</h2>
          <div className="category-grid">
            {categories.map((c) => (
              <div className="card category-card" key={c.id}>
                <h3>{c.name}</h3>
                <p className="text-muted">{c.description || ''}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="products" className="section">
          <div className="section-header">
            <h2 className="section-title">Featured Products</h2>
            <select
              className="filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onNotify={showNotification}
                onOpenAuth={() => setIsAuthOpen(true)}
              />
            ))}
          </div>
        </section>
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onNotify={showNotification}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onNotify={showNotification}
      />

      <OrderHistoryModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
      />

      <NotificationToast notification={notification} />
    </div>
  );
}

export default App;
