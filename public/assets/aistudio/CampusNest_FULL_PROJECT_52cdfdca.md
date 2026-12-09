# CampusNest: Full Project Brief for AI Builders

Everything needed to rebuild the CampusNest MVP exactly: product context, user flow, design system, colours, copy, data, behaviour and a complete reference source.

## How to use this file

1. Rebuild the app as a **single mobile-first, responsive HTML page** (HTML, CSS and JavaScript in one file, no external images, no browser storage, no frameworks required).
2. Follow Parts 1 to 5 for intent, flow, design and behaviour.
3. **Part 6 (reference source) is the single source of truth.** If anything in the text differs from the source, the source wins. Reproduce its markup, copy, colours, spacing and animation exactly. Do not restyle, rename screens or add features.
4. Keep the same screen ids (`s1` to `s6`, `a1` to `a6`), the same palette tokens and the same doodle wallpaper.

---

# Part 1. Product context

**Product:** CampusNest, a student-focused accommodation discovery and verification platform. Tagline: *Find. Verify. Move In.*

**Problem:** Finding suitable, affordable and trustworthy off-campus accommodation is a major challenge for Nigerian university and polytechnic students. They face limited verified listings, unreliable property information, inflated agent fees, and difficulty inspecting properties from another location. Today they rely on referrals, WhatsApp groups, social media, local agents, physical visits and general listing sites, none of which offer student-focused verification.

**Research (25 respondents):** 56% (14 of 25) rated their search frustration 5 out of 5. Key themes: trust deficit, affordability, information gaps, reliance on informal channels. Decision: the problem is worth solving. Still to validate: willingness to use CampusNest, to pay a fee, and providers' willingness to participate.

**Vision:** For students who need reliable, affordable off-campus accommodation, CampusNest is a student-focused discovery and verification platform that offers verified listings, transparent pricing and reliable information, unlike informal referrals and general listing sites.

**Core value:** Trust (verified listings), Transparency (clear pricing and costs), Convenience (easier discovery and comparison), Confidence (reliable information).

## Personas

| Persona | Type | Summary |
| --- | --- | --- |
| Seun, fresher | Primary | Newly admitted, unfamiliar with the area. Needs affordable, safe accommodation near campus. Relies on parents, referrals and agents. Fears fake agents. |
| Adejoke, final-year or returning student | Primary | Wants a better place at a fair price without stress. Has dealt with agents. Values accurate information, itemised costs and comparison. |
| Mr. Tunde, property owner or agent | Secondary | Wants to reach genuine student tenants. Pain points: irrelevant enquiries, low visibility, tenant trust issues. |

## MVP scope (MoSCoW)

- **Must have:** registration and login, student profile, property listings, search and filters, property details, verified listings, price breakdown, enquiry and contact, property submission, admin dashboard.
- **Should have:** favourites, property comparison, inspection scheduling, map view, provider dashboard, report listing, customer support.
- **Could have:** reviews and ratings, notifications, personalised recommendations, in-app messaging.
- **Won't have (MVP):** online rent payments, AI recommendations, automated valuation, virtual tours, automated background checks, multi-institution integrations.

The prototype also shows some Should-have screens (inspection request, provider listings dashboard) and a rental confirmation and feedback screen, so the whole journey can be demonstrated.

**Success metrics (proposed pilot targets, first 8 weeks, one institution):** 300 registered students; 40 verified properties; 60% of students complete a search; 100 enquiries; 30% search-to-enquiry conversion; 4.0 out of 5 average listing-accuracy rating. These targets are estimates, not research findings.

---

# Part 2. User flow

**Navigation:** hash routing (`#s1`, `#a3`, and so on). Default screen is `s1`. One screen is visible at a time. Changing screen scrolls to the top. The bottom nav depends on the role: ids starting with `s` show the student nav, ids starting with `a` show the provider nav.

| Role | Nav items (emoji, label, target) |
| --- | --- |
| Student | 🔍 Search `s3`, 🎯 Prefs `s2`, 👤 Account `s1` |
| Provider | 🏘️ Listings `a2`, 💬 Enquiries `a6`, ➕ Add `a3` |

## Student flow

`s1` Create account → `s2` Preferences → `s3` Search verified listings → tap a card → `s4` Property details and pricing → Contact provider → `s5` Arrange an inspection → Send enquiry → back to `s3`. From `s4`, the link "I took this room" opens `s6` Confirm rental and feedback → Confirm rental → `s3`. `s1` also has a link "I am an agent or landlord" to `a1`.

## Provider flow

`a1` Register as provider → `a2` My properties → Add property → `a3` Details (step 1) → `a4` Cost breakdown (step 2) → `a5` Review and submit (step 3) → Submit → `a2`. `a2` and the nav also reach `a6` Enquiries, where a provider can confirm a rental. `a1` has a link back to `s1`.

## Feedback moments

| Action | Toast | Confetti | Next |
| --- | --- | --- | --- |
| Create student account | Welcome to CampusNest! 🎓 | Yes | `s2` |
| Create provider account | Account created 🔑 | No | `a2` |
| Send enquiry | Enquiry sent! Expect a call soon 📞 | Yes | `s3` |
| Confirm rental (student) | Rental confirmed! Welcome home 🏡 | Yes | `s3` |
| Confirm rental (provider) | Marked as rented 🎉 We will follow up | Yes | stay |
| Not rented | Noted, thanks 💪 | No | stay |
| Submit listing | Submitted! We will visit to verify 🔎 | Yes | `a2` |
| Save draft | Draft saved ✏️ | No | stay |

---

# Part 3. Design system

Mobile-first web app for Nigerian students to find verified off-campus rooms, and for agents or landlords to list them. This file describes the look, feel and behaviour of the current prototype so a designer or an AI builder can reproduce it.

**Tagline:** Find. Verify. Move In.
**Personality:** Trustworthy first, playful second. Gen Z energy comes from colour, stickers and motion. Content stays plain and clear.

---

### 1. Principles

1. **Trust first.** Show the "Verified" tag before anything else on a listing.
2. **Never hide a cost.** Show the full move-in total. Show the inspection fee separately and say it is one-time.
3. **Mobile and WhatsApp first.** Call and WhatsApp are one tap away. Design at 360 px wide, then scale up.
4. **Pop, not noise.** Playful elements sit behind or around the content, never on top of it.
5. **Guide every field.** Each text input has a placeholder and one line of guidance underneath.

---

### 2. Colour

#### Light theme (palette 1)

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

