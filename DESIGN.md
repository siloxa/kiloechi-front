---
name: Kiloechi
description: Crispy fried chicken on a calm, bright product stage. Persian, right-to-left, red and yellow, clean and trustworthy.
colors:
  red: "#e3141b"
  red-press: "#c10f15"
  red-soft: "#fdecec"
  yellow: "#ffc72c"
  yellow-soft: "#fff4d6"
  ink: "#111114"
  ink-2: "#4a4a52"
  ink-3: "#6e6e76"
  line: "#e6e6ea"
  bg: "#ffffff"
  stage: "#f4f4f6"
  dark: "#0e0e10"
  dark-2: "#1c1c20"
  on-dark-2: "#a8a8b0"
  ok: "#138a45"
  error: "#c4141a"
  shadow: "rgba(17, 17, 20, 0.22)"
  shadow-soft: "rgba(17, 17, 20, 0.1)"
  scrim: "rgba(14, 14, 16, 0.5)"
  photo-shade: "rgba(14, 14, 16, 0.7)"
  photo-shade-deep: "rgba(14, 14, 16, 0.78)"
  ok-soft: "#e6f5ec"
  warn-ink: "#8a5a00"
typography:
  display:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "6rem"
    fontWeight: 900
    lineHeight: 1.1
  page:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "4rem"
    fontWeight: 900
    lineHeight: 1.2
  heading:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "2.8rem"
    fontWeight: 900
    lineHeight: 1.25
  title:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "1.4rem"
    fontWeight: 800
    lineHeight: 1.45
  logo:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 900
    lineHeight: 1.2
  lead:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 500
    lineHeight: 1.75
  mark:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 900
    lineHeight: 1
  body:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  small:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.65
  caption:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    lineHeight: 1.5
  stat:
    fontFamily: "Vazirmatn, system-ui, sans-serif"
    fontSize: "1.8rem"
    fontWeight: 900
    lineHeight: 1.2
rounded:
  hair: "2px"
  xs: "6px"
  sm: "12px"
  md: "20px"
  lg: "28px"
  pill: "999px"
spacing:
  tap: "44px"
  header: "72px"
  max: "1280px"
components:
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    height: "{spacing.tap}"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    height: "{spacing.tap}"
  button-ghost:
    backgroundColor: "{colors.stage}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "{spacing.tap}"
  button-light:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "{spacing.tap}"
  add-button:
    backgroundColor: "{colors.red}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    size: "{spacing.tap}"
  stepper:
    backgroundColor: "{colors.stage}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  product-tile:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  deal-chip:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
  cart-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    height: "{spacing.tap}"
  deals-block:
    backgroundColor: "{colors.red}"
    textColor: "{colors.bg}"
    rounded: "{rounded.lg}"
  dark-stage:
    backgroundColor: "{colors.dark}"
    textColor: "{colors.bg}"
  card:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  badge-live:
    backgroundColor: "{colors.yellow-soft}"
    textColor: "{colors.warn-ink}"
    rounded: "{rounded.pill}"
  badge-done:
    backgroundColor: "{colors.ok-soft}"
    textColor: "{colors.ok}"
    rounded: "{rounded.pill}"
---

# Design System: Kiloechi — Premium Product Stage

## Overview

**North star: "Premium Product Stage" (صحنهٔ محصول پریمیوم).** The food is the hero and it stands alone on a calm, bright stage, the way a premium product launch presents one object at a time. The owner's client rejected the previous "Counter Ticket" design as busy, cheap-looking, not modern and lifeless; they asked to keep red and yellow and for the site to feel **clean and trustworthy** (تمیز و قابل‌اعتماد). Everything here answers that brief.

The world is white and cool studio grey. Each page carries **one** confident red block, yellow appears only as a small highlight (discount chips, the cart count, focus rings), and each page has at most **one** dark cinematic stage. A single typeface, Vazirmatn, does all the work from a 900-weight display headline to captions, so the page reads as one calm voice.

Motion is what makes the stage feel alive, not ornament: the hero photo frame opens to full-bleed as you scroll, the featured dishes slide sideways under a pinned stage, a tapped dish flies into the cart, and pages cross-fade. Motion carries cause and effect; it never loops for attention, and all of it is off under `prefers-reduced-motion`.

The site is Persian, right-to-left, priced in Toman, for a real restaurant. Nothing is invented: no testimonials, ratings, branch counts or delivery-time promises.

## Colors

