import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import useFetch from '../utils/useFetch.js';
import { categoryApi, productApi } from '../api/services.js';

const SORTS = [
  ['newest', 'Newest'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['rating', 'Top rated'],
  ['name', 'Name A–Z'],
];

export default function Shop() {
  // The URL is the single source of truth for filters, so links are shareable and Back works.
  const [params, setParams] = useSearchParams();
  const keyword = params.get('keyword') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const inStock = params.get('inStock') === 'true';
  const page = Number(params.get('page')) || 1;

  const [price, setPrice] = useState({ min: minPrice, max: maxPrice });
  useEffect(() => setPrice({ min: minPrice, max: maxPrice }), [minPrice, maxPrice]);

  const setParam = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page'); // any filter change resets to page 1
    setParams(next);
  };

  const { data: categories } = useFetch(categoryApi.list, []);
  const { data, loading, error } = useFetch(
    () => productApi.list({ keyword, category, sort, minPrice, maxPrice, inStock: inStock || undefined, page, limit: 12 }),
    [keyword, category, sort, minPrice, maxPrice, inStock, page]
  );

  const applyPrice = (e) => { e.preventDefault(); setParam({ minPrice: price.min, maxPrice: price.max }); };
  const hasFilters = keyword || category || minPrice || maxPrice || inStock;

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-bold text-slate-900">
        {keyword ? `Results for “${keyword}”` : categories?.find((c) => c.slug === category)?.name || 'All products'}
      </h1>
      {data && <p className="mt-1 text-sm text-slate-500">{data.total} product{data.total === 1 ? '' : 's'}</p>}

      <div className="mt-6 grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="space-y-6 self-start rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Category</h2>
            <ul className="space-y-1 text-sm">
              <li>
                <button onClick={() => setParam({ category: '' })} className={`w-full rounded-md px-2 py-1.5 text-left hover:bg-slate-100 ${!category ? 'bg-brand-50 font-semibold text-brand-700' : ''}`}>All</button>
              </li>
              {(categories || []).map((c) => (
                <li key={c._id}>
                  <button onClick={() => setParam({ category: c.slug })} className={`flex w-full justify-between rounded-md px-2 py-1.5 text-left hover:bg-slate-100 ${category === c.slug ? 'bg-brand-50 font-semibold text-brand-700' : ''}`}>
                    <span>{c.name}</span><span className="text-slate-400">{c.productCount}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={applyPrice}>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Price (₹)</h2>
            <div className="flex items-center gap-2">
              <input type="number" min="0" className="input" placeholder="Min" aria-label="Minimum price" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} />
              <span className="text-slate-400">–</span>
              <input type="number" min="0" className="input" placeholder="Max" aria-label="Maximum price" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} />
            </div>
            <button className="btn-outline mt-3 w-full py-2!">Apply</button>
          </form>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={inStock} onChange={(e) => setParam({ inStock: e.target.checked ? 'true' : '' })} className="h-4 w-4 rounded accent-brand-600" />
            In stock only
          </label>

          {hasFilters && <button onClick={() => setParams({})} className="text-sm font-semibold text-brand-600 hover:underline">Clear all filters</button>}
        </aside>

        <section>
          <div className="mb-4 flex items-center justify-end gap-2 text-sm">
            <label htmlFor="sort" className="text-slate-500">Sort by</label>
            <select id="sort" value={sort} onChange={(e) => setParam({ sort: e.target.value === 'newest' ? '' : e.target.value })} className="input w-auto!">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>

          {loading ? <Spinner className="py-24" /> : error ? <ErrorMessage message={error} /> : data.products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
              <p className="font-semibold text-slate-900">No products found</p>
              <p className="mt-1 text-sm text-slate-500">Try changing or clearing your filters.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
                {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              {data.pages > 1 && (
                <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
                  <button disabled={page <= 1} onClick={() => setParam({ page: String(page - 1) })} className="btn-outline py-2!">Previous</button>
                  <span className="px-3 text-sm text-slate-600">Page {data.page} of {data.pages}</span>
                  <button disabled={page >= data.pages} onClick={() => setParam({ page: String(page + 1) })} className="btn-outline py-2!">Next</button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
