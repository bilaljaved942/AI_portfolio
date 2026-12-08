# Bilal Javed — Portfolio

Static, buildless portfolio (HTML + CSS + plain JS). No install, no framework, no external requests.
Fonts (Instrument Serif, Geist, Geist Mono — SIL Open Font License) are bundled in `assets/fonts/`.

## Run locally

```bash
python3 serve.py   # http://127.0.0.1:3500
```

## Edit content

Everything is in `content.js`: profile, experience, projects, skills, education.
The hero headline and the agent-run steps live in `index.html` / `app.js`.

- `projects[].visual` picks the drawn illustration: `rx`, `shoplift`, `engage`, `refund`.
- `skills[].big` / `wide` control tile size in the bento grid.
- Add `?static` to the URL to turn animations off (for screenshots).

## Deploy

Any static host (Vercel: framework "Other", no build command). Upload everything except `serve.py`.
