---
name: SleepyCare
description: A Beirut wipes shop that delivers across Lebanon and takes cash at the door.
colors:
  deep-teal: "#0f766e"
  deep-teal-hover: "#115e59"
  night-teal: "#134e4a"
  bright-teal: "#0d9488"
  mint-wash: "#f0fdfa"
  mint: "#ccfbf1"
  ink: "#111827"
  body-text: "#374151"
  muted-text: "#4b5563"
  hairline: "#d1d5db"
  page-mist: "#f9fafb"
  paper: "#ffffff"
  footer-night: "#111827"
  sticker-lilac: "#e9d5ff"
  sticker-pink: "#fbcfe8"
  sticker-sky: "#a5f3fc"
  alert-red: "#b91c1c"
typography:
  display:
    fontFamily: "Pacifico, cursive"
    fontSize: "4.5rem"
    fontWeight: 400
    lineHeight: 1.25
  headline:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
rounded:
  md: "8px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "64px"
components:
  button-primary:
    backgroundColor: "{colors.deep-teal}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.deep-teal-hover}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.deep-teal}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.xl}"
    padding: "24px"
  chip-category:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.night-teal}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  cta-band:
    backgroundColor: "{colors.night-teal}"
    textColor: "{colors.paper}"
---

# Design System: SleepyCare

## Overview

**Creative North Star: "The Friendly Neighbourhood Shop"**

SleepyCare is a small Beirut shop that happens to have a website: warm, local and practical. It sells wipes to parents and carers, delivers to the door anywhere in Lebanon, and takes cash on delivery. The site should feel like the shop counter: a friendly greeting, then straight to what you came for.

Personality lives on the front step, not in the aisles. The home page carries the playful parts: the Pacifico script headline ("wipe smarter, not harder."), the tilted pastel stickers that bob gently around it, and the full-bleed hand-and-wipes photo. Everywhere shoppers get something done (shop, product, cart, checkout, orders, account) and in the whole admin, the screens are calm: white cards on a misty grey page, deep-teal actions, plain Sofia Sans text, nothing moving.

Copy speaks the same way: warm, caring and plain, in the shop's own voice. It never invents numbers, reviews, certifications or claims. If a fact isn't known, the sentence goes.

**Key Characteristics:**
- One brand colour, a deep teal, used for actions, links and small accents.
- A script display face for the home and info page headings; Sofia Sans for everything else.
- Gently rounded white cards on a light grey page, with soft shadows.
- Playful stickers and motion on the home hero only, and always switched off for reduced motion.
- Lebanon-first details: +961 phone numbers, governorates, USD prices, cash on delivery.

## Colors

One deep teal does all the talking; everything else is white, misty grey and ink.

### Primary
- **Deep Teal** (`deep-teal`): every filled button, every text link, the cart badge, focus rings and active states. White text on it passes WCAG AA (5.5:1).
- **Deep Teal, pressed** (`deep-teal-hover`): hover and pressed state of filled buttons and links.
- **Night Teal** (`night-teal`): the closing call-to-action band and text on mint chips; the darkest brand surface.
- **Bright Teal** (`bright-teal`): decorative only (icons, the second line of the hero headline at display size, illustrations). Never a background for white text, never body-size text.
- **Mint Wash / Mint** (`mint-wash`, `mint`): quiet tints behind icons, category chips and selected rows.

### Neutral
- **Ink** (`ink`): headings and product names.
- **Body Text** (`body-text`): paragraphs, form labels, table text.
- **Muted Text** (`muted-text`): secondary lines (dates, hints, placeholders). The lightest grey allowed for text on white.
- **Hairline** (`hairline`): input borders and dividers.
- **Page Mist** (`page-mist`): page background behind cards; table headers.
- **Paper** (`paper`): cards, inputs, the navbar, dialogs.
- **Footer Night** (`footer-night`): the footer ground, with light grey text.

### Accent (home hero only)
- **Sticker Lilac, Pink and Sky** (`sticker-lilac`, `sticker-pink`, `sticker-sky`): fills for the hero stickers, each with a darker border and dark text of the same hue.

### Named Rules
**The One Teal Rule.** Teal means "you can act here". Don't use it for decoration that looks clickable, and don't add a second accent colour for actions.

**The Readable Teal Rule.** White text sits only on Deep Teal or darker. Bright Teal and anything lighter never carries white or small text.

**The No Yellow Rule.** No yellow highlights or hovers on teal; the old template's yellow-on-teal fails contrast and isn't SleepyCare.

## Typography

**Display Font:** Pacifico (with cursive)
**Body Font:** Sofia Sans (with system-ui, sans-serif)

**Character:** A cheerful hand-lettered script for one shout, paired with a friendly, slightly condensed sans that does all the real work.

### Hierarchy
- **Display** (Pacifico 400, 2.25rem on phones to 4.5rem on desktop, 1.25): the home hero headline, home section headings, the page titles of the about, FAQ, shipping and contact pages, and sticker lettering.
- **Headline** (Sofia Sans 700, 1.875rem, 1.2): page titles ("My orders", "Delivery & tax", "Products").
- **Title** (Sofia Sans 600, 1rem to 1.25rem, 1.5): card titles, product names, section headings inside a page.
- **Body** (Sofia Sans 400, 1rem, 1.5): paragraphs and form text; keep long text to about 65ch.
- **Label** (Sofia Sans 500, 0.875rem, 1.43): buttons in tight spots, badges, table headers, hints.