#### Dark theme (palette 2)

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

### 3. Typography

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

### 4. Layout, shape and depth

- **Page:** centred column, max width 760 px, 16 px side padding, 110 px bottom padding for the nav.
- **Spacing:** 4, 8, 12, 14, 16, 28 px steps. Cards have 16 px padding and 14 px bottom margin.
- **Radii:** cards 22 px, buttons 16 px, inputs 14 px, photo cards 12 px, chips and tags pill-shaped.
- **Borders:** 2 px solid `--ln` on cards, chips, buttons and inputs. Photo-upload cards use 1 px.
- **Sticker shadow:** cards `4px 4px 0 var(--ln)`, buttons `3px 3px 0 var(--ln)`. On press a button moves 3 px down and right and its shadow goes to 0.
- **Listing grid:** `repeat(auto-fill, minmax(260px, 1fr))`, 14 px gap. One column on phones, two or three on tablets and desktop.
- **Safe areas:** pad the page and the bottom nav with `env(safe-area-inset-*)`. Viewport uses `viewport-fit=cover`.

---

### 5. Animated doodle wallpaper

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

### 6. Components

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

### 7. Screens

Ids match the wireframes.

#### Student flow

| Id | Screen | Key content |
| --- | --- | --- |
| S1 | Create account | Hero sticker, name, phone, email, password, create button, provider link |
| S2 | Preferences | Institution, area, min and max rent per year, room type chips, must-have chips |
| S3 | Search verified listings | Room-type filter chips, result count, listing cards (illustration, ✔ Verified tag, title, area and walk time, rent, inspection fee) |
| S4 | Property details and pricing | Tags for facilities, full price breakdown, move-in total, inspection fee, provider name, contact button |
| S5 | Contact and inspection | Call and WhatsApp buttons, preferred day and time side by side, message, inspection fee, send enquiry |
| S6 | Confirm rental and feedback | "Did you take this room?" chips, service fee note, 1 to 5 accuracy rating, comment, confirm |

#### Provider flow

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

### 8. Content and behaviour rules

- **Total to move in** = rent + agency + agreement + caution + service charge. The **inspection fee** is shown separately and described as one-time, paid before the viewing.
- **Institutions:** LASU, YabaTech, Unilag, and "Other institutions coming" (disabled).
- **Currency:** ₦ with thousands separators (en-NG), no decimals.
- **Inspection request:** preferred day (date picker) and preferred time (Morning, Afternoon, Evening) sit side by side.
- **Voice:** short, friendly, plain English. Emoji only in tags, nav, toasts and chips.
- **Guidance text:** every typed field has a placeholder, and a helper line telling the person what to write (for example, "Write the street first, then the area. Students search by these.").
- **Empty values:** cost fields start blank with placeholders, and totals show ₦0.

---

### 9. Accessibility

- Keep text contrast at WCAG AA or better in both themes. Check text on gradient buttons and tags.
- Inputs are 16 px or larger. Tap targets are at least 44 px high.
- Decorative doodles are hidden from assistive technology. Thumbnails have remove labels.
- Respect `prefers-reduced-motion`: no doodle motion, no hover tilt, no confetti travel.

---

### 10. Open decisions

1. **Brand colour.** The app uses burgundy and orchid. The persona sheet, feature sheet and pitch deck use dark green, magenta and yellow. Pick one palette, or define green as the brand colour and burgundy as the app theme.
2. **Service fee.** The ₦3,000 charged after a successful rental is a placeholder and is not in the capstone documents.
3. **Real photography.** Replace listing illustrations with provider photos once uploads are connected to storage.


---

# Part 4. Sample data and logic

**Listings (student search and details):**

| # | Title | Area line | Type | Rent / year | Agency | Agreement | Caution | Service | Inspection | Illustration | Facilities | Provider |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Sunrise Self-Contain | Ridge Street · 6 min to campus | Self-contain | 320,000 | 60,000 | 30,000 | 40,000 | 10,000 | 3,000 | bed | Water supply, Security, Own bathroom, Kitchen | Mrs. Adeyemi |
| 1 | Lilac Lodge Single Room | Market Road · 9 min to campus | Single room | 210,000 | 30,000 | 20,000 | 25,000 | 5,000 | 2,000 | reader | Water supply, Steady power, Security | Mr. Okafor |
| 2 | Cozy Room and Parlour | Garden Close · 12 min to campus | Room and parlour | 450,000 | 70,000 | 40,000 | 50,000 | 15,000 | 4,000 | couch | Water supply, Steady power, Kitchen, Own bathroom | Mrs. Bello |
| 3 | Campus View Flat | Hilltop Avenue · 4 min to campus | Flat | 700,000 | 100,000 | 50,000 | 70,000 | 20,000 | 5,000 | house | Water supply, Steady power, Security, Fenced compound | Mr. Danjuma |

**Provider properties (`a2`):** listings 0 and 1 are "Live", listing 2 is "Awaiting verification". Counts shown: 2 Live, 1 Verifying, 3 Enquiries. Status chips filter the cards (All, Live, Pending, Rented).

**Enquiries (`a6`):** Tolu A. (New, "Message: Hi, is this still available?"), Chidi N. (Inspection set, "Inspection: Saturday, afternoon"), Amina K. (Inspection done, "Did this student take the room?", with Confirm rental and Not rented buttons). Chips filter: All, New, Inspection set, Rented.

**Logic**

- Total to move in = rent + agency + agreement + caution + service charge. The inspection fee is never added to it.
- Search chips filter listings by type (All, Self-contain, Single room, Room and parlour, Flat). The count text reads "N verified listings".
- On `a4`, totals update as the person types. Fields start empty. `a5` shows the title from `a3` (fallback "Your new listing") and the same figures.
- On `a3`, photos are read with FileReader and shown as thumbnails; tapping a thumbnail removes it. Progress is four required photo areas (living area, bedroom, bathroom, compound) plus the video, shown as "N of 5 required items added". "Add another bedroom" adds up to three more optional bedroom cards. The video shows the file name and a tick, not a preview.
- Single-select chip groups behave like radio buttons. Multi-select groups toggle.
- Theme: follows the device, with a manual toggle in the header.
- Currency format: `Number.toLocaleString("en-NG")` with a ₦ prefix.

**Constraints:** no localStorage or sessionStorage, no external images, no network calls. The only external resource allowed is Google Fonts, which is not used (system fonts only).

---

# Part 5. Copy and field guidance

