import ApiError from '../utils/ApiError.js';
import { isCloudinaryReady, uploadBuffer } from '../config/cloudinary.js';

// POST /api/upload (admin) - multipart/form-data, field name "images" (max 6 files)
export const uploadProductImages = async (req, res) => {
  if (!isCloudinaryReady()) {
    throw new ApiError(503, 'Image uploads are not configured. Add your Cloudinary keys to backend/.env');
  }
  if (!req.files?.length) throw new ApiError(400, 'Please attach at least one image in the "images" field');

  const results = await Promise.all(req.files.map((file) => uploadBuffer(file.buffer)));
  res.status(201).json({
    images: results.map((r) => ({ url: r.secure_url, publicId: r.public_id })),
  });
};
