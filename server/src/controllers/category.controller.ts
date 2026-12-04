import { asyncHandler } from '../utils/http.js';
import {
  createCategory,
  deleteCategory,
  getCategoryBySlug,
  listCategories,
  updateCategory,
} from '../services/category.service.js';
import type { CategoryInput } from '../validators/types.js';

export const publicList = asyncHandler(async (_req, res) => {
  res.json({ items: await listCategories() });
});

export const publicDetail = asyncHandler(async (req, res) => {
  res.json({ category: await getCategoryBySlug(String(req.params.slug)) });
});

export const adminList = asyncHandler(async (_req, res) => {
  res.json({ items: await listCategories({ includeInactive: true }) });
});

export const adminCreate = asyncHandler(async (req, res) => {
  const category = await createCategory(req.body as CategoryInput);
  res.status(201).json({ category });
});

export const adminUpdate = asyncHandler(async (req, res) => {
  const category = await updateCategory(String(req.params.id), req.body as CategoryInput);
  res.json({ category });
});

export const adminDelete = asyncHandler(async (req, res) => {
  res.json(await deleteCategory(String(req.params.id)));
});