Every text input has a placeholder and one helper line. Examples: full name "Use the name on your student ID"; phone "Providers will call or WhatsApp this number, so use one you answer"; address "Write the street first, then the area. Students search by these"; message "Say what you want to check, e.g. water supply or move-in date". The exact strings are in the reference source below.

---

# Part 6. Reference source (authoritative)

The complete single-file implementation. Reproduce it exactly.

````html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>CampusNest</title>
<meta name="claude:search" content="CampusNest is a mobile-first app for students to find verified off-campus rooms and for agents or landlords to list them. Screens cover sign-up, preferences, search, pricing, inspection booking, rental confirmation and provider listings. Playful Gen Z look with animated doodle wallpaper of students reading, lounging and sleeping, like a WhatsApp chat background.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>
:root{--bg:#fbf1ff;--bg2:#f0d9ff;--card:rgba(255,255,255,.86);--tx:#3a0a16;--mut:#7d4d5e;--ln:#800020;--g1:#800020;--g2:#B05898;--pop:#E0B0FF;--acc:#992C3D;--d0:#800020;--d1:#992C3D;--d2:#B05898;--d3:#B683C7;--d4:#c58be6;--bo:.3;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#1E0508;--bg2:#2a0a1c;--card:rgba(94,20,20,.55);--tx:#F4D3CA;--mut:#AD8786;--ln:#DFAFA4;--g1:#5E1414;--g2:#420CDC;--pop:#420CDC;--acc:#DFAFA4;--d0:#DFAFA4;--d1:#AD8786;--d2:#F4D3CA;--d3:#B683C7;--d4:#7a52f0;--bo:.38}}
:root[data-theme="dark"]{--bg:#1E0508;--bg2:#2a0a1c;--card:rgba(94,20,20,.55);--tx:#F4D3CA;--mut:#AD8786;--ln:#DFAFA4;--g1:#5E1414;--g2:#420CDC;--pop:#420CDC;--acc:#DFAFA4;--d0:#DFAFA4;--d1:#AD8786;--d2:#F4D3CA;--d3:#B683C7;--d4:#7a52f0;--bo:.38}
*,*::before,*::after{box-sizing:inherit}
html{scroll-padding-top:env(safe-area-inset-top,0px)}
body{margin:0;min-height:100vh;font:15px/1.45 Poppins,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--tx);background:linear-gradient(160deg,var(--bg),var(--bg2));background-attachment:fixed}
[hidden]{display:none!important}
#bg{position:fixed;inset:0;overflow:hidden;pointer-events:none;opacity:var(--bo);z-index:0}
.dd{position:absolute;transform:rotate(var(--rot))}
.dd svg,.hero svg,.th svg{display:block;width:100%;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.a0{animation:bob 6s ease-in-out infinite}.a1{animation:sway 7s ease-in-out infinite}.a2{animation:pulse 4s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0) rotate(var(--rot))}50%{transform:translateY(-12px) rotate(calc(var(--rot)*-1))}}
@keyframes sway{0%,100%{transform:rotate(var(--rot))}50%{transform:translateX(9px) rotate(calc(var(--rot)*-.5))}}
@keyframes pulse{0%,100%{transform:scale(1) rotate(var(--rot))}50%{transform:scale(1.2) rotate(var(--rot))}}
.app{position:relative;z-index:1;max-width:760px;margin:0 auto;padding:16px 16px 110px}
.top{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.logo{font-weight:800;font-size:22px;letter-spacing:-.5px;background:linear-gradient(90deg,var(--g1),var(--g2));-webkit-background-clip:text;background-clip:text;color:transparent}
.logo i{font-style:normal;margin-right:4px}
.th2{margin-left:auto;border:2px solid var(--ln);background:var(--card);color:var(--tx);border-radius:99px;padding:4px 10px;font:inherit;cursor:pointer}
h1{font-size:26px;line-height:1.15;margin:4px 0 6px;font-weight:800;letter-spacing:-.5px}h3{margin:6px 0 2px;font-size:16px}p{margin:0 0 10px;color:var(--mut)}
.card{background:var(--card);backdrop-filter:blur(8px);border:2px solid var(--ln);border-radius:22px;padding:16px;margin:0 0 14px;box-shadow:4px 4px 0 var(--ln)}
.hero{display:flex;align-items:center;gap:12px;margin-bottom:6px}.hero .st{width:132px;flex:none;color:var(--d0);animation:bob 5s ease-in-out infinite;--rot:-4deg}
.bub{display:inline-block;background:var(--pop);color:var(--tx);border:2px solid var(--ln);border-radius:16px 16px 16px 4px;padding:4px 10px;font-weight:600;font-size:12px;transform:rotate(-3deg)}
.f{display:block;margin:0 0 12px;font-weight:600;font-size:13px}
input,select,textarea{display:block;width:100%;margin-top:5px;padding:12px 14px;font:inherit;color:var(--tx);background:var(--card);border:2px solid var(--ln);border-radius:14px;outline:none}
input:focus,select:focus,textarea:focus{box-shadow:0 0 0 4px var(--pop)}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.row>.f{flex:1;min-width:120px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}
.chip{border:2px solid var(--ln);background:var(--card);color:var(--tx);border-radius:99px;padding:7px 14px;font:600 13px Poppins,system-ui,sans-serif;cursor:pointer;transition:transform .15s}
.chip:hover{transform:translateY(-2px) rotate(-2deg)}.chip.on{background:linear-gradient(90deg,var(--g1),var(--g2));color:#fff;transform:scale(1.05)}
.btn{display:block;width:100%;border:2px solid var(--ln);border-radius:16px;padding:13px;font:800 15px Poppins,system-ui,sans-serif;color:#fff;background:linear-gradient(90deg,var(--g1),var(--g2));box-shadow:3px 3px 0 var(--ln);cursor:pointer;margin-top:8px;transition:transform .12s,box-shadow .12s}
.btn:active{transform:translate(3px,3px);box-shadow:0 0 0 var(--ln)}.btn.alt{background:var(--card);color:var(--tx)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.lnk{background:none;border:0;color:var(--acc);font:600 14px Poppins,sans-serif;cursor:pointer;text-decoration:underline;padding:6px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}.grid .card{margin:0}
.ls{display:flex;flex-direction:column;gap:10px;cursor:pointer;transition:transform .15s}.ls:hover{transform:translateY(-4px) rotate(-.6deg)}
.th{background:linear-gradient(135deg,var(--pop),var(--g2));border-radius:16px;padding:6px 40px;color:#fff;overflow:hidden}.th svg{animation:bob 5s ease-in-out infinite;--rot:0deg}
.tag{display:inline-block;background:var(--pop);color:var(--tx);border:2px solid var(--ln);border-radius:99px;padding:1px 9px;font-size:11px;font-weight:800}
.pr{font-size:18px}small{color:var(--mut);display:block}
.tr{display:flex;justify-content:space-between;padding:7px 0;border-bottom:2px dashed var(--ln)}.tr.big{font-weight:800;font-size:17px;border:0}
.stat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}.stat .card{text-align:center;padding:10px;margin:0}.stat b{font-size:22px;display:block}
#nav{position:fixed;left:0;right:0;bottom:0;z-index:5;display:flex;justify-content:center;gap:6px;padding:8px 12px calc(8px + env(safe-area-inset-bottom,0px));background:var(--card);backdrop-filter:blur(12px);border-top:2px solid var(--ln)}
#nav button{flex:1;max-width:160px;border:0;border-radius:16px;background:none;color:var(--tx);font:600 11px Poppins,sans-serif;padding:6px;cursor:pointer}#nav b{display:block;font-size:20px}#nav .on{background:var(--pop);color:var(--tx);outline:2px solid var(--ln)}
#toast{position:fixed;left:50%;bottom:96px;transform:translate(-50%,30px);opacity:0;z-index:9;background:var(--ln);color:var(--bg);padding:10px 18px;border-radius:99px;font-weight:600;transition:.3s;max-width:90vw;text-align:center}#toast.on{opacity:1;transform:translate(-50%,0)}
.cf{position:fixed;z-index:20;pointer-events:none;font-size:22px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
body,input,select,textarea{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:14px;font-weight:400}
h1{font-size:22px;font-weight:600;letter-spacing:0}h3{font-size:16px;font-weight:600}b,strong{font-weight:600}p{font-size:14px}small{font-size:13px}
.logo{font-size:20px;font-weight:600;letter-spacing:0}.f{font-size:14px;font-weight:600}label small,.f small{font-weight:400;margin-top:4px}
input,select,textarea{font-size:16px;font-weight:400}
.chip{font:500 14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.btn{font:600 16px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.lnk{font:600 14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}#nav button{font:500 11px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.tag{font-size:12px;font-weight:600}.pr{font-size:16px;font-weight:600}.tr.big{font-size:16px;font-weight:600}.stat b{font-size:22px;font-weight:600}.bub,#toast{font-weight:500}
.ac{border:1px solid var(--ln);border-radius:12px;padding:12px;margin-bottom:12px;background:var(--card)}.ah{display:flex;justify-content:space-between;align-items:center;gap:8px}
.at{font-size:15px;font-weight:600}.as{font-size:12px;color:var(--mut)}
.ab{height:44px;padding:0 16px;border:1px solid var(--ln);border-radius:8px;display:flex;align-items:center;font-size:14px;font-weight:600;cursor:pointer;background:var(--card);white-space:nowrap}
.sl{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.sq{width:56px;height:56px;border:1.5px dashed var(--ln);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:22px;color:var(--mut);cursor:pointer;overflow:hidden;padding:0;background:var(--card)}.sq img{width:100%;height:100%;object-fit:cover}
.pb{flex:1;height:6px;border-radius:3px;background:rgba(128,128,128,.3)}.pb i{display:block;height:6px;border-radius:3px;background:var(--ln)}
.stp{display:flex;gap:6px;margin-bottom:6px}.stp i{flex:1;height:6px;border-radius:3px;background:rgba(128,128,128,.3)}.stp i.on{background:var(--ln)}
.cks{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px}.ck{display:flex;align-items:center;gap:10px;font-weight:400;margin:0 0 8px}.ck input{width:20px;height:20px;margin:0;accent-color:var(--g2)}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="reader"><circle cx="34" cy="14" r="8" fill="currentColor" fill-opacity=".25"/><path d="M34 22v22h16v18M34 44H22v18M34 28l14 6"/><path d="M48 28l16-3v18l-16 3z" fill="currentColor" fill-opacity=".25"/><path d="M56 26v18"/></symbol>
<symbol id="bed"><path d="M6 26v34M94 46v14M6 46h88"/><rect x="12" y="36" width="18" height="8" rx="4" fill="currentColor" fill-opacity=".25"/><circle cx="21" cy="30" r="6" fill="currentColor" fill-opacity=".25"/><path d="M32 38h56a4 4 0 0 1 4 4v4H32z" fill="currentColor" fill-opacity=".25"/><path d="M60 12h10l-10 10h10M76 4h8l-8 8h8"/></symbol>
<symbol id="couch"><path d="M10 30v28M90 30v28M10 58h80M16 30q0-8 8-8h52q8 0 8 8"/><rect x="10" y="40" width="80" height="14" rx="6" fill="currentColor" fill-opacity=".25"/><circle cx="24" cy="32" r="6" fill="currentColor" fill-opacity=".25"/><path d="M30 38h34l8-14 8 14"/></symbol>
<symbol id="legs"><path d="M92 4v60M4 64h88"/><circle cx="18" cy="56" r="6" fill="currentColor" fill-opacity=".25"/><path d="M25 59h54q8 0 8-8V20M30 57l-6-12"/><path d="M8 36l16-4v14l-16 4z" fill="currentColor" fill-opacity=".25"/></symbol>
<symbol id="house"><path d="M10 34L40 10l30 24" /><rect x="16" y="34" width="48" height="28" fill="currentColor" fill-opacity=".25"/><path d="M34 62V48h12v14M22 40h8v6h-8zM70 22h22v14H70zM80 14v8"/></symbol>
<symbol id="cap"><path d="M4 26l30-14 30 14-30 14z" fill="currentColor" fill-opacity=".25"/><path d="M16 33v12q18 10 36 0V33M64 26v16"/></symbol>
<symbol id="heart"><path d="M50 58C20 38 14 22 28 14c8-4 18 0 22 8 4-8 14-12 22-8 14 8 8 24-22 44z" fill="currentColor" fill-opacity=".3"/></symbol>
<symbol id="spark"><path d="M50 6c2 20 8 26 28 28-20 2-26 8-28 28-2-20-8-26-28-28 20-2 26-8 28-28z" fill="currentColor" fill-opacity=".3"/></symbol>
<symbol id="key"><circle cx="30" cy="35" r="12" fill="currentColor" fill-opacity=".25"/><path d="M42 35h46M76 35v10M64 35v8"/></symbol>
</defs></svg>
<div id="bg"></div>
<main class="app">
<div class="top"><span class="logo"><i>🏠</i>CampusNest</span><button class="th2" id="mode" aria-label="Toggle theme">🌗</button></div>

<section id="s1">
<div class="hero"><div class="st"><svg viewBox="0 0 100 70"><use href="#legs"/></svg></div><div><span class="bub">Gen Z approved ✨</span><h1>Find your nest.</h1></div></div>
<p>Verified off-campus rooms near your school, with clear prices. No surprises.</p>
<div class="card">
<label class="f">Full name<input placeholder="Your full name"><small>Use the name on your student ID.</small></label>
<label class="f">Phone number<input type="tel" placeholder="080 0000 0000"><small>Providers will call or WhatsApp this number, so use one you answer.</small></label>
<label class="f">Email<input type="email" placeholder="name@email.com"><small>We send inspection updates here.</small></label>
<label class="f">Password<input type="password" placeholder="At least 8 characters"><small>Mix letters and numbers to keep it safe.</small></label>
<button class="btn" data-act="signup">Create account 🚀</button>
<p style="text-align:center;margin:10px 0 0">Already have an account? <b>Log in</b></p>
</div>
<button class="lnk" data-go="a1">I am an agent or landlord →</button>
</section>

<section id="s2" hidden>
<h1>Your preferences 🎯</h1><p>What are you looking for? You can change it later.</p>
<div class="card">
<label class="f">Your institution<select><option>Select institution</option><option>LASU</option><option>YabaTech</option><option>Unilag</option><option disabled>Other institutions coming</option></select></label>
<label class="f">Preferred area<input placeholder="Any area near campus"><small>Type a street or area you like, or leave blank to see everything.</small></label>
<div class="row"><label class="f">Min rent / year<input type="number" inputmode="numeric" placeholder="₦ 150,000"></label><label class="f">Max rent / year<input type="number" inputmode="numeric" placeholder="₦ 400,000"></label></div><small style="margin:-6px 0 12px">Numbers only. Rent is per year.</small>
<b class="f">Room type</b><div class="chips"><button class="chip">Self-contain</button><button class="chip">Single room</button><button class="chip">Room and parlour</button><button class="chip">Shared room</button><button class="chip">Flat</button></div>
<b class="f">Must have</b><div class="chips"><button class="chip">💧 Water supply</button><button class="chip">⚡ Steady power</button><button class="chip">🔒 Security</button></div>
<button class="btn" data-go="s3">Show verified listings</button></div>
</section>

<section id="s3" hidden>
<h1>Verified rooms ✅</h1><p>Near your institution</p>
<div class="chips" id="types" data-one><button class="chip on" data-t="All">All</button><button class="chip" data-t="Self-contain">Self-contain</button><button class="chip" data-t="Single room">Single room</button><button class="chip" data-t="Room and parlour">Room and parlour</button><button class="chip" data-t="Flat">Flat</button></div>
<b id="cnt"></b>
<div class="grid" id="lst" style="margin-top:10px"></div>
</section>

<section id="s4" hidden>
<button class="lnk" data-go="s3">← Back</button>
<div id="dt"></div>
</section>

<section id="s5" hidden>
<button class="lnk" data-go="s4">← Back</button>
<h1>Arrange an inspection 📅</h1>
<div class="card"><h3 class="f5"></h3><p class="p5"></p>
<div class="two"><button class="btn alt">📞 Call</button><button class="btn alt">💬 WhatsApp</button></div></div>
<div class="card"><b>Or send an enquiry</b>
<div class="two" style="margin-top:10px"><label class="f">Preferred day<input type="date"></label><label class="f">Preferred time<select><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label></div>
<label class="f">Message (optional)<textarea rows="3" placeholder="Ask about availability or anything not listed"></textarea><small>Say what you want to check, e.g. water supply or move-in date.</small></label>
<div class="tr big"><span>Inspection fee</span><span class="i5"></span></div><small>One-time. Paid once, before the viewing, and not charged again for this property.</small>
<button class="btn" data-act="enq">Send enquiry 📨</button></div>
</section>

<section id="s6" hidden>
<div class="hero"><div class="st"><svg viewBox="0 0 100 70"><use href="#couch"/></svg></div><h1>Did you take this room?</h1></div>
<div class="card"><h3 class="f5"></h3><p class="p5"></p>
<div class="chips" data-one><button class="chip on">🎉 Yes, I took it</button><button class="chip">🔎 No, still searching</button></div>
<div class="tr"><span>Service fee</span><b>₦3,000</b></div><small>Charged once, only after a successful rental. Rent is paid directly to the provider.</small></div>
<div class="card"><b>How accurate was the listing?</b>
<div class="chips" data-one style="justify-content:space-between"><button class="chip">1</button><button class="chip">2</button><button class="chip">3</button><button class="chip">4</button><button class="chip on">5</button></div>
<small style="display:flex;justify-content:space-between"><span>Not accurate</span><span>Fully accurate</span></small>
<label class="f" style="margin-top:12px">Anything future students should know? (optional)<textarea rows="3" placeholder="e.g. Water runs daily, power cuts at night, landlord is friendly"></textarea><small>Share what you wish you had known. Be honest and kind.</small></label>
<button class="btn" data-act="took">Confirm rental</button></div>
</section>

<section id="a1" hidden>
<div class="hero"><div class="st"><svg viewBox="0 0 100 70"><use href="#house"/></svg></div><div><span class="bub">Providers 🔑</span><h1>Join as a provider</h1></div></div>
<p>Students only see verified listings, so we check your ID and visit each property.</p>
<div class="card"><b class="f">I am a</b><div class="chips" data-one><button class="chip on">Agent</button><button class="chip">Landlord</button></div>
<label class="f">Full name<input placeholder="Your full name"><small>Must match the name on your ID.</small></label><label class="f">Phone number (for calls and WhatsApp)<input type="tel" placeholder="080 0000 0000"><small>Students will contact you on this number.</small></label><label class="f">Email<input type="email" placeholder="name@email.com"><small>We send enquiries and verification updates here.</small></label><label class="f">Password<input type="password" placeholder="At least 8 characters"><small>Mix letters and numbers to keep it safe.</small></label>
<label class="f">ID for verification<input type="file" accept="image/*,.pdf"></label>
<button class="btn" data-act="reg">Create account</button><p style="text-align:center;margin:10px 0 0">Already registered? <b>Log in</b></p></div>
<button class="lnk" data-go="s1">← I am a student</button>
</section>

<section id="a2" hidden>
<h1>My properties 🏘️</h1><p>Agent or landlord account</p>
<div class="stat"><div class="card"><b>2</b>Live</div><div class="card"><b>1</b>Verifying</div><div class="card"><b>3</b>Enquiries</div></div>
<div class="chips" data-one data-f="#a2 .pc"><button class="chip on" data-st="all">All</button><button class="chip" data-st="Live">Live</button><button class="chip" data-st="Pending">Pending</button><button class="chip" data-st="Rented">Rented</button></div>
<div class="grid" id="pl"></div>
<button class="btn" data-go="a3">➕ Add property</button>
</section>

<section id="a3" hidden>
<button class="lnk" data-go="a2">← Back</button>
<div class="stp"><i class="on"></i><i></i><i></i></div><small>Step 1 of 3: Details</small>
<h1 style="margin-top:10px">Property details</h1><p>Accurate details and photos help students trust your listing.</p>
<b class="f" style="margin-top:14px">Photos and video</b><p style="font-size:13px">Add clear photos for each area, plus one walkthrough video. Everything must match the real property. Tap a photo to remove it.</p>
<div class="row" style="flex-wrap:nowrap;margin-bottom:12px"><div class="pb"><i id="pbar" style="width:0"></i></div><small id="pcnt" style="white-space:nowrap"></small></div>
<div id="ph"></div>
<div class="card">
<label class="f">Property title<input placeholder="Short, clear name"><small>e.g. Self-contain with tiled floor. Skip words like “best” or “luxury”.</small></label>
<label class="f">Property type<select><option>Select type</option><option>Self-contain</option><option>Single room</option><option>Room and parlour</option><option>Flat</option><option>Shared room</option></select></label>
<label class="f">Address<input placeholder="Street and area"><small>Write the street first, then the area. Students search by these.</small></label>
<label class="f">Nearest institution<select><option>Select institution</option><option>LASU</option><option>YabaTech</option><option>Unilag</option><option disabled>Other institutions coming</option></select></label>
<div class="row"><label class="f">Walk to campus<input inputmode="numeric" placeholder="00"><small>Minutes on foot, e.g. 10</small></label><label class="f">Rooms available<input inputmode="numeric" placeholder="0"><small>Rooms free right now</small></label></div>
<b class="f">Facilities</b><div class="cks"><label class="ck"><input type="checkbox" checked>Water supply</label><label class="ck"><input type="checkbox">Steady power</label><label class="ck"><input type="checkbox" checked>Security</label><label class="ck"><input type="checkbox">Fenced compound</label><label class="ck"><input type="checkbox">Own bathroom</label><label class="ck"><input type="checkbox">Kitchen</label></div>
<div class="two"><button class="btn alt" data-act="draft">Save draft</button><button class="btn" data-go="a4">Next: costs</button></div></div>
</section>

<section id="a4" hidden>
<button class="lnk" data-go="a3">← Back</button><div class="stp"><i class="on"></i><i class="on"></i><i></i></div><small>Step 2 of 3: Costs</small>
<h1>Cost breakdown 💸</h1><p>Students see these exact costs before they contact you. Leave out any that do not apply.</p>
<div class="card"><label class="f">Rent amount<input class="cs" id="rent" type="number" inputmode="numeric" placeholder="₦ 000,000"><small>The full rent for the period you pick below, e.g. 320000. Numbers only.</small></label>
<div class="chips" data-one><button class="chip on">Per year</button><button class="chip">Per session</button><button class="chip">Per month</button></div>
<b>Move-in fees</b><p>Paid once when a student takes the room. Leave blank if none.</p>
<div class="row"><label class="f">Agency fee<input class="cs" id="ag" type="number" inputmode="numeric" placeholder="₦ 0"></label><label class="f">Agreement fee<input class="cs" id="gr" type="number" inputmode="numeric" placeholder="₦ 0"></label></div>
<div class="row"><label class="f">Caution fee<input class="cs" id="ca" type="number" inputmode="numeric" placeholder="₦ 0"></label><label class="f">Service charge<input class="cs" id="sv" type="number" inputmode="numeric" placeholder="₦ 0"></label></div>
<label class="f">Inspection fee per student<input class="cs" id="insp" type="number" inputmode="numeric" placeholder="₦ 0,000"><small>Charged once per student, before they view. Shown separately from the move-in total. Leave blank if free.</small></label></div>
<div class="card"><b>What students will see</b><div class="tr big"><span>Total to move in</span><span id="tot"></span></div><small>Rent + agency + agreement + caution + service</small><div class="tr"><span>Inspection fee (one-time)</span><b id="ins"></b></div>
<button class="btn" data-go="a5">Next: review</button></div>
</section>

<section id="a5" hidden>
<button class="lnk" data-go="a4">← Edit costs</button><div class="stp"><i class="on"></i><i class="on"></i><i class="on"></i></div><small>Step 3 of 3: Review</small>
<h1>Review and submit 🔎</h1><p>This is how students will see your listing once it is verified.</p>
<div class="card" id="rv"></div>
<div class="card"><p>✔ These costs are complete. I will not charge students extra fees outside this breakdown.</p><p>✔ I understand the CampusNest team will visit to verify this property, and a referral fee applies on a successful rental.</p>
<button class="btn" data-act="submit">Submit for verification 🚀</button></div>
</section>

<section id="a6" hidden>
<h1>Enquiries 💬</h1><p>Students interested in your properties</p>
<div class="chips" data-one data-f="#a6 .ec"><button class="chip on" data-st="all">All</button><button class="chip" data-st="New">New</button><button class="chip" data-st="Set">Inspection set</button><button class="chip" data-st="Done">Rented</button></div>
<div class="grid" id="el"></div>
<small style="margin-top:12px">Confirming marks the listing as rented. A referral fee applies to a successful rental, and the team will follow up with you.</small>
</section>
</main>
<nav id="nav"></nav><div id="toast"></div>
<script>
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const N=n=>"₦"+Number(n||0).toLocaleString("en-NG");
const L=[
{t:"Sunrise Self-Contain",a:"Ridge Street · 6 min to campus",r:320000,f:3000,ag:60000,gr:30000,ca:40000,sv:10000,type:"Self-contain",ic:"bed",fac:["💧 Water supply","🔒 Security","🚿 Own bathroom","🍳 Kitchen"],pv:"Mrs. Adeyemi"},
{t:"Lilac Lodge Single Room",a:"Market Road · 9 min to campus",r:210000,f:2000,ag:30000,gr:20000,ca:25000,sv:5000,type:"Single room",ic:"reader",fac:["💧 Water supply","⚡ Steady power","🔒 Security"],pv:"Mr. Okafor"},
{t:"Cozy Room and Parlour",a:"Garden Close · 12 min to campus",r:450000,f:4000,ag:70000,gr:40000,ca:50000,sv:15000,type:"Room and parlour",ic:"couch",fac:["💧 Water supply","⚡ Steady power","🍳 Kitchen","🚿 Own bathroom"],pv:"Mrs. Bello"},
{t:"Campus View Flat",a:"Hilltop Avenue · 4 min to campus",r:700000,f:5000,ag:100000,gr:50000,ca:70000,sv:20000,type:"Flat",ic:"house",fac:["💧 Water supply","⚡ Steady power","🔒 Security","🧱 Fenced compound"],pv:"Mr. Danjuma"}];
const tot=x=>x.r+x.ag+x.gr+x.ca+x.sv;let cur=L[0],here="s1";
const card=(x,i)=>`<article class="card ls" data-open="${i}"><div class="th"><svg viewBox="0 0 100 70"><use href="#${x.ic}"/></svg></div><div><span class="tag">✔ Verified</span><h3>${x.t}</h3><p style="margin:0">${x.a}</p><b class="pr">${N(x.r)} / year</b><small>Inspection fee ${N(x.f)} · one-time</small></div></article>`;
function list(){const t=($("#types .on")||{dataset:{}}).dataset.t,a=L.filter(x=>!t||t=="All"||x.type==t);$("#cnt").textContent=a.length+" verified listings";$("#lst").innerHTML=a.map(x=>card(x,L.indexOf(x))).join("")}
const row=(a,b)=>`<div class="tr"><span>${a}</span><b>${b}</b></div>`;
function detail(){const x=cur;$("#dt").innerHTML=`<div class="card"><div class="th" style="margin-bottom:10px"><svg viewBox="0 0 100 70"><use href="#${x.ic}"/></svg></div><span class="tag">✔ Verified</span> <small style="display:inline">Visited by the CampusNest team</small><h1>${x.t}</h1><p>${x.a}</p><div class="chips">${x.fac.map(f=>`<span class="tag">${f}</span>`).join("")}</div></div>
<div class="card"><b>Price breakdown</b>${row("Rent (per year)",N(x.r))+row("Agency fee",N(x.ag))+row("Agreement fee",N(x.gr))+row("Caution fee",N(x.ca))+row("Service charge",N(x.sv))}<div class="tr big"><span>Total to move in</span><span>${N(tot(x))}</span></div>${row("Inspection fee",N(x.f))}<small>One-time, paid before viewing</small></div>
<div class="card"><small>Listed by</small><h3>${x.pv}</h3><p>Agent or landlord · identity checked</p><button class="btn" data-go="s5">Contact provider 📞</button><button class="lnk" data-go="s6">I took this room →</button></div>`}
function fill(){$$(".f5").forEach(e=>e.textContent=cur.t);$$(".p5").forEach(e=>e.textContent=cur.pv+" · "+N(cur.r)+" / year");$(".i5").textContent=N(cur.f)}
function calc(){const v=i=>+$("#"+i).value||0;$("#tot").textContent=N(v("rent")+v("ag")+v("gr")+v("ca")+v("sv"));$("#ins").textContent=N(v("insp"))}
function review(){const v=i=>+$("#"+i).value||0;$("#rv").innerHTML=`<span class="tag">⏳ Awaiting verification</span><h1>${$("#ttl").value||"Your new listing"}</h1>${row("Rent (per year)",N(v("rent")))+row("Agency fee",N(v("ag")))+row("Agreement fee",N(v("gr")))+row("Caution fee",N(v("ca")))+row("Service charge",N(v("sv")))}<div class="tr big"><span>Total to move in</span><span>${$("#tot").textContent}</span></div>${row("Inspection fee (one-time)",N(v("insp")))}`}
$("#pl").innerHTML=[[0,"Live"],[1,"Live"],[2,"Pending"]].map(([i,s])=>card(L[i],i).replace('class="card ls" data-open="'+i+'"','class="card ls pc" data-st="'+s+'"').replace('<span class="tag">✔ Verified</span>','<span class="tag">'+(s=="Live"?"✔ Live":"⏳ Awaiting verification")+'</span>')).join("");
$("#el").innerHTML=[["Tolu A.","New","Message: Hi, is this still available?"],["Chidi N.","Set","Inspection: Saturday, afternoon"],["Amina K.","Done","Did this student take the room?"]].map(([n,s,m],i)=>`<div class="card ec" data-st="${s}"><span class="tag">${s=="New"?"🆕 New":s=="Set"?"📅 Inspection set":"✔ Inspection done"}</span><h3>${n}</h3><small>University · ${L[i].t}</small><p>${m}</p><div class="two"><button class="btn alt">📞 Call</button><button class="btn alt">💬 WhatsApp</button></div>${s=="Done"?'<div class="two"><button class="btn" data-act="cfm">Confirm rental</button><button class="btn alt" data-act="no">Not rented</button></div>':""}</div>`).join("");
function go(id){here=id;$$("main section").forEach(s=>s.hidden=s.id!=id);const p=id[0]=="a";
$("#nav").innerHTML=(p?[["a2","🏘️","Listings"],["a6","💬","Enquiries"],["a3","➕","Add"]]:[["s3","🔍","Search"],["s2","🎯","Prefs"],["s1","👤","Account"]]).map(([i,e,t])=>`<button data-go="${i}" class="${i==id?"on":""}"><b>${e}</b>${t}</button>`).join("");
if(id=="a3")drawPh();if(id=="s3")list();if(id=="s4")detail();if(id=="s5"||id=="s6")fill();if(id=="a4")calc();if(id=="a5")review();scrollTo(0,0);if(location.hash.slice(1)!=id)location.hash=id}
let tt;function toast(m){const t=$("#toast");t.textContent=m;t.className="on";clearTimeout(tt);tt=setTimeout(()=>t.className="",2600)}
function pop(){const E=["🎉","✨","💜","🏠","🎓","⭐"];for(let i=0;i<22;i++){const s=document.createElement("span");s.className="cf";s.textContent=E[i%6];s.style.left=innerWidth/2+"px";s.style.top=innerHeight*.6+"px";document.body.append(s);s.animate([{transform:"translate(0,0) scale(.5)",opacity:1},{transform:`translate(${(Math.random()-.5)*innerWidth*.9}px,${-innerHeight*(.2+Math.random()*.5)}px) rotate(${Math.random()*540}deg) scale(1.3)`,opacity:0}],{duration:1400,easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish=()=>s.remove()}}
const A={addbed:()=>{const b=ORD.filter(k=>/^bed/.test(k)),n=b.length+1;if(n>4)return;const k="bed"+n;LB[k]="Bedroom "+n;PH[k]=[];ORD.splice(ORD.indexOf(b[b.length-1])+1,0,k);drawPh()},signup:()=>{toast("Welcome to CampusNest! 🎓");pop();go("s2")},reg:()=>{toast("Account created 🔑");go("a2")},enq:()=>{toast("Enquiry sent! Expect a call soon 📞");pop();go("s3")},took:()=>{toast("Rental confirmed! Welcome home 🏡");pop();go("s3")},cfm:()=>{toast("Marked as rented 🎉 We will follow up");pop()},no:()=>toast("Noted, thanks 💪"),submit:()=>{toast("Submitted! We will visit to verify 🔎");pop();go("a2")},draft:()=>toast("Draft saved ✏️")};
document.addEventListener("click",e=>{const c=e.target.closest(".chip");if(c){const g=c.parentElement,one=g.dataset.one!=null;if(one)g.querySelectorAll(".chip").forEach(x=>x.classList.remove("on"));c.classList.toggle("on",one||!c.classList.contains("on"));if(g.id=="types")list();if(g.dataset.f){const s=c.dataset.st;$$(g.dataset.f).forEach(x=>x.hidden=s!="all"&&x.dataset.st!=s)}return}
const b=e.target.closest("[data-act],[data-go],[data-open],[data-rm]");if(!b)return;if(b.dataset.rm){const[k,i]=b.dataset.rm.split(":");PH[k].splice(+i,1);drawPh();return}if(b.dataset.open){cur=L[b.dataset.open];go("s4")}else if(b.dataset.act)A[b.dataset.act]();else go(b.dataset.go)});
document.addEventListener("input",e=>{if(e.target.classList.contains("cs"))calc()});
addEventListener("hashchange",()=>{const i=location.hash.slice(1);if(i&&i!=here&&$("#"+i))go(i)});
$("#mode").onclick=()=>{const r=document.documentElement,d=r.dataset.theme?r.dataset.theme=="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=d?"light":"dark"};
const F=["reader","bed","couch","legs","house","legs","reader","bed","couch"],P=["heart","spark","cap","key"];
function bg(){const el=$("#bg");el.innerHTML="";const w=innerWidth,h=innerHeight,c=w<700?3:7,s=w/c,rows=Math.ceil(h/(s*.8))+1;let i=0;
for(let r=0;r<rows;r++)for(let k=0;k<c;k++){const fig=(r+k)%2==0,n=fig?F[i%F.length]:P[i%P.length];i++;const d=document.createElement("div");d.className="dd a"+(i%3);
d.style.cssText=`left:${k*s+(fig?s*.08:s*.3)+Math.random()*s*.1}px;top:${r*s*.8+Math.random()*s*.1}px;width:${fig?s*.78:s*.32}px;color:var(--d${i%5});animation-delay:-${(Math.random()*6).toFixed(1)}s;animation-duration:${5+Math.random()*4}s;--rot:${(Math.random()*20-10).toFixed(0)}deg`;
d.innerHTML=`<svg viewBox="0 0 100 70"><use href="#${n}"/></svg>`;el.append(d)}}
let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(bg,250)});
const LB={liv:"Living area",bed:"Bedroom",bath:"Bathroom",comp:"Compound",kit:"Kitchen"},PH={liv:[],bed:[],bath:[],comp:[],kit:[],vid:""},ORD=["liv","bed","bath","comp","kit"],RQ=["liv","bed","bath","comp"];
function drawPh(){const done=RQ.filter(k=>PH[k].length).length+(PH.vid?1:0);$("#pbar").style.width=done*20+"%";$("#pcnt").textContent=done+" of 5 required items added";
const lb=ORD.filter(k=>/^bed/.test(k)).pop(),inp=k=>`<input type="file" accept="image/*" multiple hidden data-k="${k}">`;
$("#ph").innerHTML=ORD.map(k=>{const f=PH[k],n=f.length,sl=Math.max(3,n+1);return `<div class="ac"><div class="ah"><div><div class="at">${LB[k]}</div><div class="as">${k=="kit"||/\d/.test(k)?"Optional":"Required"} · ${n} photo${n==1?"":"s"}</div></div><label class="ab">Add photos${inp(k)}</label></div>`+(k=="kit"&&!n?"":`<div class="sl">${f.map((u,i)=>`<button class="sq" data-rm="${k}:${i}" aria-label="Remove photo"><img alt="" src="${u}"></button>`).join("")}${Array(sl-n).fill(`<label class="sq">+${inp(k)}</label>`).join("")}</div>`)+(k==lb?'<button class="lnk" data-act="addbed">Add another bedroom</button>':"")+"</div>"}).join("")+
`<div class="ac"><div class="ah"><div><div class="at">Walkthrough video</div><div class="as">Required · ${PH.vid?1:0} video${PH.vid?"":"s"}</div></div><label class="ab">${PH.vid?"Replace video":"Add video"}<input type="file" accept="video/*" hidden data-k="vid"></label></div><div class="sl" style="align-items:center"><div class="sq" style="width:96px;flex:none">${PH.vid?"✔":"▶"}</div><small style="margin:0">${PH.vid?PH.vid.replace(/</g,"&lt;"):"Start at the main compound entrance and end inside the apartment."}</small></div><small style="margin-top:8px">Main entrance → Compound → Inside the apartment</small></div>`}
document.addEventListener("change",e=>{const k=e.target.dataset.k;if(!k)return;const fs=[...e.target.files];if(k=="vid"){if(fs[0]){PH.vid=fs[0].name;drawPh()}return}let c=fs.length;fs.forEach(f=>{const r=new FileReader();r.onload=()=>{PH[k].push(r.result);if(!--c)drawPh()};r.onerror=()=>{if(!--c)drawPh()};r.readAsDataURL(f)})});
bg();const h0=location.hash.slice(1);go(h0&&$("#"+h0)?h0:"s1");
</script>
</body>
</html>

````
