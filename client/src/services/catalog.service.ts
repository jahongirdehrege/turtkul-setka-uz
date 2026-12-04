import { api } from './api';
import type { Category, Product, ProductListResponse, Settings } from '../types';

export interface ProductQuery {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featured?: boolean;
  isNew?: boolean;
  inStock?: boolean;
}

export async function getSettings(): Promise<Settings> {
  const { data } = await api.get<{ settings: Settings }>('/settings');
  return data.settings;
}

export async function getCategories(): Promise<Category[]> {
  const { data } = await api.get<{ items: Category[] }>('/categories');
  return data.items;
}

export async function getCategory(slug: string): Promise<Category> {
  const { data } = await api.get<{ category: Category }>(`/categories/${encodeURIComponent(slug)}`);
  return data.category;
}

export async function getProducts(params: ProductQuery = {}): Promise<ProductListResponse> {
  const clean: Record<string, string | number | boolean> = {};
  if (params.page) clean.page = params.page;
  if (params.limit) clean.limit = params.limit;
  if (params.q) clean.q = params.q;
  if (params.category) clean.category = params.category;
  if (params.minPrice !== undefined) clean.minPrice = params.minPrice;
  if (params.maxPrice !== undefined) clean.maxPrice = params.maxPrice;
  if (params.sort) clean.sort = params.sort;
  if (params.featured) clean.featured = true;
  if (params.isNew) clean.isNew = true;
  if (params.inStock) clean.inStock = true;
  const { data } = await api.get<ProductListResponse>('/products', { params: clean });
  return data;
}

export async function getProduct(slug: string): Promise<{ product: Product; related: Product[] }> {
  const { data } = await api.get<{ product: Product; related: Product[] }>(`/products/${encodeURIComponent(slug)}`);
  return data;
}
