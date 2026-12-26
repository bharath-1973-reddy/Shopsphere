# ShopSphere – Modern Full-Stack E-commerce Platform

MERN e-commerce app. **Module 1 (this version):** authentication, product catalogue, categories, search / filter / sort / pagination, responsive storefront, admin-ready product API with Cloudinary image upload.

**Planned next:** Module 2 – cart, checkout, Razorpay (test mode), orders · Module 3 – admin dashboard UI, reviews, wishlist · Module 4 – tests, CI, deployment.

## Tech stack
React 19 · Vite · Tailwind CSS v4 · React Router · Axios · Context API | Node 20+ · Express 5 · Mongoose · JWT (httpOnly cookie) · bcryptjs · Helmet · rate limiting | MongoDB · Cloudinary

## Run locally (VS Code)
Prerequisites: Node 20+, and MongoDB (local Community Server **or** a free MongoDB Atlas cluster).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env  -> then edit MONGO_URI and JWT_SECRET
npm run seed                # inserts 6 categories, 24 products, 2 demo users
npm run dev                 # http://localhost:5000/api/health

# 2. Frontend (second terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Demo logins created by the seed: `demo@shopsphere.dev / Demo@12345` (customer), `admin@shopsphere.dev / Admin@12345` (admin). **Delete these before deploying.**

## Project structure
```
backend/src
  config/        db.js, cloudinary.js
  models/        User, Category, Product        <- Mongoose schemas
  controllers/   business logic per resource
  routes/        URL -> controller mapping (+ middleware)
  middleware/    auth (protect/adminOnly), error handler, upload (multer)
  utils/         ApiError, token (JWT + cookie), slugify
  seed/seed.js   sample data
frontend/src
  api/           axios client + service functions
  context/       AuthContext (global login state)
  components/    Navbar, Footer, ProductCard, ProtectedRoute...
  pages/         Home, Shop, ProductDetails, Login, Register, Profile
```

## API reference (base `/api`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | /health | public | server + DB status |
| POST | /auth/register | public | create account, sets cookie |
| POST | /auth/login | public | log in, sets cookie |
| POST | /auth/logout | public | clears cookie |
| GET | /auth/me | public | current user or `null` |
| PUT | /auth/profile | user | update name/email/phone/password |
| GET | /categories | public | categories + product counts |
| GET | /products | public | `keyword, category, minPrice, maxPrice, featured, trending, inStock, sort, page, limit` |
| GET | /products/:idOrSlug | public | product details |
| GET | /products/:id/related | public | same-category products |
| POST/PUT/DELETE | /products(/:id) | admin | manage products |
| POST/PUT/DELETE | /categories(/:id) | admin | manage categories |
| POST | /upload | admin | multipart `images` -> Cloudinary |

Import `ShopSphere.postman_collection.json` into Postman (it keeps the login cookie automatically).

## Environment variables
`backend/.env`: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT`, `NODE_ENV`, `JWT_EXPIRES_IN`, `CLOUDINARY_*`.
`frontend/.env`: `VITE_API_URL` (only in production).

## Deployment outline
1. MongoDB Atlas: create a free cluster, allow network access, copy the connection string.
2. Backend on Render/Railway: root `backend`, build `npm install`, start `npm start`. Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL=https://<your-frontend>`.
3. Frontend on Vercel/Netlify: root `frontend`, build `npm run build`, output `dist`. Set `VITE_API_URL=https://<your-api>/api`. Add an SPA rewrite of all paths to `/index.html`.
4. Run `npm run seed` once against Atlas (from your machine, with the Atlas URI in `.env`), then remove demo users.

## Security measures in Module 1
bcrypt (12 rounds) · JWT in httpOnly + Secure + SameSite cookie (not localStorage) · server-side validation · NoSQL-injection guarding on auth input · regex escaping in search · rate-limited auth routes · Helmet headers · strict CORS allow-list · generic login error · admin-only write routes · field whitelisting on product writes.

## Known limitations / honest notes
- Seed images are `picsum.photos` placeholders. Upload real ones via `/api/upload` once Cloudinary keys are set.
- There is no admin UI yet; manage products with Postman (Module 3 adds a dashboard).
- Cart button is disabled until Module 2.
- Automated tests are not included yet (Module 4). Use `TESTING.md` for the manual checklist.

## Git Workflow

This project uses feature branches for development.

- `main`: Stable project branch.
- `feature/*`: Separate branches for new features or improvements.
- Changes are committed on feature branches.
- Pull Requests are used to review and merge changes into `main`.