### Primary
- **Red** `#e3141b`: the one brand action colour. Primary buttons, the add (+) button, the single red block per page (the deals section on the home page), the active nav underline and the accent half of the hero headline. Pressed and hover: **Red press** `#c10f15`. **Red soft** `#fdecec` is a quiet tint for error and remove states.

### Secondary
- **Yellow** `#ffc72c`: a highlight, never a surface. Discount chips, the cart count, the steps rail on the dark stage, focus rings and text selection. **Yellow soft** `#fff4d6` backs the "in progress" order badge.

### Neutral
- **Background** `#ffffff` and **Stage** `#f4f4f6`: the two grounds. The stage grey frames sections, inputs, ghost buttons and the footer; it is cool, never cream.
- **Ink** `#111114`, **Ink 2** `#4a4a52`, **Ink 3** `#6e6e76`: text from headline to muted caption. All meet WCAG AA on both grounds.
- **Line** `#e6e6ea`: hairlines and tile outlines.
- **Dark** `#0e0e10` and **Dark 2** `#1c1c20`: the one dark stage per page (order tracking on home, the live order in the account) and the admin sidebar. **On dark 2** `#a8a8b0` is secondary text there.
- **Photo shade** (`rgba(14,14,16,.7)` and `.78`): the gradient that keeps white text readable over photographs (hero overlay, category tiles). **Scrim** `rgba(14,14,16,.5)` sits behind the drawer and the quick view.
- Status: **OK** `#138a45` on **OK soft** `#e6f5ec`, **Error** `#c4141a`, **Warn ink** `#8a5a00` on yellow soft.

## Typography

One family, **Vazirmatn** (variable, 300–900, loaded from Google Fonts), for the whole site. Contrast comes from weight and size, never from a second display face.

### Hierarchy
- **Display** `clamp(2.6rem, 6.6vw, 6rem)` / 900: the hero headline only, split into words that rise in one by one.
- **Page** `clamp(2.4rem, 6vw, 4rem)` / 900: the 404 page and other one-line page statements.
- **Heading** `clamp(1.8rem, 3.4vw, 2.8rem)` / 900: section and page titles.
- **Title** `1.4rem` / 800: dish names in the featured stage, card titles, category labels.
- **Lead** `1.15rem` / 500: the paragraph under a heading, dish names on tiles.
- **Body** `1rem` / 400, line-height 1.75 (Persian needs the extra leading).
- **Small** `0.9rem` and **Caption** `0.8rem` / 700: descriptions, units ("تومان"), chips.
- **Stat** `1.8rem` / 900: admin dashboard numbers.
- Prices use tabular numerals. Persian digits throughout.

## Layout

- A centred container, `max 1280px`, with a fluid gutter `clamp(16px, 4vw, 48px)`.
- The first viewport is centred and calm: headline, one lead sentence, one red button and one text link, then the framed hero photo below. No split hero, no stats.
- Sections breathe with generous vertical padding; the featured stage is the only horizontal scroller.
- Phones (≤ 640px): the pinned scenes switch off, the featured stage becomes a native swipe carousel with snap, product tiles go two-up, categories two-up, and a floating dark cart bar shows the count and total. The header search moves into the menu.
- Small phones (≤ 400px): the account button becomes an icon, and cart lines put quantity and remove under the dish name. Everything is checked from **320px** up.
- The rule for every page: no sideways scrolling (only the featured carousel and the menu filter pills scroll by design), tap targets at least 40px, numbers never break mid-figure.
- Logical CSS properties only (`inset-inline`, `margin-inline`, `padding-block`) so RTL is native.

## Elevation & Depth

Depth is soft and physical: long, low-opacity shadows (`0 30px 60px -30px` lift, `0 10px 30px -18px` soft) instead of borders where an object floats (the drawer, the quick view, a hovered tile). Resting tiles use a 1px line ring. No hard offset shadows, no glass, no blur as decoration.

## Shapes

Generous, friendly radii on a fixed scale: **12px** (inputs, small media, lines), **20px** (tiles and cards), **28px** (dialogs, the hero frame at rest, the deals block), **pill** (every button, chip and the cart). 2px and 6px are reserved for hairline indicators (the nav underline, the steps rail).

## Components

### Buttons
Pills, 44px minimum height. **Primary** (red, white text) for the one main action in a view; **Dark** (ink) for secondary emphasis; **Ghost** (stage grey) for tertiary; **Light** (white) on red or on photography. Hover darkens or lifts slightly; active scales down a touch. Text links carry a chevron that nudges on hover.

