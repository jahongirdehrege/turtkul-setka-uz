import { asyncHandler } from '../utils/http.js';
import {
  createProduct,
  deleteProduct,
  getAdminProduct,
  getPublicProduct,
  getRelatedProducts,
  listAdminProducts,
  listPublicProducts,
  updateProduct,
} from '../services/product.service.js';
import type { AdminProductQuery, ProductInput, PublicProductQuery } from '../services/product.service.js';

export const publicList = asyncHandler(async (req, res) => {
  res.json(await listPublicProducts(req.query as unknown as PublicProductQuery));
});

export const publicDetail = asyncHandler(async (req, res) => {
  const product = await getPublicProduct(String(req.params.slug));
  const related = await getRelatedProducts(product.id, product.categoryId, 4);
  res.json({ product, related });
});

export const adminList = asyncHandler(async (req, res) => {
  res.json(await listAdminProducts(req.query as unknown as AdminProductQuery));
});

export const adminDetail = asyncHandler(async (req, res) => {
  res.json({ product: await getAdminProduct(String(req.params.id)) });
});

export const adminCreate = asyncHandler(async (req, res) => {
  const product = await createProduct(req.body as ProductInput);
  res.status(201).json({ product });
});

export const adminUpdate = asyncHandler(async (req, res) => {
  const product = await updateProduct(String(req.params.id), req.body as ProductInput);
  res.json({ product });
});

export const adminDelete = asyncHandler(async (req, res) => {
  res.json(await deleteProduct(String(req.params.id)));
});
