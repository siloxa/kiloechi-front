---
version: 1
slug: "client-src-pages-home-jsx"
primary_target: "client/src/pages/Home.jsx"
related_targets: ["client/src/pages/Menu.jsx","client/src/pages/Cart.jsx","client/src/pages/Checkout.jsx","client/src/pages/account/Account.jsx","client/src/pages/admin/AdminLayout.jsx"]
---

# Surface brief: Kiloechi site (home, menu, cart, checkout, account) + admin panel

Scope: whole customer site (Persuade: home, menu; Operate: cart, checkout, account, auth) and the admin panel (Operate). Audience: Iranian customers ordering fried chicken on phones; restaurant staff running orders. Action: add dishes and order; staff move orders through stages. Constraints: Persian RTL, Toman, red + yellow kept, real food photos and a logo will replace placeholders, nothing invented. Client feedback on the previous "Counter Ticket" world: busy and cheap-looking, disliked the slip/board concept, not modern, lifeless. Wanted: clean, trustworthy, modern, with professional animation and transitions.

## Direction contract

THESIS: Kiloechi presented the way premium products are launched: the food alone on a calm, bright stage, revealed by scroll-driven motion, with ordering one tap away everywhere. Refuses both the busy fast-food poster and the generic delivery-app card grid.

OWN-WORLD: Clean white and cool studio grey grounds, one confident brand-red block per page and red primary actions, yellow only as a small highlight (deal chips, focus), one dark cinematic stage for the hero dish. Vazirmatn throughout at heavy display weights and quiet text weights; large rounded media frames; soft, deep shadows; generous space.

STORY: The visitor reads one short promise, watches the hero dish expand to fill the screen as they scroll, browses featured dishes on a horizontal stage, sees today's deals, picks a category, adds a dish (it flies to the cart), checks out in a calm form, and follows a smooth live progress line.

FIRST VIEWPORT: White header (logo at inline-start, nav, cart with live count, account). Centred: a large heavy two-line headline revealed word by word, one line of copy, a red "سفارش آنلاین" button and a quiet "مشاهده منو" link. Below, a wide rounded photo frame of the hero dish that expands to full-bleed as the visitor scrolls.

FORM: Premium Product Stage, grounded direction chosen by the user from the safer-register lineup (my ranked candidate 1 of 3 in that lineup). seed:a9a174323fd12b06 (re-roll round 1, safer). Signature interaction: the scroll-scrubbed hero frame expansion plus the add-to-cart flight of the dish photo into the cart. Motion grammar: GSAP ScrollTrigger for scroll scenes, Motion (React) for page transitions, shared layouts and the cart, Lenis smooth scroll; all of it off under prefers-reduced-motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Real logo and real (ideally cut-out) food photos to replace the Unsplash starters.
