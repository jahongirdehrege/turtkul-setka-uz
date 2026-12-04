import multer from 'multer';
import { ApiError } from '../utils/http.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024,
    files: 8,
  },
  fileFilter: (_req, file, callback) => {
    if (!/^image\/(jpeg|png|webp|avif|gif|tiff)$/i.test(file.mimetype)) {
      return callback(new ApiError(400, 'Faqat rasm fayllari qabul qilinadi (JPG, PNG, WEBP)', 'INVALID_FILE'));
    }
    callback(null, true);
  },
});

export const uploadProductImages = upload.array('images', 8);
export const uploadSingleImage = upload.single('image');
