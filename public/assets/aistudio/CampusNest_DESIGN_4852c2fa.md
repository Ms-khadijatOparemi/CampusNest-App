# CampusNest Design Specification

Mobile-first web app for Nigerian students to find verified off-campus rooms, and for agents or landlords to list them. This file describes the look, feel and behaviour of the current prototype so a designer or an AI builder can reproduce it.

**Tagline:** Find. Verify. Move In.
**Personality:** Trustworthy first, playful second. Gen Z energy comes from colour, stickers and motion. Content stays plain and clear.

---

## 1. Principles

1. **Trust first.** Show the "Verified" tag before anything else on a listing.
2. **Never hide a cost.** Show the full move-in total. Show the inspection fee separately and say it is one-time.
3. **Mobile and WhatsApp first.** Call and WhatsApp are one tap away. Design at 360 px wide, then scale up.
4. **Pop, not noise.** Playful elements sit behind or around the content, never on top of it.
5. **Guide every field.** Each text input has a placeholder and one line of guidance underneath.

---

## 2. Colour

### Light theme (palette 1)

| Token | Hex | Use |
| --- | --- | --- |
| `--g1` / `--ln` | `#800020` | Primary, borders, hard shadows, gradient start |
| `--acc` | `#992C3D` | Links, accents |
| `--g2` | `#B05898` | Gradient end |
| (doodle) | `#B683C7` | Background doodles |
| `--pop` | `#E0B0FF` | Tags, focus ring, active nav, thumbnail backdrop |
| `--bg` / `--bg2` | `#FBF1FF` / `#F0D9FF` | Page gradient, 160 degrees, fixed |
| `--card` | `rgba(255,255,255,.86)` | Cards, inputs, nav (with 8 px backdrop blur) |
| `--tx` | `#3A0A16` | Body text |
| `--mut` | `#7D4D5E` | Helper text, captions |

### Dark theme (palette 2)

| Token | Hex | Use |
| --- | --- | --- |
| `--bg` / `--bg2` | `#1E0508` / `#2A0A1C` | Page gradient |
| `--card` | `rgba(94,20,20,.55)` | Cards (built on `#5E1414`) |
| `--g1` / `--g2` | `#5E1414` / `#420CDC` | Button gradient |
| `--pop` | `#420CDC` | Tags, focus ring, active nav |
| `--ln` / `--acc` | `#DFAFA4` | Borders, shadows, links |
| `--tx` | `#F4D3CA` | Body text |
| `--mut` | `#AD8786` | Helper text |
| (doodles) | `#DFAFA4`, `#AD8786`, `#F4D3CA`, `#B683C7`, `#7A52F0` | Background |

Follow the device setting by default. A header button (🌗) toggles the theme manually. Text on gradient buttons is always white.

---

## 3. Typography

System font stack: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Weights stay light: regular for reading, 600 only for headings and labels. No 800 weights in the UI.

| Role | Size | Weight |
| --- | --- | --- |
| Screen title (h1) | 22 px | 600 |
| Card title (h3) | 16 px | 600 |
| Body | 14 px | 400 |
| Field label | 14 px | 600 |
| Input text | 16 px | 400 (16 px stops iOS zoom) |
| Helper text, captions | 13 px | 400, muted |
| Chip | 14 px | 500 |
| Button | 16 px | 600 |
| Tag | 12 px | 600 |
| Bottom nav label | 11 px | 500 |
| Logo | 20 px | 600, gradient text from `--g1` to `--g2` |

Prices: 16 px, 600. Total to move in: 16 px, 600, on its own bold row.

---

## 4. Layout, shape and depth

- **Page:** centred column, max width 760 px, 16 px side padding, 110 px bottom padding for the nav.
- **Spacing:** 4, 8, 12, 14, 16, 28 px steps. Cards have 16 px padding and 14 px bottom margin.
- **Radii:** cards 22 px, buttons 16 px, inputs 14 px, photo cards 12 px, chips and tags pill-shaped.
- **Borders:** 2 px solid `--ln` on cards, chips, buttons and inputs. Photo-upload cards use 1 px.
- **Sticker shadow:** cards `4px 4px 0 var(--ln)`, buttons `3px 3px 0 var(--ln)`. On press a button moves 3 px down and right and its shadow goes to 0.
- **Listing grid:** `repeat(auto-fill, minmax(260px, 1fr))`, 14 px gap. One column on phones, two or three on tablets and desktop.
- **Safe areas:** pad the page and the bottom nav with `env(safe-area-inset-*)`. Viewport uses `viewport-fit=cover`.

---

## 5. Animated doodle wallpaper

A fixed layer behind all content, like a chat wallpaper. Pointer events off. Opacity 0.30 in light and 0.38 in dark.

**Doodle set** (100 by 70 line illustrations: 3 px round stroke, 25 to 30% fill of the same colour):

| Name | Drawing |
| --- | --- |
| `reader` | Student sitting, reading a book |
| `bed` | Student asleep under a blanket, with "zz" |
| `couch` | Student lying on a couch, knees up |
| `legs` | Student lying on the floor, legs up the wall, reading |
| `house` | Building with a "for rent" sign |
| `cap`, `heart`, `spark`, `key` | Small pop stickers |

**Placement:** a grid of 3 columns under 700 px wide, 7 columns above. Cells alternate in a checkerboard: figures (78% of cell width) and pop stickers (32% of cell width). Each item gets a random 0 to 10% jitter, a rotation between -10 and +10 degrees, and a colour from the five doodle tokens in turn. Rebuild on resize.

