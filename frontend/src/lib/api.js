import { clearSession, getToken, getUser } from './auth';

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
  Items: 'items',
  ProductID: 'product_id',
  Quantity: 'quantity',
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

// Local demo store for /api/orders (pending Agen 44 final backend contract)
let demoOrders = [
  {
    id: 1,
    user_id: 3,
    customer_name: 'Raka Pratama',
    status: 'pending',
    total: 170000,
    items: [
      {
        id: 1,
        product_id: 1,
        quantity: 2,
        price: 85000,
        product: { id: 1, name: 'Crimson Linear', code: 'SW-L45', type: 'Linear' },
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    user_id: 5,
    customer_name: 'Nadia Putri',
    status: 'paid',
    total: 72000,
    items: [
      {
        id: 2,
        product_id: 2,
        quantity: 1,
        price: 72000,
        product: { id: 2, name: 'Senja Amber Tactile', code: 'SW-T67', type: 'Tactile' },
      },
    ],
    created_at: new Date().toISOString(),
  },
];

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
      if (params.type) qs.set('type', params.type);
      if (params.search) qs.set('search', params.search);
      const query = qs.toString();
      return request(`/api/products${query ? `?${query}` : ''}`);
    },
    create: (body) => request('/api/products', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/api/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
  },

  // Placeholder Agen 44 — semua akses Order terpusat di sini
  orders: {
    isDemo: true,
    list: async () => {
      const user = getUser();
      const items = user?.role === 'admin'
        ? demoOrders
        : demoOrders.filter((o) => o.user_id === (user?.id || 3));
      return { success: true, message: 'Mode Demo (Agen 44)', data: items };
    },
    create: async ({ items }, productCatalog = []) => {
      const user = getUser();
      const lineItems = (items || []).map((it, idx) => {
        const prod = productCatalog.find((p) => Number(p.id) === Number(it.product_id)) || {
          id: it.product_id,
          name: `Switch #${it.product_id}`,
          code: 'SW-DEMO',
          type: 'Linear',
          price: 85000,
        };
        const qty = Math.max(1, Number(it.quantity) || 1);
        return {
          id: Date.now() + idx,
          product_id: prod.id,
          quantity: qty,
          price: prod.price,
          product: { id: prod.id, name: prod.name, code: prod.code, type: prod.type },
        };
      });
      const total = lineItems.reduce((sum, li) => sum + li.price * li.quantity, 0);
      const next = {
        id: demoOrders.length ? Math.max(...demoOrders.map((o) => o.id)) + 1 : 1,
        user_id: user?.id || 3,
        customer_name: user?.name || 'Raka Pratama',
        status: 'pending',
        total,
        items: lineItems,
        created_at: new Date().toISOString(),
      };
      demoOrders = [next, ...demoOrders];
      return { success: true, message: 'Order demo dibuat', data: next };
    },
    updateStatus: async (id, status) => {
      demoOrders = demoOrders.map((o) => (o.id === id ? { ...o, status } : o));
      return { success: true, message: 'Status demo diperbarui', data: demoOrders.find((o) => o.id === id) };
    },
    remove: async (id) => {
      demoOrders = demoOrders.filter((o) => o.id !== id);
      return { success: true, message: 'Order demo dihapus', data: null };
    },
  },
};
