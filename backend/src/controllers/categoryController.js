import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';

// GET /api/categories  -> every category with its live product count
export const getCategories = async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Product.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json({
    categories: categories.map((c) => ({ ...c, productCount: countMap.get(String(c._id)) || 0 })),
  });
};

// GET /api/categories/:slug
export const getCategory = async (req, res) => {
  const category = await Category.findOne({ slug: String(req.params.slug) });
  if (!category) throw new ApiError(404, 'Category not found');
  res.json({ category });
};

// POST /api/categories (admin)
export const createCategory = async (req, res) => {
  const { name, description, image } = req.body || {};
  const category = await Category.create({ name, description, image });
  res.status(201).json({ category });
};

// PUT /api/categories/:id (admin)
export const updateCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  ['name', 'description', 'image'].forEach((f) => {
    if (req.body?.[f] !== undefined) category[f] = req.body[f];
  });
  await category.save();
  res.json({ category });
};

// DELETE /api/categories/:id (admin)
export const deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  if (await Product.exists({ category: category._id })) {
    throw new ApiError(400, 'Move or delete the products in this category first');
  }
  await category.deleteOne();
  res.json({ message: 'Category deleted' });
};
