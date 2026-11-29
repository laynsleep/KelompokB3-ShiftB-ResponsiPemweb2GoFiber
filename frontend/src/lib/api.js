import { clearSession, getToken } from './auth';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Map Go struct field names from 422 validation errors to snake_case form keys.
 */
const GO_FIELD_MAP = {
  Name: 'name',
  Email: 'email',
  Password: 'password',
  Code: 'code',
  Type: 'type',
  Force: 'force',
  Actuation: 'actuation',
  Travel: 'travel',
  Sound: 'sound',
  Price: 'price',
  Stock: 'stock',
  Description: 'description',
  ImageURL: 'image_url',
  CategoryID: 'category_id',
  ProductID: 'product_id',
  BuyerName: 'buyer_name',
  Quantity: 'quantity',
  TotalPrice: 'total_price',
  Status: 'status',
  UserID: 'user_id',
};

export function mapFieldErrors(errors = []) {
  const mapped = {};
  if (!Array.isArray(errors)) return mapped;
  for (const err of errors) {
    const key = GO_FIELD_MAP[err.field] || (err.field ? err.field.toLowerCase() : 'form');
    mapped[key] = err.message || 'Input tidak valid';
  }
  return mapped;
}

// Ganti nama field Go (mis. "Force wajib diisi") dengan label form (mis. "Daya tekan wajib diisi").
export function friendlyFieldErrors(err, labels = {}) {
  const errors = err?.fieldErrors || {};
  return Object.fromEntries(
    Object.entries(errors).map(([key, message]) => [
      key,
      labels[key] ? String(message).replace(/^\w+/, labels[key]) : message,
    ]),
  );
}

// Alert umum hanya muncul kalau error tidak melekat pada field yang ditampilkan form.
export function generalErrorMessage(err, labels = {}, fallback = '') {
  const keys = Object.keys(err?.fieldErrors || {});
  const hasHiddenField = keys.some((key) => !Object.prototype.hasOwnProperty.call(labels, key));
  return hasHiddenField || keys.length === 0 ? err?.message || fallback : '';
}

// ── Helper kontrak modul order (satu tempat bersama api.orders) ───────────

export const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function getOrderTotal(order) {
  return Number(order?.total_price ?? order?.total ?? 0);
}

export function getOrderItemLabel(order) {
  const product = order?.product;
  const name = product?.name || `Produk #${order?.product_id ?? '-'}`;
  const code = product?.code ? ` (${product.code})` : '';
  return `${order?.quantity ?? 0}× ${name}${code}`;
}

export function formatOrderDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = { success: false, message: 'Respons server tidak valid' };
  }

  if (!res.ok || payload?.success === false) {
    if (res.status === 401 && path !== '/api/auth/login') {
      clearSession();
    }
    const err = new Error(payload?.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.errors = payload?.errors || [];
    err.fieldErrors = mapFieldErrors(payload?.errors);
    throw err;
  }

  return payload;
}

export const api = {
  status: () => request('/api/status'),

  auth: {
    login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    me: () => request('/api/auth/me'),
    logout: () => request('/api/auth/logout', { method: 'POST' }),
  },

  categories: {
    list: () => request('/api/categories'),
    create: (body) => request('/api/categories', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/api/categories/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),
  },

  products: {
    list: (params = {}) => {
      const qs = new URLSearchParams();
      if (params.category) qs.set('category', params.category);
      if (params.search) qs.set('search', params.search);
      if (params.page) qs.set('page', params.page);
      if (params.per_page) qs.set('per_page', params.per_page);
      const query = qs.toString();
      return request(`/api/products${query ? `?${query}` : ''}`);
    },
    create: (body) => request('/api/products', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/api/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
  },

  // Semua akses modul order memakai endpoint backend /api/orders.
  orders: {
    list: () => request('/api/orders'),
    get: (id) => request(`/api/orders/${id}`),
    getById: (id) => request(`/api/orders/${id}`),
    create: (body) => request('/api/orders', { method: 'POST', body: JSON.stringify(body) }),
    updateStatus: (id, status) =>
      request(`/api/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    remove: (id) => request(`/api/orders/${id}`, { method: 'DELETE' }),
  },
};
