# champsdj.com

Website for Champs, a DJ and producer from Pittsburgh, PA. This is the
artist site: sets, releases, bio and club bookings. Weddings and private
events live on [champsentertainment.com](https://www.champsentertainment.com/),
so leave wedding search terms to that site.

Plain HTML and CSS with a few lines of JavaScript for the hero video. No
build step. Hosted on GitHub Pages (see `CNAME`).

## Structure

```
index.html                      Home: hero, recent sets, releases, venues, radio, booking
sets/index.html                 Live sets with full tracklists
releases/<name>/index.html      One page per release
about/index.html                Bio and press kit download
404.html                        Error page (noindex)
styles.css                      All styling
fonts/                          Self-hosted Barlow, with its license
images/                         WebP photos and covers, logo, link preview image
videos/livevideoset1.mp4        Hero video (same file as champsentertainment.com)
files/Champs_PressKit2027.pdf   Press kit
files/press-kit-source.html     Press kit source, with its photos in files/press-kit/
sitemap.xml, robots.txt, CNAME
```

## Preview

Links start at the site root, so use a local server instead of opening the
files directly:

```
python -m http.server 8000
```

## Updating

- **Header and footer** are repeated in every HTML file. Change all of them.
- **New set:** copy an `<article class="set">` in `sets/index.html`, give it a
  new `id`, and swap it into the sets listed on the home page.
- **New release:** copy a folder in `releases/`, change the title,
  description, canonical, `og:` tags and structured data, then add it to the
  home page and `sitemap.xml`.
- **Press kit:** edit `files/press-kit-source.html`, open it through the local
  server, and print to PDF (Letter, no margins, background graphics on).
- **Photos:** export 1600px and 800px WebP versions. Keep the photographer's
  mark visible. Current photos are by Jeremy Bosick, credited in the footer.
- **Venues:** the "As Heard At" list is on the home page. The press kit has its
  own, longer list.
- Update `<lastmod>` in `sitemap.xml` when a page changes.

## Writing style

- Title Case for headings, buttons, menu items and standalone links. Small
  words (a, and, at, of, on, the, to) stay lowercase unless they come first or
  the phrase is short, like "As Heard At".
- Sentence case for body text and links inside a sentence.
- Champs has been at it since 2019. MSYH.FM and Ibiza Stardust Radio are past
  residencies.

## Design

- Gold `#d8bb1b` on near-black, with white text. Colors are variables at the
  top of `styles.css`.
- Headings use Barlow Condensed, bold and slanted to match the CHAMPS logo.
  Everything else is Barlow.
- Large real photos carry the page. No card grids, pill buttons or small
  labels above headings.

## To Do

- [ ] Set up Google Search Console and submit `sitemap.xml`
- [ ] Link champsdj.com from every social and music profile
- [ ] Clean up unused originals in `images/` (`TOTALITY2.png`,
      `DoYouRemember-AA.png`, `Champs_CDJ.jpg`, `Champs_Furnace_Crowd_Pink.jpg`)
