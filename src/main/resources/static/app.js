const { useState, useEffect, createContext, useContext } = React;

// ─── API BASE URL ──────────────────────────────────────────────────────────
// When deployed: set window.BACKEND_URL = 'https://your-app.onrender.com'
// in a <script> tag in index.html BEFORE this script loads.
// Locally: falls back to same origin (Spring Boot serves everything on :8080)
const API_BASE = (window.BACKEND_URL || '').replace(/\/$/, '');

// ─── AUTH & FETCH HELPERS ──────────────────────────────────────────────────
const getToken = () => localStorage.getItem('jwt_token');
const getUser  = () => localStorage.getItem('jwt_user');

const setAuthToken = (token, username) => {
    localStorage.setItem('jwt_token', token);
    localStorage.setItem('jwt_user', username);
};

const clearAuthToken = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('jwt_user');
};

async function fetchWithAuth(path, options = {}) {
    const token = getToken();
    const headers = { ...(options.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    options.headers = headers;
    return fetch(`${API_BASE}${path}`, options);
}

// --- CONTEXTS ---
const AuthContext = createContext();
const CartContext = createContext();

function AuthProvider({ children }) {
    const [user, setUser] = useState(getUser());
    const [token, setToken] = useState(getToken());

    const login = async (username, password) => {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        if (!res.ok) throw new Error('Invalid username or password');
        const data = await res.json();
        setAuthToken(data.token, data.username);
        setToken(data.token);
        setUser(data.username);
        return data;
    };

    const register = async (username, email, password) => {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(errText || 'Registration failed');
        }
        const data = await res.json();
        setAuthToken(data.token, data.username);
        setToken(data.token);
        setUser(data.username);
        return data;
    };

    const logout = () => {
        clearAuthToken();
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

function CartProvider({ children }) {
    const { isAuthenticated } = useContext(AuthContext);
    const [cartItems, setCartItems] = useState([]);

    const loadCart = async () => {
        if (!isAuthenticated) {
            setCartItems([]);
            return;
        }
        try {
            const res = await fetchWithAuth('/cart');
            if (res.ok) {
                const items = await res.json();
                setCartItems(items);
            }
        } catch (err) {
            console.error('Failed to load cart:', err);
        }
    };

    useEffect(() => {
        loadCart();
    }, [isAuthenticated]);

    const addItem = async (productId, quantity = 1) => {
        const res = await fetchWithAuth('/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId, quantity })
        });
        if (!res.ok) throw new Error('Failed to add item');
        await loadCart();
    };

    const removeItem = async (productId) => {
        const res = await fetchWithAuth('/cart', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId })
        });
        if (!res.ok) throw new Error('Failed to remove item');
        await loadCart();
    };

    const checkout = async () => {
        const res = await fetchWithAuth('/order', { method: 'POST' });
        if (!res.ok) {
            const msg = await res.text();
            throw new Error(msg || 'Failed to place order');
        }
        const order = await res.json();
        await loadCart();
        return order;
    };

    const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cartItems.reduce((sum, item) => sum + item.quantity * item.product.price, 0);

    return (
        <CartContext.Provider value={{ cartItems, totalCount, totalAmount, loadCart, addItem, removeItem, checkout }}>
            {children}
        </CartContext.Provider>
    );
}

// --- COMPONENTS ---
function Navbar({ onOpenAuth, onOpenCart, onOpenOrders }) {
    const { user, isAuthenticated, logout } = useContext(AuthContext);
    const { totalCount } = useContext(CartContext);

    return (
        <nav className="navbar">
            <div className="logo">Nex<span>Store</span></div>
            <div className="nav-links">
                <a href="#products">Products</a>
                <a href="#categories">Categories</a>
                
                {isAuthenticated && (
                    <button className="nav-btn" onClick={onOpenOrders}>
                        My Orders
                    </button>
                )}

                <button className="cart-btn" onClick={onOpenCart}>
                    Cart <span className="badge">{totalCount}</span>
                </button>

                {isAuthenticated ? (
                    <div className="user-profile">
                        <span className="user-badge">👤 {user}</span>
                        <button className="btn-logout" onClick={logout}>Sign Out</button>
                    </div>
                ) : (
                    <button className="btn-secondary" onClick={onOpenAuth}>
                        Login / Register
                    </button>
                )}
            </div>
        </nav>
    );
}

// Hero
function Hero() {
    return (
        <header className="hero">
            <div className="hero-content">
                <h1>Elevate Your Lifestyle</h1>
                <p>Curated premium tech and fashion delivered to your doorstep. Powered by React 18 & Spring Boot JWT.</p>
                <a href="#products" className="btn-primary">Shop Now</a>
            </div>
        </header>
    );
}

function ProductCard({ product, onNotify, onOpenAuth }) {
    const { isAuthenticated } = useContext(AuthContext);
    const { addItem } = useContext(CartContext);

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
}

function CartDrawer({ isOpen, onClose, onNotify }) {
    const { cartItems, totalAmount, removeItem, checkout } = useContext(CartContext);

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
        <div className="modal show">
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
}

