import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard, { Stars } from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import useFetch from '../utils/useFetch.js';
import { productApi } from '../api/services.js';
import { discountPercent, formatPrice } from '../utils/format.js';

export default function ProductDetails() {
  const { slug } = useParams();
  const { data: product, loading, error } = useFetch(() => productApi.get(slug), [slug]);
  const { data: related } = useFetch(
    () => (product ? productApi.related(product._id) : Promise.resolve([])),
    [product?._id]
  );
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [slug]);

  if (loading) return <Spinner className="py-32" />;
  if (error) {
    return (
      <div className="container-page py-16">
        <ErrorMessage message={error} />
        <Link to="/shop" className="btn-primary mt-6">Back to shop</Link>
      </div>
    );
  }

  const off = discountPercent(product.price, product.mrp);
  const stock = product.countInStock;

  return (
    <div className="container-page py-8">
      <nav className="mb-6 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-600">Home</Link> / <Link to="/shop" className="hover:text-brand-600">Shop</Link>
        {product.category && <> / <Link to={`/shop?category=${product.category.slug}`} className="hover:text-brand-600">{product.category.name}</Link></>}
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img src={product.images[active]?.url} alt={product.name} className="h-full w-full object-cover" />
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((im, i) => (
                <button key={im.url} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`}
                  className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${i === active ? 'border-brand-600' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                  <img src={im.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.brand && <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">{product.brand}</p>}
          <h1 className="mt-1 text-3xl font-bold text-slate-900">{product.name}</h1>
          <div className="mt-3"><Stars rating={product.rating} count={product.numReviews} /></div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-slate-900">{formatPrice(product.price)}</span>
            {off > 0 && (<>
              <span className="text-lg text-slate-400 line-through">{formatPrice(product.mrp)}</span>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-sm font-bold text-rose-600">{off}% off</span>
            </>)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Inclusive of all taxes</p>

          <p className={`mt-5 text-sm font-semibold ${stock > 0 ? (stock < 10 ? 'text-amber-600' : 'text-emerald-600') : 'text-rose-600'}`}>
            {stock > 0 ? (stock < 10 ? `Only ${stock} left in stock` : 'In stock') : 'Out of stock'}
          </p>

          <p className="mt-5 leading-relaxed text-slate-600">{product.description}</p>

          {product.tags?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {product.tags.map((t) => <Link key={t} to={`/shop?keyword=${encodeURIComponent(t)}`} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700">#{t}</Link>)}
            </div>
          )}

          {/* Cart & checkout arrive in Module 2 */}
          <button disabled className="btn-primary mt-8 w-full sm:w-auto sm:px-10!" title="Cart arrives in the next module">Add to cart (coming soon)</button>
        </div>
      </div>

      {related?.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
