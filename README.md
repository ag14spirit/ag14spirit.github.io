# mcfam.cc

Personal CV and digital business card, served by GitHub Pages.

The card should hand over a contact quickly on any connection, and stay quiet
while doing it. Read [PRODUCT.md](PRODUCT.md) before changing how it looks or behaves.

| Path | What | Edit |
|---|---|---|
| `/` | CV / résumé | `index.md` (content), `_layouts/cv.html`, `assets/cv.css` |
| `/vcard/joshuamckenna/` | Digital business card | `index.html`, `card.css`, `card.js`, `sw.js` (offline copy), `joshuamckenna.vcf` |

## Editing the CV

- Role lines are `**Title** \`Dates\`` — the dates float right automatically.
- Bump `updated:` in the front matter when you change anything.
- Wrap extras in `<details class="cv-more" markdown="1">`; they stay on the web page and are left out when printing / saving as PDF.
- **No HTML comments for private notes.** Comments are published in the page source, and everything in this repo (including its history) is public. Keep notes somewhere private.

## Changing contact details

1. Edit `vcard/joshuamckenna/joshuamckenna.vcf`.
2. Edit `vcard/joshuamckenna/index.html`: the visible text and the `tel:`, `sms:` and `mailto:` links.
3. Redraw the QR codes: `pip install segno`, then `python3 tools/make_qr.py`.
4. Remake the lock screen wallpapers: `node tools/make_wallpaper.js` (setup notes are at the top
   of the script), then save the new images from `tools/out/` to your phone.

## Local preview

```sh
gem install jekyll kramdown-parser-gfm webrick
jekyll serve
```