**Motion:** `bob` (lift 12 px with a rotation swing, 6 s), `sway` (9 px sideways, 7 s) and `pulse` (scale to 1.2, 4 s). Durations vary between 5 and 9 s with a random negative delay so items never move in sync. All animation stops when the person prefers reduced motion.

---

## 6. Components

| Component | Spec |
| --- | --- |
| **Card** | Translucent `--card`, 2 px border, sticker shadow, 22 px radius. Listing cards lift 4 px and tilt slightly on hover. |
| **Hero sticker** | A larger doodle (132 px) beside the screen title on sign-up, provider sign-up and rental confirmation. It bobs. A small speech-bubble tag sits near the title, tilted -3 degrees. |
| **Field** | Bold label, input below, optional helper line in muted 13 px. Focus: 4 px `--pop` ring. |
| **Chip** | Pill, 2 px border. Hover lifts and tilts. Selected: gradient fill, white text, scale 1.05. Single-select groups act like radio buttons. |
| **Tag** | Small pill with `--pop` fill. Examples: ✔ Verified, ✔ Live, ⏳ Awaiting verification, 🆕 New. |
| **Button** | Full-width, 16 px radius, gradient fill. Secondary button uses the card fill and text colour. |
| **Link button** | Underlined, accent colour, 14 px 600. Used for back and low-priority actions. |
| **Price row** | Label left, value right, dashed 2 px divider. Total row has no divider and is larger. |
| **Stepper** | Three bars, filled up to the current step, with "Step 1 of 3: Details" beneath. |
| **Photo-upload card** | 1 px border, 12 px radius. Title and a "Required · 2 photos" line on the left, an Add photos button on the right. Below: 56 px square slots. A filled slot shows the thumbnail (tap to remove). An empty slot has a dashed border and a plus. |
| **Checkbox row** | 20 px checkbox with accent colour, label at 14 px regular. Two columns on phones. |
| **Bottom nav** | Fixed, blurred card background, 2 px top border. Three items with an emoji icon above an 11 px label. Active item gets a `--pop` pill with an outline. |
| **Toast** | Pill at the bottom, 96 px above the nav. Slides up, stays 2.6 s. |
| **Confetti** | 22 emoji (🎉 ✨ 💜 🏠 🎓 ⭐) burst upward for 1.4 s. Fires on sign-up, enquiry sent, rental confirmed, listing submitted. |

---

## 7. Screens

Ids match the wireframes.

### Student flow

| Id | Screen | Key content |
| --- | --- | --- |
| S1 | Create account | Hero sticker, name, phone, email, password, create button, provider link |
| S2 | Preferences | Institution, area, min and max rent per year, room type chips, must-have chips |
| S3 | Search verified listings | Room-type filter chips, result count, listing cards (illustration, ✔ Verified tag, title, area and walk time, rent, inspection fee) |
| S4 | Property details and pricing | Tags for facilities, full price breakdown, move-in total, inspection fee, provider name, contact button |
| S5 | Contact and inspection | Call and WhatsApp buttons, preferred day and time side by side, message, inspection fee, send enquiry |
| S6 | Confirm rental and feedback | "Did you take this room?" chips, service fee note, 1 to 5 accuracy rating, comment, confirm |

### Provider flow

| Id | Screen | Key content |
| --- | --- | --- |
| A1 | Register as provider | Agent or landlord chips, name, phone, email, password, ID upload |
| A2 | My properties | Live, verifying and enquiry counts, status filter chips, property cards, add property |
| A3 | Add property: details | Stepper, photo and video cards, title, type, address, nearest institution, walk time, rooms, facilities |
| A4 | Add property: cost breakdown | Rent with period chips, four move-in fees, inspection fee, live total |
| A5 | Review and submit | Listing preview as students see it, two confirmations, submit for verification |
| A6 | Enquiries and confirm rental | Status filter chips, enquiry cards, call and WhatsApp, confirm rental or not rented |

**Photo cards on A3:** Living area, Bedroom (with "Add another bedroom"), Bathroom, Compound, Kitchen (optional), plus a Walkthrough video card with the route "Main entrance → Compound → Inside the apartment". Progress counts four required photo areas plus the video: "0 of 5 required items added".

---

## 8. Content and behaviour rules

- **Total to move in** = rent + agency + agreement + caution + service charge. The **inspection fee** is shown separately and described as one-time, paid before the viewing.
- **Institutions:** LASU, YabaTech, Unilag, and "Other institutions coming" (disabled).
- **Currency:** ₦ with thousands separators (en-NG), no decimals.
- **Inspection request:** preferred day (date picker) and preferred time (Morning, Afternoon, Evening) sit side by side.
- **Voice:** short, friendly, plain English. Emoji only in tags, nav, toasts and chips.
- **Guidance text:** every typed field has a placeholder, and a helper line telling the person what to write (for example, "Write the street first, then the area. Students search by these.").
- **Empty values:** cost fields start blank with placeholders, and totals show ₦0.

---

## 9. Accessibility

- Keep text contrast at WCAG AA or better in both themes. Check text on gradient buttons and tags.
- Inputs are 16 px or larger. Tap targets are at least 44 px high.
- Decorative doodles are hidden from assistive technology. Thumbnails have remove labels.
- Respect `prefers-reduced-motion`: no doodle motion, no hover tilt, no confetti travel.

---

## 10. Open decisions

1. **Brand colour.** The app uses burgundy and orchid. The persona sheet, feature sheet and pitch deck use dark green, magenta and yellow. Pick one palette, or define green as the brand colour and burgundy as the app theme.
2. **Service fee.** The ₦3,000 charged after a successful rental is a placeholder and is not in the capstone documents.
3. **Real photography.** Replace listing illustrations with provider photos once uploads are connected to storage.
