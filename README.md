# Debate tracker guides

User guides for [Debate tracker](https://github.com/mikaric-mikaric/debate-tracker), one for each role, in three languages.

| | English | Srpski (latinica) | Српски (ћирилица) |
|---|---|---|---|
| Speaker | [md](en/speaker.md) · [pdf](en/speaker.pdf) | [md](sr-latn/speaker.md) · [pdf](sr-latn/speaker.pdf) | [md](sr-cyrl/speaker.md) · [pdf](sr-cyrl/speaker.pdf) |
| Coach | [md](en/coach.md) · [pdf](en/coach.pdf) | [md](sr-latn/coach.md) · [pdf](sr-latn/coach.pdf) | [md](sr-cyrl/coach.md) · [pdf](sr-cyrl/coach.pdf) |
| Admin | [md](en/admin.md) · [pdf](en/admin.pdf) | [md](sr-latn/admin.md) · [pdf](sr-latn/admin.pdf) | [md](sr-cyrl/admin.md) · [pdf](sr-cyrl/admin.pdf) |

The files in `en/`, `sr-latn/`, `sr-cyrl/` and `images/` are made by the scripts below. Do not edit them by hand.

## How it is put together

- `text/en/` and `text/sr/`: the text, one small file per task (`common/`, `speaker/`, `coach/`, `admin/`). Serbian is written in Latin script; the Cyrillic guide is converted from it with the app's own converter.
- `guides.json`: which files make up each guide, in order.
- `shots/list.js`: every screenshot: who is signed in, what to open, what to show and what to mark.
- `demo/`: starts the app with made-up people and teams, and stand-ins for email, transcription, Google sign-in and Debate Directory, so every feature shows up.
- `build/`: puts the guides together. `pdf.css` is the PDF look, taken from the app.

In the text:

| Write | Gives |
|---|---|
| `{{Sign in}}` | the app's own word for that button, from the app's `public/lang.js`, in bold |
| `![Alt text](shot:login)` | the screenshot `login`, plus its phone version if there is one |
| `![Alt text](shot:@nav)` | the screenshot named under `vars` in `guides.json` for this guide |
| `[[Debate Directory]]` | stays in Latin script in the Cyrillic guide |
| `> **Optional.** ...` | a note in an orange box |

Because button names come from the app, a renamed button changes in the guides by itself on the next build.

## Update the guides

You need Node.js 22.13 or newer and a copy of the app next to this folder (`../debate-tracker`), or set `APP_DIR` to where it is.

```bash
npm install
```

```bash
npm install --no-save playwright && npx playwright install chromium
```

After the app changes:

```bash
npm run check
```

It lists app words that no longer exist and Serbian sections that are missing. Then take new screenshots and build:

```bash
npm run all
```

Smaller steps: `npm run shots -- --only s-tick,login` retakes some pictures, `npm run shots -- --lang en` one language, `npm run build -- --md` only the Markdown files. `npm run demo` starts the demo app on http://localhost:4100 so you can look around; every password is `demo-password-1`.

### Add a new task to a guide

1. Write `text/en/<role>/<name>.md` and `text/sr/<role>/<name>.md`.
2. Add `<role>/<name>` to that role in `guides.json`.
3. If it needs a new picture, add it to `shots/list.js`, then run `npm run shots -- --only <id>`.
4. Run `npm run check`, then `npm run build`.
