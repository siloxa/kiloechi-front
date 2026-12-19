# Graph Report - kiloechi  (2026-12-19)

## Corpus Check
- 61 files · ~26,153 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .template 1)

## Summary
- 416 nodes · 1028 edges · 17 communities (14 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `281cc0dd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- admin.js
- PasswordInput
- App.jsx
- package.json
- Icons.jsx
- Design System: Kiloechi
- Product
- 6. Admin panel 🔒 admin token (except login)
- Kiloechi – Fried Chicken Ordering Website
- App.jsx
- Kiloechi – project instructions
- Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel
- kiloechi-front
- cart.jsx
- release.sh
- release-prod.sh
- release-stage.sh

## God Nodes (most connected - your core abstractions)
1. `api()` - 38 edges
2. `formatNumber()` - 33 edges
3. `react` - 30 edges
4. `formatMoney()` - 23 edges
5. `react-router-dom` - 23 edges
6. `useAuth()` - 20 edges
7. `useCart()` - 17 edges
8. `Components` - 15 edges
9. `App()` - 13 edges
10. `Navbar()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `SiteLayout()` --calls--> `Footer()`  [EXTRACTED]
  client/src/App.jsx → client/src/components/Footer.jsx
- `SiteLayout()` --calls--> `Navbar()`  [EXTRACTED]
  client/src/App.jsx → client/src/components/Navbar.jsx
- `SiteLayout()` --calls--> `NotificationsProvider()`  [EXTRACTED]
  client/src/App.jsx → client/src/lib/notifications.jsx
- `App()` --calls--> `RequireAuth()`  [EXTRACTED]
  client/src/App.jsx → client/src/lib/auth.jsx
- `App()` --calls--> `Account()`  [EXTRACTED]
  client/src/App.jsx → client/src/pages/account/Account.jsx

## Import Cycles
- None detected.

## Communities (17 total, 3 thin omitted)

### Community 0 - "admin.js"
Cohesion: 0.07
Nodes (44): express, publicUser(), requireAdmin, requireAuth, SECRET, signToken(), DATA_DIR, db (+36 more)

### Community 1 - "PasswordInput"
Cohesion: 0.47
Nodes (7): EyeIcon(), EyeOffIcon(), PasswordInput(), AuthShell(), Login(), Register(), useAfterLogin()

### Community 2 - "App.jsx"
Cohesion: 0.08
Nodes (51): CheckIcon(), Item(), api(), KEYS, scopeFor(), tokenStores, AuthContext, AuthProvider() (+43 more)

### Community 3 - "package.json"
Cohesion: 0.07
Nodes (38): dependencies, bcryptjs@^3.0.3, express@^5.3.0, gsap@^3.15.1, @gsap/react@^2.1.2, jsonwebtoken@^9.0.3, lenis@^1.3.30, motion@^15.0.3 (+30 more)

### Community 4 - "Icons.jsx"
Cohesion: 0.13
Nodes (27): Footer(), AlertIcon(), base, BellIcon(), CartIcon(), ClockIcon(), CloseIcon(), DashboardIcon() (+19 more)

### Community 5 - "Design System: Kiloechi"
Cohesion: 0.07
Nodes (29): Add control, Admin, Buttons, Cart drawer, Colors, Components, Dark stage, Deals block (+21 more)

### Community 6 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 7 - "6. Admin panel 🔒 admin token (except login)"
Cohesion: 0.04
Nodes (48): 1. Conventions, 2. Data shapes, 3. Public endpoints (no token), 4. Customer authentication, 5. Customer orders 🔒 customer token, 5b. Customer notifications 🔒 customer token, 6. Admin panel 🔒 admin token (except login), 7. Seeding (+40 more)

### Community 8 - "Kiloechi – Fried Chicken Ordering Website"
Cohesion: 0.18
Nodes (10): Accounts, Design and project skills, Design: "Premium Product Stage" (صحنهٔ محصول پریمیوم), How prices and discounts work, Kiloechi – Fried Chicken Ordering Website, Notes, Production, Project layout (+2 more)

### Community 9 - "App.jsx"
Cohesion: 0.12
Nodes (46): AdminApp, App(), HashScroller(), NotFound(), SiteLayout(), CardReaderIcon(), ChevronLeft(), DrumstickIcon() (+38 more)

### Community 11 - "Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel"
Cohesion: 0.50
Nodes (3): Direction contract, Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel, Unresolved

### Community 12 - "kiloechi-front"
Cohesion: 0.12
Nodes (16): context, dockerfile, build, container_name, environment, image, networks, ports (+8 more)

### Community 13 - "cart.jsx"
Cohesion: 0.43
Nodes (4): CartContext, CartProvider(), load(), snapshot()

### Community 19 - "release.sh"
Cohesion: 0.83
Nodes (3): fail(), log(), release.sh script

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.jsx` to `PasswordInput`, `package.json`, `Icons.jsx`, `App.jsx`, `cart.jsx`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07067307692307692 - nodes in this community are weakly interconnected._
- **Why does `express` connect `admin.js` to `package.json`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `App.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08482523444160273 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `Icons.jsx` to `PasswordInput`, `App.jsx`, `package.json`, `App.jsx`, `cart.jsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06538461538461539 - nodes in this community are weakly interconnected._
- **Should `Icons.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12941176470588237 - nodes in this community are weakly interconnected._