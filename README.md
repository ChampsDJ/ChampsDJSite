# champsdj.com

Website for Champs, DJ/producer out of Pittsburgh, PA. This is the
**artist-facing sister site** to
[champsentertainment.com](https://champsentertainment.com), which is
the bookable-business site. See that repo's README for the full
two-site split rationale; the short version: this site is about the
music and the performer (mixes, releases, live sets, socials), the
other site is about booking Champs Entertainment for weddings and
events.

## Tech stack

Plain HTML, CSS, and a few lines of vanilla JS. No build step, no
framework, no package manager, no templating engine. Hosted on GitHub
Pages (see `CNAME`).

## Project structure

```
/
├── index.html          Single-page site: hero, Releases, Mixes, Book,
│                        Socials, Friends (all one page, anchor-linked)
├── 404.html             Custom error page (noindex)
├── styles.css           Single site-wide stylesheet
├── images/              Site images and logo
├── videos/              Hero background video (not included in this
│                        export — see note below)
├── files/                Downloadable assets, e.g. the press kit PDF
│                        linked from the Book section (not included in
│                        this export)
├── robots.txt
├── sitemap.xml
└── CNAME                GitHub Pages custom domain config
```

This site is unusually simple structurally: it's a **single page**
(`index.html`) with anchor-linked sections (`#releases`, `#mixes`,
`#book`, `#socials`, `#friends`) rather than separate pages per topic,
plus a standalone 404 page. There's no per-page nav-editing problem
like champsentertainment.com has, since there's only the one page.

## Design system (`styles.css`)

This site already has a more developed visual system than
champsentertainment.com currently does, and is being used as the
starting point for that site's upcoming redesign (see that repo's
README). Worth understanding if you're touching either site:

- **Colors** are real CSS custom properties on `:root`: `--bg`,
  `--bg-raised`, `--gold`, `--gold-bright`, `--ink`, `--ink-dim`,
  `--line`. Change the palette in one place, not by hunting for hex
  codes.
- **Typography is a deliberate three-font pairing**, not one font doing
  every job:
  - `Archivo Black` — the brand mark and big display headlines (hero
    `<h1>`, section `<h2>`, the 404 page's "404")
  - `Oswald` — nav links, buttons, card tags, the "eyebrow" labels
    above section headings, uppercase/letter-spaced UI text generally
  - `Inter` — body copy
- **`.section`** is the repeating page-section wrapper: max-width,
  consistent padding, a top border to separate sections.
- **`.eyebrow` + `<h2>`** is the small-caps label + big headline pattern
  used above every section ("// Latest" → "Releases", etc).
- **`.card` / `.grid` / `.grid-2` / `.grid-3`** is the reusable card-grid
  system used for Mixes, Book, and Friends. `.card-small` is a
  lower-padding variant (used in Friends). This is the component most
  worth reusing/adapting for champsentertainment.com's redesign.
- **`.feature-card`** is a distinct, larger side-by-side layout (art +
  copy) used specifically for Releases — not the same as `.card`.
- **`.btn-solid` / `.btn-outline`** are the two button treatments.
- The ticker (`.ticker`), the animated EQ bars (`.eq`), and the hero's
  radial gradient are the site's signature "alive" details — small
  motion touches that make the page feel less static without being
  heavy.
- Responsive behavior collapses all grid variants to a single column
  at `max-width: 800px`, and the feature-card layout stacks at
  `max-width: 640px`.

## Note on this export

This copy of the repo was exported without `videos/`, `files/`, and
`.git` to keep the archive small. The `index.html` and `styles.css`
references to files in those folders (the hero background video, the
press kit PDF) are accurate to the live site, just not included here.

## SEO conventions

Same conventions as champsentertainment.com: unique title/description,
single `<h1>`, `noindex` on the 404 page, `sitemap.xml` kept in sync
manually, `robots.txt` allows crawling and points to the sitemap.

## Redesign plans for this site

Small, and lower priority than the champsentertainment.com redesign —
see that repo's README for the full two-site plan and reasoning. The
pieces that land here:

- [ ] **Replace the "Friends" section.** It currently showcases the EDC
      Discord community (server invite, the monthly livestream show,
      the VOD archive) — off-brand now that this page is purely the
      Champs artist brand rather than a general electronic-music-
      community hub. Replacing with two new sections:
  - **"Recent Sets"** — a recap feed of notable past gigs (photo + one
    line + video link), can cross-link to relevant
    champsentertainment.com blog posts covering the same event.
  - **"As Heard At"** — a compact credibility strip naming venues/events
    played.
- [ ] **Footer copy fix.** Currently reads "Reviews, Bookings & Press."
      Once champsentertainment.com's press kit page is gone (redirects
      straight to the PDF instead), that link no longer needs to imply
      it hosts "Press" — this site's own Book section already links
      directly to the press kit PDF. New text: **"Reviews & Bookings."**

Both of these are things to pick up *after* the champsentertainment.com
work is done — that's the priority right now.
