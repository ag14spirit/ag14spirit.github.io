# mcfam.cc

Personal CV and digital business card, served by GitHub Pages.

| Path | What | Edit |
|---|---|---|
| `/` | CV / résumé | `index.md` (content), `_layouts/cv.html`, `assets/cv.css` |
| `/vcard/joshuamckenna/` | Digital business card | `index.html`, `card.css`, `card.js`, `joshuamckenna.vcf` |

## Editing the CV

- Role lines are `**Title** \`Dates\`` — the dates float right automatically.
- Bump `updated:` in the front matter when you change anything.
- Wrap extras in `<details class="cv-more" markdown="1">`; they stay on the web page and are left out when printing / saving as PDF.
- **No HTML comments for private notes.** Comments are published in the page source, and everything in this repo (including its history) is public. Keep notes somewhere private.

## Local preview

```sh
gem install jekyll kramdown-parser-gfm webrick
jekyll serve
```
