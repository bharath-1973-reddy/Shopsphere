import { Link } from 'react-router-dom';
import { discountPercent, formatPrice } from '../utils/format.js';

export const Stars = ({ rating = 0, count }) => (
  <div className="flex items-center gap-1 text-xs text-slate-500" aria-label={`Rated ${rating} out of 5`}>
    <span className="text-amber-400">{'★'.repeat(Math.round(rating))}<span className="text-slate-300">{'★'.repeat(5 - Math.round(rating))}</span></span>
    <span>{rating.toFixed(1)}{count != null && ` (${count})`}</span>
  </div>
);

export default function ProductCard({ product }) {
  const off = discountPercent(product.price, product.mrp);
  const out = product.countInStock <= 0;
  return (
    <Link to={`/product/${product.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <img src={product.images?.[0]?.url} alt={product.name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-xs font-bold text-white">{off}% OFF</span>}
        {out && <span className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-semibold text-slate-700">Out of stock</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{product.category?.name}</p>
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">{product.name}</h3>
        <Stars rating={product.rating} count={product.numReviews} />
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-lg font-bold text-slate-900">{formatPrice(product.price)}</span>
          {off > 0 && <span className="text-sm text-slate-400 line-through">{formatPrice(product.mrp)}</span>}
        </div>
      </div>
    </Link>
  );
}
