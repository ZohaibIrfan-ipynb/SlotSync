# SlotSync

SlotSync helps a university study group find a time to meet. Each member paints their free hours on a weekly grid. A shared heatmap shows how many members are free in each hour. The app ranks the best three times, the group votes, and the organizer confirms one slot. The meeting can then go to WhatsApp and the phone calendar.

This is the Phase 4 working application for **Applied Human-Computer Interaction (CS3014), Group 39, Section 5D**. It is built from our Phase 4 Figma file (`HCI Phase 4.fig`).

## Run it

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
npm install
npm run dev        # opens on http://localhost:5173
```

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and builds a static site into `dist/`. It runs from any static host, including GitHub Pages. |
| `npm run preview` | Serves the built `dist/` folder locally. |
| `npm test` | Runs the unit tests for the scheduling logic (`src/lib/model.test.ts`). |

On a laptop the app is drawn inside a phone frame. On a phone it fills the screen, and it can be added to the home screen.

## Test login

There is no back end yet, so no SMS is sent.

- **Phone number:** any 10-digit Pakistani mobile number after +92 that starts with 3, for example `300 1234567`. Email sign-in also works with any valid address.
- **Verification code:** `123456`. The screen shows this code. Any other code shows the wrong-code error.
- **Fingerprint:** works only after one normal sign-in on the same browser, as on a real phone.

**Shortcut for the demo:** open `http://localhost:5173/?demo=1#/home` to start signed in with the sample data. Add `&dark=1` for dark mode or `&lang=ur` for Urdu.

**Showing the error and offline states:** go to Profile → Settings → Demo → *Simulate no connection*. The same states also appear if you really go offline.

## What works

All 19 screens (S01–S19) from the Figma file, with real navigation, including the Back buttons and the bottom tab bar.

1. **T1 Mark availability:** onboarding with consent, sign-in, timetable setup or `.ics` import, then painting My Week with two brushes. Painting supports tap and drag, Undo, Copy last week and Save.
2. **T2 Find a time and confirm:** group heatmap with *free/total* counts in every cell, *Who's free* names, and the 1-hour, 2-hour and All-free filters. Then the three best slots, propose, a live vote with tie-breaking, confirm, the meeting detail page, a calendar file, WhatsApp share, and a study-room request or a cancellation.
3. **T3 Create group and invite:** a name and course with validation, an invite link, a real QR code, WhatsApp share, then group detail, remind non-responders, and leave group with Undo.

Also included:
- Notifications with dismiss and Undo, and per-group mute.
- Profile with name editing.
- Settings: colour-blind palette, dark mode, English or Urdu with a right-to-left layout, and deleting your data with a typed `DELETE` confirmation.
- Help & FAQ with search.

**Data.** All data is local. `src/lib/model.ts` holds the sample groups and members. Everything you change is saved in the browser's `localStorage`. The HCI Project heatmap is built from per-member availability and reproduces the Figma counts exactly; a unit test checks this.

## Not built yet

- There is no back end. Sign-in, other members, votes and room requests are simulated on this device.
- Urdu covers the tab bar, Home, Profile and Settings. The scheduling screens are still in English.

## Project layout

```
src/
  lib/model.ts       data model, sample data, heatmap / best-slot / vote logic, .ics import and export
  lib/model.test.ts  unit tests
  store.tsx          app state saved to localStorage, toasts, online/offline
  i18n.ts            English and Urdu labels
  components/ui.tsx  TopBar, BottomNav, Dialog, Toasts, banners, heatmap colours, QR code
  screens/S01…S19    one file per screen, named after the Figma screen IDs
  styles.css         design tokens from the Figma Design System page (light and dark)
```

## Who built what

The Phase 4 work split also applies to the app. Each member owned, reviewed and tested the screens they designed:

- **Muqarab Mustafa (24F-0635):** S01–S04, S14, S15 and S17; flow T1.
- **Saadullah Rashid (24F-3023):** S05–S09; flow T3.
- **Zohaib Irfan (24F-0741), group leader:** S10–S13, S16, S18 and S19; flow T2.

Claude (Anthropic) generated the code from our Figma file and report. We ran it, tested each flow and take responsibility for it. This is declared in the Phase 4 report.

## Credits

- Fonts: Inter by Rasmus Andersson, and Noto Nastaliq Urdu by the Noto Project. Both are under the SIL Open Font License 1.1 and are bundled through `@fontsource`.
- Icons: [Lucide](https://lucide.dev), ISC licence.
- QR codes: [`qrcode`](https://www.npmjs.com/package/qrcode), MIT licence.
