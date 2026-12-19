# Learning notes – how Module 1 works

## 1. Request lifecycle (say this in interviews)
Browser → React page → Axios (`/api/...`) → Vite proxy (dev) → Express app → middleware (helmet, cors, json, cookies) → router → controller → Mongoose model → MongoDB → JSON response → React state → UI.

## 2. Authentication, step by step
1. `POST /auth/register`: validate → check duplicate → `User.create`. A `pre('save')` hook hashes the password with bcrypt so plaintext is never stored.
2. Server signs a JWT `{id}` with `JWT_SECRET` and sends it in an **httpOnly cookie**. JavaScript can't read it, so an XSS bug can't steal it (localStorage would be exposed).
3. Every later request carries the cookie automatically (`withCredentials: true`). `protect` middleware verifies it and loads `req.user`.
4. On page refresh React calls `GET /auth/me`; that is how login survives reloads (`AuthContext`).
5. Logout clears the cookie. `ProtectedRoute` redirects guests to `/login` and returns them afterwards.

Why the same error for wrong email and wrong password? So attackers can't discover which emails are registered.

## 3. Key concepts and where to find them
| Concept | File |
|---|---|
| Schema design, validation, hooks | `models/Product.js` (slug hook, MRP validator) |
| Password hashing | `models/User.js` |
| Custom error class + central handler | `utils/ApiError.js`, `middleware/error.js` |
| Express 5 async errors (no try/catch needed) | any controller |
| Filtering, sorting, pagination | `controllers/productController.js` |
| `select: false` to hide fields | `User.password` |
| Aggregation pipeline (product counts) | `categoryController.getCategories` |
| URL as state (shareable filters) | `pages/Shop.jsx` |
| Custom hook | `utils/useFetch.js` |
| Context API | `context/AuthContext.jsx` |

## 4. Likely interview questions
- Cookie vs localStorage for JWT? What is CSRF and how does `SameSite` help?
- Why `lean()` on list queries? (plain objects, faster)
- Why slug URLs? (SEO, readable)
- How do you stop NoSQL injection? (coerce inputs to strings; never pass raw `req.body` to a query)
- What are indexes and why index `category`, `price`?
- Why does the frontend need a proxy in dev and CORS + `SameSite=None` in production?

## 5. Exercises
1. Add a `GET /api/products/search-suggestions` endpoint.
2. Add a "wishlist" array to `User` and a heart button on `ProductCard`.
3. Add `rating` filter to `/products` and a UI control in `Shop.jsx`.
