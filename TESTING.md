# Manual functional test checklist

Mark each line Pass/Fail. Run with the seeded database.

## Authentication
- [ ] Register with new email → redirected home, navbar shows your name
- [ ] Register same email again → "already exists" error
- [ ] Register with weak password (`abc`) → error shown, no request succeeds
- [ ] Logout → navbar shows Login/Sign up; refresh keeps you logged out
- [ ] Login with wrong password → "Invalid email or password"
- [ ] Login correct → refresh page → still logged in
- [ ] Visit `/profile` logged out → redirected to `/login`, then returned to `/profile` after login
- [ ] Update name/phone → success message, navbar updates
- [ ] Change password with wrong current password → error; correct → success, can log in with new one

## Catalogue
- [ ] Home shows categories, 4 featured, 4 trending products
- [ ] Category tile → Shop filtered by that category
- [ ] Navbar search "watch" → matching products only
- [ ] Sort by price low→high is really ascending
- [ ] Price filter 1000–3000 returns only products in that range
- [ ] "In stock only" hides Echo Mini Speaker
- [ ] Pagination: Shop with no filter shows Page 1 of 2; Next works; refresh keeps the page
- [ ] Product page: gallery thumbnails switch image, discount %, stock text, related products
- [ ] `/product/does-not-exist` shows an error with a Back to shop button
- [ ] `/random-url` shows 404 page
- [ ] Resize to 375px wide: no horizontal scroll, mobile menu works

## API security (Postman)
- [ ] `POST /api/products` without login → 401
- [ ] `POST /api/products` as demo customer → 403
- [ ] `POST /api/products` as admin with valid body → 201
- [ ] Login body `{"email":{"$gt":""},"password":{"$gt":""}}` → 400
- [ ] 21 rapid login attempts → 429
