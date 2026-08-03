let products = [];
let cartItems = [];

// DOM Elements
const productGrid = document.getElementById('productGrid');
const categoryGrid = document.getElementById('categoryGrid');
const categoryFilter = document.getElementById('categoryFilter');
const cartCount = document.getElementById('cartCount');

// Modals
const cartModal = document.getElementById('cartModal');
const cartBtn = document.getElementById('cartBtn');
const closeCart = document.getElementById('closeCart');
const cartItemsContainer = document.getElementById('cartItems');
const totalAmountSpan = document.getElementById('totalAmount');
const checkoutBtn = document.getElementById('checkoutBtn');

const authModal = document.getElementById('authModal');
const loginOpenBtn = document.getElementById('loginOpenBtn');
const closeAuth = document.getElementById('closeAuth');
const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const authWidget = document.getElementById('authWidget');

const ordersModal = document.getElementById('ordersModal');
const myOrdersBtn = document.getElementById('myOrdersBtn');
const closeOrders = document.getElementById('closeOrders');
const ordersList = document.getElementById('ordersList');

const notification = document.getElementById('notification');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    fetchCategories();
    fetchProducts();
    if (getToken()) {
        fetchCart();
    }

    // Modal Triggers
    cartBtn.addEventListener('click', () => {
        if (!getToken()) {
            openAuthModal();
            showNotification('Please sign in to view your cart', 'error');
            return;
        }
        cartModal.classList.add('show');
    });

    closeCart.addEventListener('click', () => cartModal.classList.remove('show'));

    loginOpenBtn.addEventListener('click', openAuthModal);
    closeAuth.addEventListener('click', () => authModal.classList.remove('show'));

    myOrdersBtn.addEventListener('click', () => {
        fetchOrders();
        ordersModal.classList.add('show');
    });
    closeOrders.addEventListener('click', () => ordersModal.classList.remove('show'));

    // Auth Tabs
    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    });

    tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    });

    // Form Submissions
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    checkoutBtn.addEventListener('click', handleCheckout);
    categoryFilter.addEventListener('change', (e) => filterProducts(e.target.value));
});

// JWT Helpers
function getToken() {
    return localStorage.getItem('jwt_token');
}

function getUser() {
    return localStorage.getItem('jwt_user');
}

function setAuth(token, username) {
    localStorage.setItem('jwt_token', token);
    localStorage.setItem('jwt_user', username);
    updateAuthUI();
    fetchCart();
}

function clearAuth() {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('jwt_user');
    cartItems = [];
    updateCartUI();
    updateAuthUI();
    showNotification('Signed out successfully');
}

function updateAuthUI() {
    const user = getUser();
    if (user) {
        myOrdersBtn.classList.remove('hidden');
        authWidget.innerHTML = `
            <div class="user-profile">
                <span class="user-badge">👤 ${user}</span>
                <button class="btn-logout" onclick="clearAuth()">Sign Out</button>
            </div>
        `;
    } else {
        myOrdersBtn.classList.add('hidden');
        authWidget.innerHTML = `
            <button id="loginOpenBtn" class="btn-secondary" onclick="openAuthModal()">Login / Register</button>
        `;
    }
}

function openAuthModal() {
    authModal.classList.add('show');
}

async function fetchWithAuth(url, options = {}) {
    const token = getToken();
    const headers = options.headers || {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    options.headers = headers;
    return await fetch(url, options);
}

// Notifications
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.style.background = type === 'error' ? '#DC2626' : '#111827';
    notification.classList.add('show');
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3200);
}