### Header
Sticky, opaque white, 72px (64px on phones). Logo (red rounded-square "K" mark plus wordmark with a red dot), nav with a red underline that glides between items (shared layout), a search pill, the dark **cart button** with a yellow count (also the fly-to-cart target), and the account link.

### Hero stage
The headline block, then a tall scroll stage where a photo sits inside a rounded inset frame. Scrolling opens the frame to full-bleed while the photo settles from 118% to 100% and a dark shade fades in under the overlay line "ترد بیرون، آبدار درون." with a light button. This is pin 1 of the page's 2.

### Featured stage
Pin 2: a pinned section whose row of large dish cards travels sideways with scroll (desktop and tablet). On phones it is a swipe carousel.

### Product tile
White, 20px radius, photo on top (zooms on hover, opens the quick view), dish name, description, price and the add control. A yellow **deal chip** sits on the photo when a discount is live; the old price is struck through in red.

### Add control
A red round (+) button. Tapping it flies the dish photo into the header cart, bumps the count, then turns into a **stepper** (−, count, +; a trash icon at quantity 1).

### Quick view
A dialog with the dish photo shared from the tile (it morphs into place), details, price and the add control. Escape and the backdrop close it.

### Cart drawer
Slides in from the inline-end side over a scrim; lines animate in and out; totals, "continue to checkout" (primary) and "view cart". Page scrolling pauses while it is open. On phones, a floating dark **cart bar** shows the count and total.

### Deals block
The page's single red block: rounded 28px, white heading, white product tiles.

### Dark stage
Order tracking explained: a pay-at-the-door card ("the courier brings a card reader") and a vertical yellow rail that fills as you scroll past the five real order statuses.

### Payment note
Checkout has no payment choice: there is only one way to pay. A stage-grey note with a white card-reader icon (red stroke) says the courier brings a card reader and the customer pays at the door.

### Notifications
A stage-grey bell in the header carries a red unread count and opens a white panel of messages. Unread rows are tinted yellow soft; success icons are OK green and errors are error red. New messages while browsing slide in as toasts under the header and leave after 8 seconds.

### Order progress and badges
Account and admin use the same status vocabulary: a progress bar with labelled steps, and pill badges (live: yellow soft; done: OK soft; cancelled: stage grey).

### Admin
An "Operate" surface: dark sidebar with a white active pill and a red open-orders count, white stat cards, a grey kanban rail of white order tickets, clean tables and segmented filters. Clarity first; no decorative motion.

Responsive behaviour:
- **≥ 1024px:** the sidebar sits beside the workspace.
- **< 1024px:** the sidebar is a drawer from the right over a scrim. It closes on tap-outside, Escape and navigation. A sticky top bar shows the logo and the page name; page headings that only repeat it are visually hidden.
- **≤ 640px:** a bottom tab bar (داشبورد، سفارش‌ها with the open count، محصولات، مشتریان، بیشتر) gives one-tap access; "بیشتر" opens the drawer.
- **Layout by real space (container queries):**
  - Stats run 6 across, 3×2 or 2×3, so there's never an orphan card.
  - The order board shows 4 columns, 2×2, or one stage at a time with 2×2 stage tabs.
  - Tables become labelled cards when their own box is narrow: 640px, or 920px for many-column tables.
- **Product form:** a save bar pinned to the bottom of the screen.

## Do's and Don'ts

### Do:
- Let one dish photograph carry each moment; give it space.
- Keep exactly one red block and at most one dark stage per page.
- Use yellow only as a highlight: chips, counts, focus, the steps rail.
- Use motion to explain cause and effect (scroll reveals the food, add sends it to the cart), and turn it all off under reduced motion while keeping colour feedback.
- Keep GSAP scenes to two pins per page, small offsets (≤ 24px) and short staggers (≤ 8 items); refresh ScrollTrigger after images load.
- Show only facts the restaurant has entered (Admin → Restaurant info). Replace the Unsplash starter photos with the restaurant's own.

### Don't:
- Don't bring back the slip, board, stamp or LED-ticket ideas, or any second display face.
- Don't use emoji or glyph icons, gradient text, glass, kickers/eyebrows above headings, side-stripe cards or hard offset shadows.
- Don't use overshooting "spring" easings or looping attention animations.
- Don't invent testimonials, ratings, delivery times, branch counts or awards.
- Don't use physical `left`/`right` properties; the site is RTL.