function AuthModal({ isOpen, onClose, onNotify }) {
    const [activeTab, setActiveTab] = useState('login');
    const [loginUser, setLoginUser] = useState('');
    const [loginPass, setLoginPass] = useState('');
    const [regUser, setRegUser] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPass, setRegPass] = useState('');

    const { login, register } = useContext(AuthContext);

    if (!isOpen) return null;

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await login(loginUser, loginPass);
            onNotify(`Welcome back, ${data.username}!`, 'success');
            onClose();
        } catch (err) {
            onNotify(err.message || 'Invalid username or password', 'error');
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await register(regUser, regEmail, regPass);
            onNotify(`Account created successfully! Welcome ${data.username}`, 'success');
            onClose();
        } catch (err) {
            onNotify(err.message || 'Registration failed', 'error');
        }
    };

    return (
        <div className="modal show">
            <div className="modal-content auth-modal-content">
                <button className="close-btn" onClick={onClose}>&times;</button>
                <div className="auth-tabs">
                    <button
                        className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
                        onClick={() => setActiveTab('login')}
                    >
                        Sign In
                    </button>
                    <button
                        className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
                        onClick={() => setActiveTab('register')}
                    >
                        Create Account
                    </button>
                </div>

                {activeTab === 'login' ? (
                    <form className="auth-form" onSubmit={handleLoginSubmit}>
                        <div className="form-group">
                            <label>Username</label>
                            <input
                                type="text"
                                placeholder="e.g. user1"
                                value={loginUser}
                                onChange={(e) => setLoginUser(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={loginPass}
                                onChange={(e) => setLoginPass(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                            Sign In
                        </button>
                        <div className="auth-hint">
                            Default test user: <strong>user1</strong> / <strong>password123</strong>
                        </div>
                    </form>
                ) : (
                    <form className="auth-form" onSubmit={handleRegisterSubmit}>
                        <div className="form-group">
                            <label>Username</label>
                            <input
                                type="text"
                                placeholder="Choose a username"
                                value={regUser}
                                onChange={(e) => setRegUser(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                placeholder="user@example.com"
                                value={regEmail}
                                onChange={(e) => setRegEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={regPass}
                                onChange={(e) => setRegPass(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                            Register Account
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

function OrderHistoryModal({ isOpen, onClose }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            fetchWithAuth('/order')
                .then((res) => res.json())
                .then((data) => setOrders(data))
                .catch((err) => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="modal show">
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
}

function NotificationToast({ notification }) {
    if (!notification) return null;

    const style = {
        background: notification.type === 'error' ? '#DC2626' : '#111827',
    };

    return (
        <div className="notification show" style={style}>
            {notification.message}
        </div>
    );
}

// --- MAIN APP ---
function getCategoryIcon(name = '') {
    const n = name.toLowerCase();
    if (n.includes('electronic')) return '🔌';
    if (n.includes('fashion') || n.includes('cloth')) return '👗';
    if (n.includes('home') || n.includes('living')) return '🏠';
    if (n.includes('sport') || n.includes('fitness')) return '💪';
    if (n.includes('book')) return '📚';
    if (n.includes('food') || n.includes('grocery')) return '🛒';
    if (n.includes('beauty') || n.includes('health')) return '✨';
    return '🏷️';
}

function App() {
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
        fetch(`${API_BASE}/category`).then(res => res.json()).then(setCategories).catch(console.error);
        fetch(`${API_BASE}/products`).then(res => res.json()).then(setProducts).catch(console.error);
    }, []);

    const filteredProducts = selectedCategory
        ? products.filter(p => p.category && p.category.id === Number(selectedCategory))
        : products;

    const handleCategoryClick = (categoryId) => {
        setSelectedCategory(categoryId ? String(categoryId) : '');
        // Smooth scroll to products section
        document.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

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
                        {/* "All" reset card */}
                        <div
                            className={`card category-card ${selectedCategory === '' ? 'category-active' : ''}`}
                            onClick={() => handleCategoryClick(null)}
                            style={{ cursor: 'pointer' }}
                        >
                            <h3>🛍️ All Products</h3>
                            <p className="text-muted">Browse everything in our store</p>
                        </div>
                        {categories.map((c) => (
                            <div
                                className={`card category-card ${selectedCategory === String(c.id) ? 'category-active' : ''}`}
                                key={c.id}
                                onClick={() => handleCategoryClick(c.id)}
                                style={{ cursor: 'pointer' }}
                            >
                                <h3>{getCategoryIcon(c.name)} {c.name}</h3>
                                <p className="text-muted">{c.description || ''}</p>
                                <span className="category-count">
                                    {products.filter(p => p.category && p.category.id === c.id).length} products
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                <section id="products" className="section">
                    <div className="section-header">
                        <h2 className="section-title">
                            {selectedCategory
                                ? categories.find(c => String(c.id) === selectedCategory)?.name
                                : 'All Products'}
                            <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: '0.75rem' }}>
                                ({filteredProducts.length} items)
                            </span>
                        </h2>
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                            {selectedCategory && (
                                <button
                                    className="btn-secondary"
                                    style={{ padding: '0.4rem 0.9rem', fontSize: '0.9rem' }}
                                    onClick={() => setSelectedCategory('')}
                                >
                                    ✕ Clear Filter
                                </button>
                            )}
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

// Render Root
ReactDOM.createRoot(document.getElementById('root')).render(
    <AuthProvider>
        <CartProvider>
            <App />
        </CartProvider>
    </AuthProvider>
);
