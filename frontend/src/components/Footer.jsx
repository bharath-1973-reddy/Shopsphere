import { Link } from 'react-router-dom';
import { Logo } from './Navbar.jsx';

export default function Footer() {
  return (
    <footer className="mt-16 bg-brand-900 text-slate-300">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-slate-400">
            A modern full-stack e-commerce platform built with the MERN stack.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Shop</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/shop">All products</Link></li>
            <li><Link className="hover:text-white" to="/shop?sort=rating">Top rated</Link></li>
            <li><Link className="hover:text-white" to="/shop?sort=price_asc">Best deals</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Account</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/login">Login</Link></li>
            <li><Link className="hover:text-white" to="/register">Create account</Link></li>
            <li><Link className="hover:text-white" to="/profile">My profile</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Support</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>7-day easy returns</li>
            <li>Secure payments</li>
            <li>support@shopsphere.dev</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} ShopSphere. Built for learning.
      </div>
    </footer>
  );
}
