import { api } from './api';
import type {
  AdminProductListResponse,
  AdminStats,
  AdminUser,
  Category,
  LocalizedText,
  Product,
  ProductSpec,
  ProductTranslations,
  Settings,
  UploadedImage,
} from '../types';

export interface ProductPayload {
  slug?: string;
  categoryId: string;
  price: number;
  currency: 'UZS';
  unit: string;
  isActive: boolean;
  inStock: boolean;
  isFeatured: boolean;
  isNew: boolean;
  sortOrder: number;
  translations: ProductTranslations;
  specs: ProductSpec[];
  images: Array<{ url: string; publicId?: string; alt?: string; isPrimary?: boolean }>;
}

export interface CategoryPayload {
  slug?: string;
  image?: string | null;
  sortOrder: number;
  isActive: boolean;
  translations: ProductTranslations;
}

export type SettingsPayload = Settings;

export interface AdminProductQuery {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  status?: 'all' | 'active' | 'inactive' | 'out_of_stock';
}

export async function login(email: string, password: string): Promise<{ admin: AdminUser; token: string }> {
  const { data } = await api.post<{ admin: AdminUser; token: string }>('/auth/login', { email, password });
  return data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function me(): Promise<AdminUser> {
  const { data } = await api.get<{ admin: AdminUser }>('/auth/me');
  return data.admin;
}

export async function session(): Promise<AdminUser | null> {
  const { data } = await api.get<{ admin: AdminUser | null }>('/auth/session');
  return data.admin;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await api.put('/auth/password', { currentPassword, newPassword });
}

export async function updateProfile(name: string): Promise<AdminUser> {
  const { data } = await api.put<{ admin: AdminUser }>('/auth/profile', { name });
  return data.admin;
}

export async function getStats(): Promise<AdminStats> {
  const { data } = await api.get<AdminStats>('/admin/stats');
  return data;
}

export async function getAdminProducts(params: AdminProductQuery = {}): Promise<AdminProductListResponse> {
  const { data } = await api.get<AdminProductListResponse>('/admin/products', { params });
  return data;
}

export async function getAdminProduct(id: string): Promise<Product> {
  const { data } = await api.get<{ product: Product }>(`/admin/products/${id}`);
  return data.product;
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const { data } = await api.post<{ product: Product }>('/admin/products', payload);
  return data.product;
}

export async function updateProduct(id: string, payload: ProductPayload): Promise<Product> {
  const { data } = await api.put<{ product: Product }>(`/admin/products/${id}`, payload);
  return data.product;
}

export async function deleteProduct(id: string): Promise<void> {
  await api.delete(`/admin/products/${id}`);
}

export async function getAdminCategories(): Promise<Category[]> {
  const { data } = await api.get<{ items: Category[] }>('/admin/categories');
  return data.items;
}

export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const { data } = await api.post<{ category: Category }>('/admin/categories', payload);
  return data.category;
}

export async function updateCategory(id: string, payload: CategoryPayload): Promise<Category> {
  const { data } = await api.put<{ category: Category }>(`/admin/categories/${id}`, payload);
  return data.category;
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/admin/categories/${id}`);
}

export async function getAdminSettings(): Promise<Settings> {
  const { data } = await api.get<{ settings: Settings }>('/admin/settings');
  return data.settings;
}

export async function updateSettings(payload: SettingsPayload): Promise<Settings> {
  const { data } = await api.put<{ settings: Settings }>('/admin/settings', payload);
  return data.settings;
}

export async function uploadImages(files: File[]): Promise<UploadedImage[]> {
  const form = new FormData();
  files.forEach((file) => form.append('images', file));
  const { data } = await api.post<{ images: UploadedImage[] }>('/admin/uploads', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60_000,
  });
  return data.images;
}

export type CategoryFormValues = {
  slug?: string;
  image?: string | null;
  sortOrder: number;
  isActive: boolean;
  translations: ProductTranslations;
};

export type Localized = LocalizedText;
