import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export const Logo = ({ light }) => (
  <span className={`flex items-center gap-2 font-display text-xl font-bold ${light ? 'text-white' : 'text-slate-900'}`}>
    <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
      <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="16" cy="16" r="9" /><ellipse cx="16" cy="16" rx="3.8" ry="9" />
      </svg>
    </span>
    ShopSphere
  </span>
);

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition hover:text-brand-600 ${isActive ? 'text-brand-600' : 'text-slate-600'}`;

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    const keyword = q.trim();
    navigate(keyword ? `/shop?keyword=${encodeURIComponent(keyword)}` : '/shop');
    setOpen(false);
  };

  const handleLogout = async () => { await logout(); setOpen(false); navigate('/'); };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-6">
        <Link to="/" aria-label="ShopSphere home"><Logo /></Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/shop" className={linkClass}>Shop</NavLink>
        </nav>

        <form onSubmit={search} className="ml-auto hidden max-w-sm flex-1 md:block" role="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="Search products…" aria-label="Search products" />
        </form>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-brand-600">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                {user.name.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="btn-outline py-1.5!">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-brand-600">Login</Link>
              <Link to="/register" className="btn-primary py-1.5!">Sign up</Link>
            </>
          )}
        </div>

        <button onClick={() => setOpen((o) => !o)} className="ml-auto rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden" aria-label="Toggle menu" aria-expanded={open}>
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            {open ? <path d="M6 6l12 12M6 18L18 6" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="space-y-3 border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={search} role="search">
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="Search products…" aria-label="Search products" />
          </form>
          <div className="flex flex-col gap-3" onClick={() => setOpen(false)}>
            <NavLink to="/" end className={linkClass}>Home</NavLink>
            <NavLink to="/shop" className={linkClass}>Shop</NavLink>
            {isAuthenticated ? (
              <NavLink to="/profile" className={linkClass}>My profile</NavLink>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>Login</NavLink>
                <NavLink to="/register" className={linkClass}>Sign up</NavLink>
              </>
            )}
          </div>
          {isAuthenticated && <button onClick={handleLogout} className="btn-outline w-full">Logout</button>}
        </div>
      )}
    </header>
  );
}
