import { Link } from 'react-router-dom';
import ProductSection from '../components/ProductSection.jsx';
import Spinner from '../components/Spinner.jsx';
import useFetch from '../utils/useFetch.js';
import { categoryApi } from '../api/services.js';

const perks = [
  ['Free delivery', 'On orders above ₹999'],
  ['Easy returns', '7-day hassle-free returns'],
  ['Secure checkout', 'Protected payments'],
  ['Genuine products', 'Quality you can trust'],
];

export default function Home() {
  const { data: categories, loading } = useFetch(categoryApi.list, []);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="container-page relative grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-brand-100">NEW SEASON · UP TO 40% OFF</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Everything you love, <span className="text-brand-100">one sphere</span> away.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-300">
              Discover electronics, fashion, home essentials and more — curated quality at honest prices.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="btn bg-white px-6! py-3! text-brand-900 hover:bg-brand-50">Shop now</Link>
              <Link to="/shop?sort=rating" className="btn border border-white/30 px-6! py-3! text-white hover:bg-white/10">Top rated</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['hero-a', 'hero-b', 'hero-c', 'hero-d'].map((s, i) => (
              <img key={s} src={`https://picsum.photos/seed/${s}/500/500`} alt="" className={`aspect-square w-full rounded-2xl object-cover shadow-xl ${i % 2 ? 'translate-y-6' : ''}`} />
            ))}
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page grid grid-cols-2 gap-4 py-6 lg:grid-cols-4">
          {perks.map(([t, d]) => (
            <div key={t}><p className="text-sm font-semibold text-slate-900">{t}</p><p className="text-xs text-slate-500">{d}</p></div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-10">
        <h2 className="mb-6 text-2xl font-bold text-slate-900 sm:text-3xl">Shop by category</h2>
        {loading ? <Spinner className="py-8" /> : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {(categories || []).map((c) => (
              <Link key={c._id} to={`/shop?category=${c.slug}`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-200">
                {c.image && <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-110" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                  <p className="text-sm font-semibold leading-tight">{c.name}</p>
                  <p className="text-xs text-slate-200">{c.productCount} items</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <ProductSection title="Featured products" subtitle="Hand-picked favourites" params={{ featured: 'true' }} viewAllTo="/shop?sort=rating" />

      {/* Promo banners */}
      <section className="container-page py-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Link to="/shop?category=electronics" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-fuchsia-600 p-8 text-white transition hover:shadow-xl">
            <p className="text-sm font-semibold text-brand-100">TECH WEEK</p>
            <h3 className="mt-2 text-2xl font-bold sm:text-3xl">Gadgets up to 35% off</h3>
            <p className="mt-2 text-sm text-white/80">Headphones, watches, power banks and more.</p>
            <span className="mt-5 inline-block text-sm font-semibold underline underline-offset-4">Shop electronics →</span>
          </Link>
          <Link to="/shop?category=fashion" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 p-8 text-white transition hover:shadow-xl">
            <p className="text-sm font-semibold text-white/90">STYLE EDIT</p>
            <h3 className="mt-2 text-2xl font-bold sm:text-3xl">Fresh looks, fair prices</h3>
            <p className="mt-2 text-sm text-white/90">Sneakers, jackets, bags and watches.</p>
            <span className="mt-5 inline-block text-sm font-semibold underline underline-offset-4">Shop fashion →</span>
          </Link>
        </div>
      </section>

      <ProductSection title="Trending now" subtitle="What everyone is buying this week" params={{ trending: 'true', sort: 'rating' }} viewAllTo="/shop?sort=rating" />
    </>
  );
}
