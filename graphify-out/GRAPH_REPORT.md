# Graph Report - kiloechi  (2026-12-15)

## Corpus Check
- 53 files · ~23,817 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .css 2, (none) 1)

## Summary
- 367 nodes · 932 edges · 12 communities (11 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7354047e`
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

## God Nodes (most connected - your core abstractions)
1. `api()` - 36 edges
2. `formatNumber()` - 31 edges
3. `react` - 28 edges
4. `formatMoney()` - 23 edges
5. `react-router-dom` - 22 edges
6. `useAuth()` - 18 edges
7. `useCart()` - 17 edges
8. `App()` - 13 edges
9. `AdminApp()` - 13 edges
10. `Components` - 13 edges

## Surprising Connections (you probably didn't know these)
- `SiteLayout()` --calls--> `Footer()`  [EXTRACTED]
  client/src/App.jsx → client/src/components/Footer.jsx
- `SiteLayout()` --calls--> `Navbar()`  [EXTRACTED]
  client/src/App.jsx → client/src/components/Navbar.jsx
- `App()` --calls--> `Account()`  [EXTRACTED]
  client/src/App.jsx → client/src/pages/account/Account.jsx
- `App()` --calls--> `Login()`  [EXTRACTED]
  client/src/App.jsx → client/src/pages/AuthPages.jsx
- `App()` --calls--> `Register()`  [EXTRACTED]
  client/src/App.jsx → client/src/pages/AuthPages.jsx

## Import Cycles
- None detected.

## Communities (12 total, 1 thin omitted)

### Community 0 - "admin.js"
Cohesion: 0.08
Nodes (39): express, publicUser(), requireAdmin, requireAuth, SECRET, signToken(), DATA_DIR, db (+31 more)

### Community 1 - "Account.jsx"
Cohesion: 0.10
Nodes (44): CheckIcon(), api(), KEYS, scopeFor(), tokenStores, AuthProvider(), formatDate(), formatDay() (+36 more)

### Community 2 - "App.jsx"
Cohesion: 0.18
Nodes (18): EyeIcon(), EyeOffIcon(), PasswordInput(), AuthContext, ENDPOINTS, useAuth(), CartContext, CartProvider() (+10 more)

### Community 3 - "package.json"
Cohesion: 0.07
Nodes (37): dependencies, bcryptjs@^3.0.3, express@^5.3.0, gsap@^3.15.1, @gsap/react@^2.1.2, jsonwebtoken@^9.0.3, lenis@^1.3.30, motion@^15.0.3 (+29 more)

### Community 4 - "Icons.jsx"
Cohesion: 0.15
Nodes (21): Footer(), base, CartIcon(), ClockIcon(), CloseIcon(), DashboardIcon(), InstagramIcon(), MenuIcon() (+13 more)

### Community 5 - "Design System: Kiloechi"
Cohesion: 0.07
Nodes (27): Add control, Admin, Buttons, Cart drawer, Colors, Components, Dark stage, Deals block (+19 more)

### Community 6 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+3 more)

### Community 7 - "Part 2 — APIs still needed before launch"
Cohesion: 0.04
Nodes (46): 1. Conventions, 2. Data shapes, 3. Public endpoints (no token), 4. Customer authentication, 5. Customer orders 🔒 customer token, 6. Admin panel 🔒 admin token (except login), 7. Seeding, 8. Reference implementation map (+38 more)

### Community 8 - "Kiloechi – Fried Chicken Ordering Website"
Cohesion: 0.18
Nodes (10): Accounts, Design and project skills, Design: "Premium Product Stage" (صحنهٔ محصول پریمیوم), How prices and discounts work, Kiloechi – Fried Chicken Ordering Website, Notes, Production, Project layout (+2 more)

### Community 9 - "App.jsx"
Cohesion: 0.12
Nodes (42): AdminApp, App(), HashScroller(), NotFound(), SiteLayout(), ChevronLeft(), DrumstickIcon(), FlameIcon() (+34 more)

### Community 11 - "Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel"
Cohesion: 0.50
Nodes (3): Direction contract, Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel, Unresolved

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.jsx` to `App.jsx`, `package.json`, `Icons.jsx`, `Account.jsx`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Should `admin.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0780399274047187 - nodes in this community are weakly interconnected._
- **Why does `express` connect `admin.js` to `package.json`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Should `Account.jsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10465819721718088 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `App.jsx` to `App.jsx`, `package.json`, `Icons.jsx`, `Account.jsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06612685560053981 - nodes in this community are weakly interconnected._
- **Should `Design System: Kiloechi` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._