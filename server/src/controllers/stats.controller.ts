import { asyncHandler } from '../utils/http.js';
import { getAdminStats } from '../services/stats.service.js';

export const stats = asyncHandler(async (_req, res) => {
  res.json(await getAdminStats());
});
