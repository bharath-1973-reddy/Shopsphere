import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import ApiError from '../utils/ApiError.js';
import { deleteImage, isCloudinaryReady } from '../config/cloudinary.js';

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  rating: { rating: -1, numReviews: -1, _id: 1 },
  name: { name: 1, _id: 1 },
};

const EDITABLE_FIELDS = [
  'name', 'description', 'brand', 'category', 'price', 'mrp', 'images',
  'countInStock', 'isFeatured', 'isTrending', 'tags', 'isActive',
];

// Escape user text before putting it in a RegExp (prevents ReDoS / regex injection).
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const q = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * GET /api/products
 * Query: keyword, category (slug), minPrice, maxPrice, featured, trending,
 *        inStock, sort (newest|price_asc|price_desc|rating|name), page, limit
 */
export const getProducts = async (req, res) => {
  const filter = { isActive: true };

  const keyword = q(req.query.keyword).slice(0, 100);
  if (keyword) {
    const rx = new RegExp(escapeRegex(keyword), 'i');
    filter.$or = [{ name: rx }, { brand: rx }, { tags: rx }];
  }

  const categorySlug = q(req.query.category);
  if (categorySlug) {
    const category = await Category.findOne({ slug: categorySlug }).select('_id');
    if (!category) return res.json({ products: [], page: 1, pages: 0, total: 0, limit: 12 });
    filter.category = category._id;
  }

  const min = Number(q(req.query.minPrice));
  const max = Number(q(req.query.maxPrice));
  if (q(req.query.minPrice) && Number.isFinite(min)) filter.price = { ...filter.price, $gte: min };
  if (q(req.query.maxPrice) && Number.isFinite(max)) filter.price = { ...filter.price, $lte: max };

  if (req.query.featured === 'true') filter.isFeatured = true;
  if (req.query.trending === 'true') filter.isTrending = true;
  if (req.query.inStock === 'true') filter.countInStock = { $gt: 0 };

  const page = Math.max(1, parseInt(q(req.query.page), 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(q(req.query.limit), 10) || 12));
  const sort = SORTS[q(req.query.sort)] || SORTS.newest;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ products, page, pages: Math.ceil(total / limit), total, limit });
};

// GET /api/products/:idOrSlug
export const getProduct = async (req, res) => {
  const { idOrSlug } = req.params;
  const match = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: String(idOrSlug) };
  const product = await Product.findOne({ ...match, isActive: true }).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ product });
};

// GET /api/products/:id/related
export const getRelatedProducts = async (req, res) => {
  const product = await Product.findById(req.params.id).select('category');
  if (!product) throw new ApiError(404, 'Product not found');
  const products = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate('category', 'name slug')
    .sort({ rating: -1 })
    .limit(4)
    .lean();
  res.json({ products });
};

const pickEditable = (body = {}) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const assertCategory = async (id) => {
  if (!mongoose.isValidObjectId(id) || !(await Category.exists({ _id: id }))) {
    throw new ApiError(400, 'Please choose a valid category');
  }
};

// POST /api/products (admin)
export const createProduct = async (req, res) => {
  const data = pickEditable(req.body);
  await assertCategory(data.category);
  const product = await Product.create(data);
  res.status(201).json({ product });
};

// PUT /api/products/:id (admin)
export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  const data = pickEditable(req.body);
  if (data.category) await assertCategory(data.category);
  product.set(data);
  await product.save(); // save() (not findByIdAndUpdate) so validators + slug hook run
  res.json({ product });
};

// DELETE /api/products/:id (admin)
export const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  if (isCloudinaryReady()) {
    // Best effort: a failed image delete should not block deleting the product.
    await Promise.allSettled(product.images.filter((i) => i.publicId).map((i) => deleteImage(i.publicId)));
  }
  await product.deleteOne();
  res.json({ message: 'Product deleted' });
};