// Auth Handlers
async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (res.ok) {
            const data = await res.json();
            setAuth(data.token, data.username);
            authModal.classList.remove('show');
            showNotification(`Welcome back, ${data.username}!`);
        } else {
            showNotification('Invalid username or password', 'error');
        }
    } catch (err) {
        console.error(err);
        showNotification('Login error occurred', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    try {
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        if (res.ok) {
            const data = await res.json();
            setAuth(data.token, data.username);
            authModal.classList.remove('show');
            showNotification('Account created successfully!');
        } else {
            const errText = await res.text();
            showNotification(errText || 'Registration failed', 'error');
        }
    } catch (err) {
        console.error(err);
        showNotification('Registration error occurred', 'error');
    }
}

// Fetch Public Data
async function fetchCategories() {
    try {
        const res = await fetch('/category');
        const categories = await res.json();
        
        categoryGrid.innerHTML = categories.map(c => `
            <div class="card category-card">
                <h3>${c.name}</h3>
                <p class="text-muted">${c.description || ''}</p>
            </div>
        `).join('');

        categoryFilter.innerHTML = '<option value="">All Categories</option>' + 
            categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    } catch (err) {
        console.error('Error fetching categories:', err);
    }
}

async function fetchProducts() {
    try {
        const res = await fetch('/products');
        products = await res.json();
        renderProducts(products);
    } catch (err) {
        console.error('Error fetching products:', err);
    }
}

function renderProducts(productsToRender) {
    productGrid.innerHTML = productsToRender.map(p => `
        <div class="card">
            <h3 class="product-title">${p.name}</h3>
            <div class="product-category">In Stock: ${p.quantity}</div>
            <p class="text-muted mb-4">${p.description || 'High quality curated product.'}</p>
            <div class="mt-auto">
                <div class="product-price">$${p.price.toFixed(2)}</div>
                <button class="btn-primary" style="width: 100%" onclick="addToCart(${p.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

function filterProducts(categoryId) {
    if (!categoryId) {
        renderProducts(products);
    } else {
        renderProducts(products);
    }
}

// Cart Operations (Protected)
async function fetchCart() {
    if (!getToken()) return;
    try {
        const res = await fetchWithAuth('/cart');
        if (res.ok) {
            cartItems = await res.json();
            updateCartUI();
        }
    } catch (err) {
        console.error('Error fetching cart:', err);
    }
}

async function addToCart(productId) {
    if (!getToken()) {
        openAuthModal();
        showNotification('Please sign in to add items to your cart', 'error');
        return;
    }

    try {
        const res = await fetchWithAuth('/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId, quantity: 1 })
        });
        
        if (res.ok) {
            showNotification('Item added to cart!');
            fetchCart();
        } else {
            showNotification('Failed to add item', 'error');
        }
    } catch (err) {
        console.error(err);
        showNotification('Error adding to cart', 'error');
    }
}

async function removeFromCart(productId) {
    try {
        const res = await fetchWithAuth('/cart', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId })
        });
        
        if (res.ok) {
            fetchCart();
        }
    } catch (err) {
        console.error(err);
    }
}

function updateCartUI() {
    const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cartItems.reduce((sum, item) => sum + (item.quantity * item.product.price), 0);
    
    cartCount.textContent = totalCount;
    totalAmountSpan.textContent = totalAmount.toFixed(2);
    
    if (cartItems.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-muted text-center py-4">Your cart is empty.</p>';
        return;
    }
    
    cartItemsContainer.innerHTML = cartItems.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.product.name}</h4>
                <div class="text-muted">$${item.product.price.toFixed(2)} x ${item.quantity}</div>
            </div>
            <div class="cart-item-controls">
                <span>$${(item.product.price * item.quantity).toFixed(2)}</span>
                <button class="remove-btn" onclick="removeFromCart(${item.product.id})">Remove</button>
            </div>
        </div>
    `).join('');
}

// Checkout (Protected)
async function handleCheckout() {
    if (cartItems.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    try {
        const res = await fetchWithAuth('/order', { method: 'POST' });
        
        if (res.ok) {
            showNotification('🎉 Order placed successfully!');
            cartModal.classList.remove('show');
            fetchCart();
        } else {
            showNotification('Failed to place order', 'error');
        }
    } catch (err) {
        console.error(err);
        showNotification('Error placing order', 'error');
    }
}

// Fetch Orders (Protected)
async function fetchOrders() {
    if (!getToken()) return;
    try {
        const res = await fetchWithAuth('/order');
        if (res.ok) {
            const orders = await res.json();
            renderOrders(orders);
        }
    } catch (err) {
        console.error('Error fetching orders:', err);
    }
}

function renderOrders(orders) {
    if (orders.length === 0) {
        ordersList.innerHTML = '<p class="text-muted text-center py-4">You have not placed any orders yet.</p>';
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <span>Order #${order.id}</span>
                <span>Total: $${order.totalAmount.toFixed(2)}</span>
            </div>
            <div class="order-items">
                ${order.orderItems.map(item => `
                    <div class="order-item-row">
                        <span>${item.product.name} (x${item.quantity})</span>
                        <span>$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}
