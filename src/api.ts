import type { Category, Product, PublicMenuPayload, StoreSettings } from './types';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    credentials: 'include',
    ...options,
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const message = (data && (data.message || data.error)) || `Erreur (${res.status})`;
    const err = new Error(message) as Error & { status?: number; data?: any };
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export const api = {
  getPublicMenu: () => request<PublicMenuPayload>('/api/public/menu'),

  login: (email: string, password: string) =>
    request<{ ok: boolean; user: { id: string; email: string } }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<{ ok: boolean }>('/api/admin/logout', { method: 'POST' }),
  me: () => request<{ user: { id: string; email: string } | null }>('/api/admin/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  getStats: () => request<{ stats: { totalProducts: number; totalCategories: number; availableProducts: number; unavailableProducts: number }; settings: StoreSettings }>('/api/admin/stats'),
  getSettings: () => request<{ settings: StoreSettings }>('/api/admin/settings'),
  updateSettings: (patch: Partial<StoreSettings>) =>
    request<{ ok: boolean; settings: StoreSettings }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(patch),
    }),

  listCategories: () => request<{ categories: Category[] }>('/api/admin/categories'),
  createCategory: (data: Partial<Category>) => request<{ category: Category }>('/api/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: string, data: Partial<Category>) => request<{ category: Category }>(`/api/admin/categories/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id: string) => request<{ ok: boolean }>(`/api/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  reorderCategories: (ids: string[]) => request<{ ok: boolean; categories: Category[] }>('/api/admin/categories/reorder', { method: 'PUT', body: JSON.stringify({ ids }) }),

  listProducts: () => request<{ products: Product[] }>('/api/admin/products'),
  createProduct: (data: any) => request<{ product: Product }>('/api/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: string, data: any) => request<{ product: Product }>(`/api/admin/products/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id: string) => request<{ ok: boolean }>(`/api/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  reorderProducts: (categoryId: string, ids: string[]) => request<{ ok: boolean }>('/api/admin/products/reorder', { method: 'PUT', body: JSON.stringify({ categoryId, ids }) }),

  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append('image', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: form, credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Échec de l’upload.');
    return data as { ok: boolean; url: string; filename: string };
  },
};
