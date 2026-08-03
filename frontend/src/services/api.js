export const getToken = () => localStorage.getItem('jwt_token');
export const getUser = () => localStorage.getItem('jwt_user');

export const setAuth = (token, username) => {
  localStorage.setItem('jwt_token', token);
  localStorage.setItem('jwt_user', username);
};

export const clearAuth = () => {
  localStorage.removeItem('jwt_token');
  localStorage.removeItem('jwt_user');
};

export async function fetchWithAuth(url, options = {}) {
  const token = getToken();
  const headers = options.headers || {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  options.headers = headers;
  return fetch(url, options);
}

// API Endpoints
export async function loginUser(username, password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error('Invalid username or password');
  return res.json();
}

export async function registerUser(username, email, password) {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });
  if (!res.ok) {
    const errorMsg = await res.text();
    throw new Error(errorMsg || 'Registration failed');
  }
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch('/category');
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json();
}

export async function fetchProducts() {
  const res = await fetch('/products');
  if (!res.ok) throw new Error('Failed to fetch products');
  return res.json();
}

export async function fetchCart() {
  const res = await fetchWithAuth('/cart');
  if (!res.ok) throw new Error('Failed to fetch cart');
  return res.json();
}

export async function addToCart(productId, quantity = 1) {
  const res = await fetchWithAuth('/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
  });
  if (!res.ok) throw new Error('Failed to add item to cart');
}

export async function removeFromCart(productId) {
  const res = await fetchWithAuth('/cart', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });
  if (!res.ok) throw new Error('Failed to remove item from cart');
}

export async function placeOrder() {
  const res = await fetchWithAuth('/order', { method: 'POST' });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || 'Failed to place order');
  }
  return res.json();
}

export async function fetchOrders() {
  const res = await fetchWithAuth('/order');
  if (!res.ok) throw new Error('Failed to fetch orders');
  return res.json();
}
