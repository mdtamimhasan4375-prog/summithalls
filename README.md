# SummitHalls — Conference Venue Booking, Dhaka

A complete static website for **SummitHalls**, a fictional conference-venue
booking service with 18 halls, ballrooms, auditoriums and boardrooms across
Gulshan, Banani, Dhanmondi, Uttara, Mirpur, Motijheel, Bashundhara R/A,
Tejgaon and Mohammadpur.

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Hero availability search, featured halls, packages, coverage, stories, journal |
| `halls.html` | Search / filter (area, layout capacity, guests, price) / sort all 18 halls |
| `hall.html?id=` | Hall detail: capacity per layout, spec table, prices, date availability slots |
| `packages.html` | 6 delegate packages + 8 production add-ons with cart checkout |
| `estimator.html` | Itemised taka estimate (hall + package + add-ons), save to dashboard |
| `book.html` | 4-step booking wizard → `SH-` reference, 30% deposit, payment method |
| `gallery.html` | Photo gallery with lightbox |
| `tour.html` | Book a free site visit |
| `catering.html` | Catering menus and event services |
| `blog.html` / `article.html?id=` | Planning journal (6 articles) |
| `about.html` | Story, promises, coverage table |
| `contact.html` | Event inquiry form |
| `faq.html` | FAQ and booking policies (deposit, cancellation) |
| `login.html` / `signup.html` / `forgot.html` | Accounts (salted SHA-256 hash in localStorage, never sent anywhere) |
| `dashboard.html` | Bookings, orders, estimates, tours, favourites, CSV export, cancel actions |
| `404.html` | Not-found page |

## Front-end systems (all in `app.js`, persisted in localStorage)

- Signup / login / logout / password reset with salted hashes only
- Favourites (wishlist) on every hall card
- Deterministic date availability slots per hall (bookings block their slot)
- Estimator with itemised lines, deposit/balance split, saved estimates
- Booking wizard with capacity validation and payment-method choice
  (bKash / Nagad / card / bank transfer / cash — no real payment)
- Add-ons cart with quantities, promo code `SUMMIT10` (−10%), checkout orders
- Tour booking, contact inquiries, newsletter signup
- Dashboard tabs with CSV export and cancel/delete actions
- Dark / light theme toggle, persisted; mobile-responsive navigation; toasts

## Design

Deep navy + slate + brass, calm corporate conference-centre feel, architectural
column rules and arched imagery, dense spec tables. Shared `style.css` +
`app.js`; header, footer and cart drawer are injected by `app.js`.

## Images

Photographs are from Pexels under the Pexels License, downloaded into
`images/` (no hotlinking). See `images/SOURCES.md` for per-file sources.
