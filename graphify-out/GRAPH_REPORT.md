# Graph Report - kiloechi  (2026-12-19)

## Corpus Check
- 62 files · ~30,827 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .template 1)

## Summary
- 455 nodes · 1164 edges · 22 communities (19 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `db0dade4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- admin.js
- Account.jsx
- App.jsx
- package.json
- Icons.jsx
- Design System: Kiloechi
- Product
- Part 2 — APIs still needed before launch
- Kiloechi – Fried Chicken Ordering Website
- App.jsx
- Kiloechi – project instructions
- Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel
- kiloechi-front
- 6. Admin panel 🔒 admin token (except login)
- Kiloechi — Backend API Specification
- 2. Data shapes
- 5. Customer orders 🔒 customer token
- 3. Public endpoints (no token)
- 4. Customer authentication
- release.sh
- release-prod.sh
- release-stage.sh

## God Nodes (most connected - your core abstractions)
1. `api()` - 40 edges
2. `formatNumber()` - 37 edges
3. `react` - 31 edges
4. `formatMoney()` - 27 edges
5. `react-router-dom` - 23 edges
6. `useAuth()` - 20 edges
7. `useCart()` - 17 edges
8. `Components` - 15 edges
9. `formatDate()` - 14 edges
10. `App()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `SiteLayout()` --calls--> `Footer()`  [EXTRACTED]
  client/src/App.jsx → client/src/components/Footer.jsx
- `SiteLayout()` --calls--> `Navbar()`  [EXTRACTED]
  client/src/App.jsx → client/src/components/Navbar.jsx
- `SiteLayout()` --calls--> `Toasts()`  [EXTRACTED]
  client/src/App.jsx → client/src/components/Notifications.jsx
- `SiteLayout()` --calls--> `NotificationsProvider()`  [EXTRACTED]
  client/src/App.jsx → client/src/lib/notifications.jsx
- `App()` --calls--> `Account()`  [EXTRACTED]
  client/src/App.jsx → client/src/pages/account/Account.jsx

## Import Cycles
- None detected.

## Communities (22 total, 3 thin omitted)

### Community 0 - "admin.js"
Cohesion: 0.06
Nodes (60): bcryptjs@^3.0.3, express@^5.3.0, bcryptjs, express, publicUser(), requireAdmin, requireAuth, SECRET (+52 more)

### Community 1 - "Account.jsx"
Cohesion: 0.11
Nodes (47): AlertIcon(), CheckIcon(), CopyIcon(), UploadIcon(), CardToPay(), CopyRow(), MAX_RECEIPT_MB, PaymentBadge() (+39 more)

### Community 2 - "App.jsx"
Cohesion: 0.08
Nodes (51): AdminApp, App(), NotFound(), EyeIcon(), EyeOffIcon(), FlameIcon(), Totals(), PasswordInput() (+43 more)

### Community 3 - "package.json"
Cohesion: 0.07
Nodes (35): dependencies, gsap@^3.15.1, @gsap/react@^2.1.2, jsonwebtoken@^9.0.3, lenis@^1.3.30, motion@^15.0.3, multer@^2.5.0, react@^19.3.1 (+27 more)

### Community 4 - "Icons.jsx"
Cohesion: 0.13
Nodes (27): Footer(), base, BellIcon(), CartIcon(), ClockIcon(), CloseIcon(), DashboardIcon(), InstagramIcon() (+19 more)

### Community 5 - "Design System: Kiloechi"
Cohesion: 0.07
Nodes (29): Add control, Admin, Buttons, Card-to-card payment, Cart drawer, Colors, Components, Dark stage (+21 more)

### Community 6 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 7 - "Part 2 — APIs still needed before launch"
Cohesion: 0.18
Nodes (11): 8. Reference implementation map, P1 — Delivery fee and service area, P1 — Online payment (Iranian gateway, e.g. Zarinpal), P1 — Opening hours and "kitchen closed", P2 — Account recovery, P2 — Notifications (SMS), P2 — Order status integrity, P2 — Real-time updates (replace polling) (+3 more)

### Community 8 - "Kiloechi – Fried Chicken Ordering Website"
Cohesion: 0.18
Nodes (10): Accounts, Design and project skills, Design: "Premium Product Stage" (صحنهٔ محصول پریمیوم), How prices and discounts work, Kiloechi – Fried Chicken Ordering Website, Notes, Production, Project layout (+2 more)

### Community 9 - "App.jsx"
Cohesion: 0.15
Nodes (31): HashScroller(), SiteLayout(), ChevronLeft(), DrumstickIcon(), MinusIcon(), PlusIcon(), TrashIcon(), CartDrawer() (+23 more)

### Community 11 - "Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel"
Cohesion: 0.50
Nodes (3): Direction contract, Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel, Unresolved

### Community 12 - "kiloechi-front"
Cohesion: 0.12
Nodes (16): context, dockerfile, build, container_name, environment, image, networks, ports (+8 more)

### Community 13 - "6. Admin panel 🔒 admin token (except login)"
Cohesion: 0.20
Nodes (10): 6. Admin panel 🔒 admin token (except login), Categories, Customers, `GET /api/admin/me` · `PUT /api/admin/me`, `GET /api/admin/stats`, Orders, `POST /api/admin/login` (public), `POST /api/admin/upload` (+2 more)

### Community 14 - "Kiloechi — Backend API Specification"
Cohesion: 0.22
Nodes (8): 1. Conventions, 5b. Customer notifications 🔒 customer token, 7. Seeding, Authentication: two separate panels, `GET /api/notifications`, Kiloechi — Backend API Specification, `POST /api/notifications/read`, Status codes

### Community 15 - "2. Data shapes"
Cohesion: 0.33
Nodes (6): 2. Data shapes, Category, Order, Product (as returned; prices already computed by the server), Restaurant settings, User (as returned; `password_hash` is never returned)

### Community 16 - "5. Customer orders 🔒 customer token"
Cohesion: 0.33
Nodes (6): 5. Customer orders 🔒 customer token, `GET /api/orders/:id/receipt`, `GET /api/orders/mine`, `POST /api/orders`, `POST /api/orders/:id/cancel`, `POST /api/orders/:id/receipt` (multipart)

### Community 17 - "3. Public endpoints (no token)"
Cohesion: 0.40
Nodes (5): 3. Public endpoints (no token), `GET /api/categories`, `GET /api/products`, `GET /api/products/:id`, `GET /api/settings`

### Community 18 - "4. Customer authentication"
Cohesion: 0.40
Nodes (5): 4. Customer authentication, `GET /api/auth/me` 🔒 customer, `POST /api/auth/login`, `POST /api/auth/register`, `PUT /api/auth/me` 🔒 customer

### Community 19 - "release.sh"
Cohesion: 0.83
Nodes (3): fail(), log(), release.sh script

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.jsx` to `App.jsx`, `package.json`, `Icons.jsx`, `Account.jsx`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05721168322794339 - nodes in this community are weakly interconnected._
- **Why does `express` connect `admin.js` to `package.json`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `Account.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10971348707197764 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `App.jsx` to `App.jsx`, `package.json`, `Icons.jsx`, `Account.jsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0848982785602504 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07057057057057058 - nodes in this community are weakly interconnected._