import mongoose from 'mongoose';
import slugify from '../utils/slugify.js';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' }, // Cloudinary id, used to delete the file later
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 120 },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, required: [true, 'Description is required'], maxlength: 5000 },
    brand: { type: String, trim: true, default: '' },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    mrp: {
      type: Number,
      min: 0,
      validate: {
        validator(v) {
          return v == null || v >= this.price;
        },
        message: 'MRP must be greater than or equal to the selling price',
      },
    },
    images: {
      type: [imageSchema],
      validate: { validator: (arr) => arr.length > 0, message: 'At least one product image is required' },
    },
    countInStock: { type: Number, min: 0, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    numReviews: { type: Number, min: 0, default: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });

// Generate a unique, URL-friendly slug from the name (adds -2, -3... on clashes).
productSchema.pre('validate', async function () {
  if (!this.isModified('name') && this.slug) return;
  const base = slugify(this.name) || 'product';
  let slug = base;
  let n = 1;
  while (await this.constructor.exists({ slug, _id: { $ne: this._id } })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  this.slug = slug;
});

export default mongoose.models.Product || mongoose.model('Product', productSchema);
