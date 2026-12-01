# Pradhan by Panchayat

<!-- header:recruiter -->
![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
[![Live](https://img.shields.io/badge/Live-GitHub%20Pages-7A3B1E)](https://gupta1705.github.io/Clothing_Line_Website/)

![Pradhan by Panchayat storefront](docs/screenshot.png)

Static storefront for the clothing line from TVF's Panchayat. Layout modelled on snitch.com, in a rustic cream palette, opening on a landonorris.com-style hover reveal of Pradhan ji. Experimental openings live under `lab/` (list at `lab/index.html`): the Phulera walk (`lab/phulera/`).

- Pages: `index.html`, `shop.html`, `product.html?id=...`, `about.html`
- Shared header, footer, bag and opening screen live in `build.py`. After editing it or anything in `assets/`, run `python build.py` to regenerate the pages (CSS and JS are cache-busted automatically).
- Opening screen (live): `assets/js/intro.js`, `assets/css/intro.css`, `assets/img/intro-*`.
- Phulera walk (experimental): `lab/phulera/intro.js` (stops, text and hotspots are in `STOPS` at the top), `lab/phulera/intro.css`, `assets/img/op/`; `INTRO_PHULERA` in `build.py`. It is 2D canvas only, with no libraries; the scripts that made its images are kept outside the site in `../local-backups/opening-plates-2026-11-06/`. Lab pages use `<base href>` so they share the store's files.
- Product data: `assets/js/data.js` (sample products and prices). `build.py` also writes `supabase/seed.sql` from it.
- Checkout backend (Supabase Edge Functions + Razorpay): `supabase/`, see `supabase/README.md`. Not deployed yet; the bag's Checkout button is not wired to it yet.
- Image credits: `IMAGE-SOURCES.md`.
- Local preview: `python -m http.server 5173`, then open http://localhost:5173

---

<sub>Built for The Viral Fever (TVF). Code shared with permission; all rights reserved by TVF.</sub>
