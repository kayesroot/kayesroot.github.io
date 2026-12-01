# kayesroot.github.io

Personal portfolio for **Shakhawath Hussain Kayes** — plain HTML/CSS/JS on [GitHub Pages](https://kayesroot.github.io/).

## Run locally

```bash
cd kayesroot.github.io
python3 -m http.server 8080
```

Open `http://localhost:8080`. Core content remains readable with JavaScript disabled.

## Edit content

1. **Primary copy for SEO:** edit sections in `index.html` (About, Skills, Experience, Projects, Education, Contact).
2. **Terminal / palette data mirror:** `js/content.js` (`window.SITE`).

Keep both in sync when you change experience or projects.

## Deploy

Push to `main`. GitHub → Settings → Pages → branch `main` / root.

## Notes

- No framework, no build step
- Self-hosted fonts (JetBrains Mono + Space Grotesk)
- OG image: `assets/img/og.png` (1200×630)
- Phone number is not on the public site
- `telegram-worker/` is unused by the current UI (local terminal only)

## License

Portfolio code for this site. Fonts: OFL. OG artwork generated for this project.
