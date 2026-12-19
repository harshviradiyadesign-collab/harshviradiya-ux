# Harsh Viradiya Portfolio: full project context

Give this file and the project zip to any Claude chat. It explains what the site is, how it is built, every design decision made so far, and the rules to keep when editing.

---

## 1. How to hand this to a new Claude chat

1. Download `HarshViradiyaPortfolio.zip`. It contains the full website, including this file.
2. Open a new chat, attach the zip, and paste the message below.

```
This zip is my portfolio website (plain HTML, CSS, JS, Three.js, no build step).
Unzip it, read CLAUDE_CONTEXT.md fully before doing anything, then serve the folder
with `python3 -m http.server 8765` and check it in a headless browser.
Keep every rule in the "Rules" section. When you change something, give me back
the full updated zip. My first request is: <write your change here>
```

3. Ask for one change at a time and check each result.

### Running it yourself
- The site uses ES modules, so it must be served over http. Opening `index.html` directly from disk will not work.
- Run it locally from the folder: `python3 -m http.server 8765`, then open http://localhost:8765
- Add `?test` to the URL (http://localhost:8765/?test) for a faster intro, no smoothing, and `window.__hero` exposed for debugging.

### Deploying to harshviradiya.com
The site is fully static, with no build step and no server code.
- **Vercel or Netlify:** drag the unzipped folder onto the dashboard, or connect a GitHub repo with the folder at its root. There is no build command and the output directory is the root.
- Then point the domain's DNS at the host.

---

## 2. What the site is

An Awwwards-style, scroll-driven portfolio for **Harsh Viradiya**, a Product / UX designer with 3.5+ years in Enterprise SaaS, FinTech and AgriTech.
- The original reference was G S Varsha's portfolio (gsvarsha.vercel.app). It was a reference only; nothing was copied.
- Mood: warm desert palette, calm, playful, witty copy.
- Priority: desktop first, but fully responsive down to 390px phones.

### Page flow, top to bottom
1. **Intro.** "Hello" rolls through greetings: English, Hindi, Gujarati, Arabic, French.
   - Each greeting slides in for 336 ms and holds for 574 ms.
   - After that, the 3D scene builds piece by piece.
2. **Hero.** The title "I’m Harsh" in PP Fragment Glare Regular (400), centered above the desk: one line on desktop, two stacked lines on phones like the reference (18.5vw, about 66px on a 360px phone). Role lines come in on scroll (staggered left on desktop, centred on phones). The 3D desk starts turned a little (its right end nearer, Harsh right of centre, `R0 = -.55` in `scene.js`) and every scroll keeps turning it the same way into the camera orbit (`R = -.7`), never back and forth.
   - A clay-style 3D desk scene in Three.js. Its pieces pop in one by one with a smooth easeOutBack, never dropping or bouncing. The pieces are:
     - wood platform and desk
     - chair and mascot
     - MacBook-style laptop with no logo
     - chai cup, plant and an original figurine
     - book and notes
     - phone and white earbuds case
   - A speech bubble appears next to the mascot's head with "heyy!". When the visitor idles, it shows a UX joke instead.
3. **Camera dive.** Scrolling opens the laptop lid and the camera dives into the screen.
   - The real DOM "Selected work" page is mapped onto the laptop screen with a CSS `matrix3d` homography (4 point quad).
   - When the dive ends, that page fills the viewport exactly. This makes a **seamless handoff with no visible transition**, which was a hard requirement.
   - The screen texture is drawn by measuring the live DOM, so it matches pixel for pixel.
4. **Selected work.** Its title is a sticky band pinned at the top.
   - Below it is a stacked project card deck: 5 projects (Industrial IoT Triage, Basecamp Decoded, Plainwatt Billing, Meaning First Fitness, Globeia Booking UX) plus an NDA card.
   - Each card shows a designed mockup of the real screens (`assets/img/project-*.jpg`, 2400×1500), the title, subtitle and two metric pills. An "Open in Figma ↗" button in the top right corner opens the Figma file in a new tab (on phones it becomes a round ↗ icon).
   - The NDA card button, "Connect to have a look?", opens a modal titled "<project> is private.". It has two buttons:
     - **Email me** copies the email address and shows a toast.
     - **LinkedIn** opens the profile.
5. **About.**
   - Scroll-swapped story lines at 68px: "I started with messy briefs." / "Then I questioned everything." / "Now, I design calm systems."
   - A painted portrait (Harsh with a puppy in the mountains) inside a morphing blob.
   - A small clay mascot next to the portrait waves when hovered.
   - Bio paragraphs, a career journey list and a footnote.
6. **Toolkit sentence.** Big serif text with app icons that grow in between the words, popping in with a spring on scroll. The sentence:
   > I architect systems in Figma, untangle chaos in FigJam, outthink dead ends with Claude and ChatGPT, ethically borrow inspiration from Awwwards, hoard Medium articles I swear I'll read tonight, and fuel every sprint with Pizza.
7. **Beyond the pixels.** A bento grid of six tiles:
   - **Himalayan Diaries:** 4 real photos. The lightbox shows each photo full size and uncropped in a horizontal strip, with a centred active photo, arrows, keyboard and swipe. There are no tabs.
   - **Pizza Hall of Fame:** a dark card styled like a vinyl record, with a real round pizza that spins slowly. It opens a list of 10 real pizza photos ranked by times eaten. The popup uses one scroll only.
   - **50+ Rewatches** (the Friends tile) and **Anime Universe:** real meme stills with design jokes as captions, written by Harsh.
   - **Graphic Work:** 4 original pieces. A one page manga ("The Five Minute Tweak"), a Swiss grid poster, a two ink riso poster and a spacing type study. Their source HTML is not in the zip; they are flat JPGs.
   - **Touching Grass:** 5 of Harsh's own lakeside photos in `assets/img/grass/` (friends on a rock, looking out at the lake, a hand in the water, a palm sunset, a red sun over the valley), each with an office joke caption written by Harsh. The cover is the palm sunset (`close-jira.jpg`). Photos were resized to 1800px on the long side with all metadata stripped.
   - Desktop grid (3 columns): `"mtn pizza anime" "mtn friends anime" "graphic friends grass"`. Tablet (2 columns): `"mtn anime" "pizza anime" "friends graphic" "friends grass"`.
8. **Testimonials.** "Kind words, mild threats." Witty anonymous quotes.
9. **Contact footer.** A liquid droplet transition drips in from the top.
   - Quote: “Let’s make the complicated / feel completely obvious.” The curly quotation marks are part of the text in index.html; the closing mark sits on the terracotta line, so it takes that colour.
   - Buttons: LinkedIn, Email me (copies the address) and Resume (downloads the PDF).
   - A pill reading "Happy to relocate anywhere".
   - A footer sand play: grains fall and pile up, and clicking makes a burst.
   - A meditating mascot plus a globe. The globe opens a dotted world map guestbook where visitors drop a pin. Pins are stored in localStorage.
   - The mascot and its mat sit in a `seat` group drawn at 1.18 scale (scene.js, `createZen`), so the mascot reads bigger while the globe keeps its own size. `.hit-mascot` (9%, 4%, 46% × 78%) is fitted to it. The tap bubble sits beside the head: desktop `left 44%, top -16%`; phones `left 54%, top -10%, 170px wide`, and on phones the zen is lifted above the rally prompt while awake.
   - The globe is drawn at 0.78 scale beside the mascot (`globe.scale` in `createZen`, scene.js). Its click area `.hit-globe` (63%, 49%, 19% × 36% of the zen box) and the `.globe-tip` (60%, 30%) are fitted to that size; change all three together.
   - A retro pixel badminton game, "YOU vs HARSH".

---

## 3. File map

```
index.html            All markup. Sections: nav, hero stage, screen (work), about,
                      toolkit, beyond (bento), words (testimonials), contact, modals, toast.
css/site.css          All styles. Design tokens at the top (:root). Mobile rules in @media blocks.
js/config.js          ALL CONTENT: links, hero text, projects, about copy, journey,
                      galleries, pizzas, testimonials, map pins. Edit content here first.
js/main.js            Orchestration: scroll timeline, hero/dive/homography, drawScreen(),
                      intro greeting roll, story lines, toolkit sentence + ICONS map,
                      bento, lightbox, pizza modal, NDA modal, contact drip,
                      custom scrollbar, cursor, toasts, resume download.
js/scene.js           Three.js scene: clay materials, mascot, laptop, desk props,
                      camera paths (CatmullRom), build-in pops, about mascot (wave),
                      footer zen mascot + globe.
js/sand.js            WebGL ambient sand-gradient shader (slow drift + film grain).
js/sandfall.js        Footer falling-sand canvas toy.
js/game.js            Pixel badminton game (canvas 960x504 at 320x168 logical, scale 3).
js/worldmap.js        Dotted world map + PinStore (localStorage).
vendor/               three.module.js (0.160), RoundedBoxGeometry, RoomEnvironment, lenis.min.js.
fonts/                PP Fragment Glare (Light/Regular/ExtraBold) woff2, Manrope woff2,
                      greeting subsets (Devanagari, Gujarati, Arabic).
assets/img/           portrait.jpg, project-*.jpg, himalayas/*.jpg, pizzas/*.jpg + disc.webp,
                      anime/*, friends/*, graphic/*.
assets/data/world-dots.json   Raster of land dots for the map.
assets/Harsh Viradiya - Product Designer.pdf
```

### Where common edits go
| Change | Where |
|---|---|
| Any text, link, project, testimonial, pizza or gallery photo | `js/config.js` |
| Toolkit sentence and its icons | `js/main.js`: the `T` array and the `ICONS` map |
| Greeting speed | `js/main.js`: `const MOVE = … , HOLD = …` in the intro |
| Hero 3D objects, sizes, pop timing | `js/scene.js` (build schedule in `HeroScene`) |
| Scroll pacing of hero, dive and work | `js/main.js`: the `PH_UNITS` object |
| Section spacing | `css/site.css`: `--head-gap` and `--eyebrow-gap` in `:root` |
| Colors and fonts | `css/site.css` `:root` tokens |

### Adding a gallery photo
Put the file in `assets/img/...`, then add `{ src, caption }` to the gallery's `items` in `config.js`. The lightbox sizes each photo by its own shape automatically.

### Adding a pizza
Add `{ name, style, eaten, note, img }` to `pizzas` in `config.js`.

---

## 4. Design system

- **Palette.** Alabaster background `#EEE8DF`. Ink `#221C17` for text. Terracotta accent `#B9603F` (`--terra`). Sand gradient backgrounds. Dark cards `#24201D`.
- **Headings.** PP Fragment Glare, from the client's own font files. The hero name uses Light.
- **Body text.** Manrope.
- **Eyebrow labels.** Manrope 600, 13px, uppercase, letter spaced.
- **Story lines.** 68px, or 42px under 640px.
- **"Selected work" title.** About 52px.
- **Spacing.** One shared gap between every section heading and its content (`--head-gap: clamp(140px, 20vh, 220px)`), plus a fixed eyebrow gap. Keep these consistent everywhere.
- **Navigation.** A frosted glass pill: strong blur (32px) with mostly white glass (62 to 48% white, 70 to 56% on phones) so the rose hero never tints it orange, a light inner highlight, an almost solid white chip for the active item and a soft white highlight on hover. Desktop and tablet keep the full Work, About, Contact | Resume pill.
  - On phones (640px and below) it becomes a compact nav: the name on one line on the left (17px, 16px at 380px and below) with 24px side padding (20px at 380px and below), and a light cream glass pill on the right with "Resume | Menu" (13px) plus a two line icon (long ink line, short terracotta line) that turns into an X while the label reads "Close".
  - The menu is a small cream dropdown under the pill: Work, About and Contact in the serif (current section in terracotta), then small Email (mailto) and LinkedIn links from `config.js`. It closes on a link, a tap outside, or Escape. Markup is `#menuBtn`, `#mMenu`, `#mScrim` in `index.html`, logic is `initMenu()` in `main.js`.
- **Background.** The sand shader (`js/sand.js`) is a diagonal gradient matched to the reference, one shade lighter: dusty rose `#D1AD97` in the top left, `#E2D1C2` through the middle, cream `#F5F0E9` toward the bottom right, with slow drift and animated film grain. The CSS fallback on `.frame` matches it.
- **Phones (640px and below).**
  - Frame corner radius 12px (`--radius`), frame margin 8px. The hero stage is `100svh` (the visible screen with the browser bars showing) and the 3D canvas, the laptop screen texture and the work page are all sized to the stage itself (`L.sw`, `L.sh` in `main.js`), so nothing is stretched or hidden under the bars. The frame keeps its margin and rounded corners all the way through the dive and the work section (the stage is clipped to it), so everything scrolls inside the frame. On phones the camera uses the same view as desktop, fitted to the width and set a little lower under the name (`HeroScene.resize`).
  - One shared heading to content gap of 48px (`--head-gap`) in About, Beyond the pixels and Testimonials. Story lines are 10vw (30 to 42px). The About story starts higher and rises with the section, so there is no empty stretch after Selected work.
  - About portrait (Harsh with the dog) on phones and tablets (900px and below) is 72vw wide, up to 340px. The photo and the mini mascot at its lower left are centred together as one group: the mascot sits at `left: -18%` and the photo has a matching left margin. Desktop is unchanged.
  - The toolkit sentence shows its icons inline with no pop in animation (desktop keeps the spring pop).
  - Beyond the pixels is a two column bento: Himalayan Diaries tall on the left, Anime and Friends stacked on the right, the Pizza record wide, then Touching Grass and Graphic Work as two square tiles side by side.
  - The contact footer is a content height panel right after the last testimonial (not a full screen pinned stage). The drip flows out of its top edge as it scrolls in. The meditating mascot is larger (250×188 canvas) with "Fancy a rally?" beside it and the copyright centred below.
- **Menu scrolling.** Nav links (Work, About, Contact, and the phone menu) glide with a sine ease in and out, so they start gently and land softly with no slow crawl. Duration grows with distance: `clamp(.5 + sqrt(distance in screens) × .28, .6, 1.4)` seconds, so even Work to Contact arrives in about 1.4s (`scrollToY` in main.js).
- **Favicon.** A rounded light sand gradient tile with the PP Fragment Glare "H" in ink: `assets/favicon.svg` (main), `favicon.ico` (16, 32, 48) at the root, `assets/icon-192.png` and `assets/apple-touch-icon.png` (180, square). The H is the real font outline, so it needs no font to render.
- **Hero title mask.** `.headline .mask` has .16em of top headroom so round letter tops are never clipped by the reveal mask.
- **Speech bubble.** 15px text in a cream bubble with a fine `#E4D8CC` outline, tail included.
- **Private project card.** The whole Stealth AI Workflow card opens the private project note, not just its "Connect to have a look?" line.
- **Graphic Work cover.** The tile uses `assets/img/graphic/dunes.jpg`, a calm sunset over sand dunes in the site palette. It is only the tile cover, not a gallery item.
- **Mobile type.** Small labels on phones are at least 12px. The contact quote is 9.2vw (30 to 40px) and wraps into four balanced lines on phones.
- **Cursor.** A 38px ring with a 1.5px terracotta border and a very light terracotta fill.
- **Scrollbar.** The native page scrollbar is hidden. A custom 2px line sits on the right edge and widens to a terracotta thumb on hover. It can be dragged or clicked.
- **Motion.** Smooth eased motion only. Pops use easeOutBack; never use drops or jumpy bounces. Respect `prefers-reduced-motion`.

---

## 5. Rules (keep these on every edit)

1. **Never use dashes in visible copy.** No hyphen, en dash or em dash used as punctuation in text the visitor sees. Use commas, periods or "to" (for example "May 2024 to Oct 2026").
2. **Never write "no sponsorship needed".** It is not true. On relocation, only say "Happy to relocate anywhere", with no countries named. This includes the meta description in index.html.
3. **No Apple logo and no exact Apple product designs.** The laptop is generic MacBook style, the earbuds case is white and generic, and the phone is generic.
4. **No copyrighted characters.** For example no Zoro or Luffy. The desk figurine stays original.
5. **The hero to work handoff must stay seamless.** There must be no visible transition or swap. If you touch the dive, keep the homography, the viewport-shaped screen region and the exact DOM texture.
6. **The hero text appears only after the greetings end.**
7. **Desktop first, then check mobile at 390×844.**
8. **Keep all content in `config.js`.** Do not hardcode copy in `main.js` unless it is UI chrome.
9. **Keep the tone of new copy.** Witty, UX-flavoured, a little sarcastic, never mean.
10. **Check after every change.** Serve the site, load `?test`, scroll to the changed part, take screenshots at 1440×900 and 390×844, and check there are no console errors.

---

## 6. Known gaps / TODO

- **Copyright.** The Friends and anime images are stills from TV shows and anime, so they are copyrighted.
- **Guestbook pins.** They are stored per browser (localStorage) only. A shared guestbook would need a small backend.
