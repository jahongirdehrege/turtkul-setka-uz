import { ApiError, asyncHandler } from '../utils/http.js';
import { storeImage } from '../services/storage.service.js';

export const uploadImages = asyncHandler(async (req, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (!files.length) throw ApiError.badRequest('Kamida bitta rasm yuklang');
  const images = await Promise.all(files.map((file) => storeImage(file)));
  res.status(201).json({ images });
});

export const uploadOne = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Rasm yuklang');
  const image = await storeImage(req.file);
  res.status(201).json({ image });
});