### Named Rules
**The Front Step Script Rule.** Pacifico lives on the front step: the home page headings and stickers, and the titles of the about, FAQ, shipping and contact pages. Never on shopping, checkout, account or admin screens, and never for body text, buttons or prices.

## Layout

Content sits in a centred column (max 80rem for shop grids, 48rem for account and checkout, 42rem for admin forms) with 16px side gutters on phones, 24px on tablets and 32px on desktop. Sections are separated by generous vertical space (about 64px on the home page, 24px between cards elsewhere).

The shop grid goes from one column on phones to two, three and four columns as the screen widens. Forms are single-column. The admin uses a fixed left sidebar on large screens and a slide-in menu with a floating menu button on phones; page content starts below that button (80px top padding).

Wide tables (admin orders, products, users) scroll sideways inside their own card; the page itself never scrolls sideways at any width from 360px up.

## Elevation & Depth

Mostly flat with soft lift. Cards and the navbar sit just above the page with small, diffuse shadows; dialogs and the cart drawer float higher over a dark scrim. Depth never carries meaning on its own.

### Shadow Vocabulary
- **Hairline lift** (`box-shadow: 0 1px 2px rgba(0,0,0,0.05)`): navbar, cards at rest.
- **Card hover** (`box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)`): product cards on hover.
- **Floating** (`box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25)`): dialogs, the cart drawer, the admin phone menu button.

## Shapes

Gently rounded everywhere, rounder as things get bigger: 8px for buttons and inputs, 12px for small panels, 16px for cards and dialogs, fully round for chips, badges, avatars and icon tiles. The hero stickers are the only tilted shapes (rotated about 6 to 12 degrees), with thick 4px borders. No sharp corners, no hard outlines except input hairlines.

## Components

### Buttons
Soft and dependable: clear teal blocks that are easy to hit and easy to read.
- **Shape:** gently rounded (8px).
- **Primary:** Deep Teal fill, white Sofia Sans 500 text, 8px by 16px padding (12px by 24px for large).
- **Hover / Focus:** darkens to Deep Teal pressed; keyboard focus shows a 2px teal ring. Disabled buttons fade to half opacity, and the reason is always written next to them.
- **Outline:** white with a 2px Deep Teal border and Deep Teal text; for the second choice next to a primary ("Learn more", "Keep shopping").
- **Danger:** red fill, only for destructive actions, always after a confirmation.

### Chips and badges
- **Category chip:** Mint ground, Night Teal text, fully round.
- **Stock badge:** a dark grey ground with white text for "Out of stock" (on the product photo); amber ground with dark amber text for "Only N left". Both pass AA.
- **Order status badge:** one tint per status (Received, Being prepared, On its way, Delivered, Cancelled), dark text on a light tint of the same hue.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Paper on Page Mist.
- **Shadow Strategy:** Hairline lift at rest; product cards lift on hover.
- **Internal Padding:** 24px (16px on phones for dense lists).

### Inputs / Fields
- **Style:** white, 1px Hairline border, 8px radius, 12px by 16px padding; an optional grey icon sits inside on the left.
- **Label:** always a visible label above the field, bound to it; placeholders are examples, never the label.
- **Focus:** 2px teal ring, border fades out.
- **Error:** red message under the field, the field marked invalid; the form never relies on a browser alert.

### Navigation
- **Navbar:** white bar with a hairline shadow, the SleepyCare wordmark in Deep Teal on the left, plain text links in the middle, cart (with a teal count badge) and account on the right. On phones the links fold into a menu that also holds My orders and My account.
- **Footer:** Footer Night ground, light grey links, the shop's real address, phone and email.

### Hero stickers (signature)
Four tilted pastel stickers around the hero headline, each saying one true, friendly thing about the product. They bob slowly, stop for reduced motion, and on phones move into the space above and below the headline so they never cover it.

### Closing band
A Night Teal band before the footer on the home, about, FAQ, shipping and contact pages only, with one short invitation to shop and the shop's phone number. White text, a white primary button with Deep Teal text. No numbers or claims.

## Do's and Don'ts

### Do:
- **Do** use Deep Teal for every filled button and text link, and keep white text off anything lighter.
- **Do** give every input a visible label bound to it, and every icon-only button a name ("Edit Sensitive 80 Wipes", "Open menu").
- **Do** say why a button is disabled or a form won't send, right where the shopper is looking.
- **Do** write prices in USD with two decimals, phone numbers in +961 form, and addresses with a governorate.
- **Do** keep the shop's own facts only: Beirut (Tariq el Jdideh), +961 78 749 190, sleepycare.lb@gmail.com, cash on delivery, delivery across Lebanon.
- **Do** stop every looping animation when the visitor asks for reduced motion.

### Don't:
- **Don't** invent stats, reviews, testimonials, certifications or claims ("10K+ happy customers", "dermatologically tested", "EPA", "biodegradable") unless the owner has confirmed them.
- **Don't** mention US shipping, US time zones or anything that isn't Lebanon.
- **Don't** put the closing band, stickers or other marketing on checkout, orders, account or admin screens.
- **Don't** use yellow, gradients or glows on teal.
- **Don't** use Pacifico on shopping, checkout, account or admin screens, or for anything a shopper needs to read quickly.
