# Muneeb & Riya – Wedding Invitation

A single-page, mobile-first wedding invitation (plain HTML, CSS and vanilla JavaScript – no build step), personalised from the Ansila & Farseen template. Ready to deploy on Vercel.

**Wedding:** Saturday, 02 January 2027 · Olive Auditorium, Tanur, Malappuram

## Files

| File | Purpose |
|---|---|
| `index.html` | Page content and metadata |
| `style.css` | All styling (colour variables at the top, dress-code colours at the bottom) |
| `script.js` | Settings block at the top, envelope, music, countdowns, calendar, wishes box |
| `firebase-config.js` | Firebase web config placeholders (**you must fill this in**) |
| `firestore.rules` | Firestore security rules to publish |
| `FIREBASE_SETUP.md` | Step-by-step Firebase setup |
| `vercel.json` | Clean URLs + asset caching |
| `assets/` | Images and music (see below) |

## Before you publish – checklist

1. **Firebase** – follow `FIREBASE_SETUP.md` and fill in `firebase-config.js`. Until then the wishes box says it is not connected (it never fakes a send).
2. **Domain** – set your final domain (currently `muneeb-riya.vercel.app`) in `index.html` (canonical, `og:url`, `og:image`, `twitter:url`, `twitter:image`):
   ```bash
   sed -i 's/YOUR-DOMAIN.vercel.app/muneeb-riya.vercel.app/g' index.html
   ```
   WhatsApp needs absolute URLs, so the preview image will not show until this is done.
3. **Photos** – drop in the real images (table below). All current photos are neutral placeholders.
4. **Music** – replace `assets/audio.mp3` with a track you have the rights to use (the bundled one came with the old template).
5. **Venue map** – replace `assets/map.png` with the real venue photo or map. The Google Maps link is a temporary search URL: change `VENUE_URL` in `script.js` (and the three `href`s in `index.html`, used if JavaScript is off) when you have the exact share link.

## Assets (replace in place – no code changes needed)

| File | Used for | Current state | Suggested size |
|---|---|---|---|
| `cover.jpg` | Envelope background | Original plain envelope (no names) | 820 × 1230 |
| `hero-bg.jpg` | Hero background | Neutral dark-green texture | 960 × 1280 portrait |
| `couple.jpg` | Framed photo (invitation) and footer background | Placeholder | 720 × 720 square |
| `gallery.jpg` | Polaroid in Gallery | Placeholder | ~760 × 800 |
| `map.png` | Venue frame (shown square, cropped to fit) | Placeholder map | 1000 × 1000 |
| `audio.mp3` | Background music | Template track, 128 kbps | under ~1 MB |
| `og.jpg` | WhatsApp / social preview | New, with Muneeb & Riya | **1200 × 630** |

Keep photos under ~150 KB (JPEG, quality ~80) for fast loading on mobile data.

## Changing details

Open `script.js` – the **EDIT THESE** block at the top controls names, countdown target (`WEDDING`, IST), calendar month/day, Google Calendar start/end (UTC), venue name/link and the Firestore collection name. Wording that appears in several places (parents, times) is in `index.html`.

Dress-code colours: edit `--dress-1` … `--dress-5` at the bottom of `style.css`.

## Behaviour notes

- Envelope click opens with the upward transition and starts the music (browsers only allow audio after a tap). A small round play/pause button appears bottom-right afterwards.
- Both countdowns tick every second and stop at zero (never negative).
- Calendar is generated in JavaScript; Saturday 2 January 2027 is highlighted. *Add to Calendar* opens Google Calendar with 12:30–3:00 PM IST (`20270102T070000Z/20270102T093000Z`).
- Wishes: stored in Firestore collection `muneeb_riya_wishes`, shown live, newest first (latest 100). Name ≤ 60, wish ≤ 400 characters; empty or identical (same name + wish) submissions are rejected, text is rendered as plain text (no HTML injection).

## Deploy to Vercel

1. Push this folder to a GitHub repository (or run `vercel` from the folder).
2. Import it in Vercel – Framework preset **Other**, no build command, output directory = root.
3. Apply the domain step above, redeploy.

To preview locally: `python3 -m http.server 8000` and open <http://localhost:8000>.
