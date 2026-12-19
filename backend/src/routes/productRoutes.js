import { Router } from 'express';
import {
  getProducts, getProduct, getRelatedProducts, createProduct, updateProduct, deleteProduct,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', getProducts);
router.get('/:idOrSlug', getProduct);
router.get('/:id/related', getRelatedProducts);

router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
