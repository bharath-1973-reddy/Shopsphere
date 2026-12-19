import { Link } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';
import Spinner from './Spinner.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import useFetch from '../utils/useFetch.js';
import { productApi } from '../api/services.js';

// A titled row of products, loaded from the API with the given query params.
export default function ProductSection({ title, subtitle, params, viewAllTo = '/shop' }) {
  const { data, loading, error } = useFetch(() => productApi.list({ limit: 4, ...params }), [JSON.stringify(params)]);
  return (
    <section className="container-page py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-slate-500">{subtitle}</p>}
        </div>
        <Link to={viewAllTo} className="shrink-0 text-sm font-semibold text-brand-600 hover:underline">View all →</Link>
      </div>
      {loading ? <Spinner className="py-12" /> : error ? <ErrorMessage message={error} /> : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </section>
  );
}
