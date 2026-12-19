import { Router } from 'express';
import { uploadProductImages } from '../controllers/uploadController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';

const router = Router();

router.post('/', protect, adminOnly, uploadImages, uploadProductImages);

export default router;
