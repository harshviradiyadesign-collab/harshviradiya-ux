/* ==========================================================================
   HARSH VIRADIYA · PORTFOLIO CONFIG
   --------------------------------------------------------------------------
   Everything you will want to swap lives here: links, images, projects,
   metrics, galleries, pizzas. Change a value, save, refresh. No other file
   needs touching for content updates.

   IMAGES: every path points at /assets/img. Drop your real file in that
   folder (same name) or change the path here. JPG, PNG or WebP all work.

   COPY RULE: keep visible text free of dashes (em, en and hyphens).
   ========================================================================== */

export const CONFIG = {
  name: 'Harsh Viradiya',

  /* ---------- Links ---------- */
  links: {
    linkedin: 'https://www.linkedin.com/in/harsh-viradiya-399b53219',
    resume: 'assets/Harsh Viradiya - Product Designer.pdf',      // put the PDF here
    resumeFileName: 'Harsh Viradiya - Product Designer.pdf',
    email: 'harshviradiya.design@gmail.com',
    phone: '+91 8401522872',
  },

  /* ---------- Hero ---------- */
  hero: {
    greetings: ['Hello', 'नमस्ते', 'કેમ છો', 'مرحبا', 'Bonjour'],   // English, Hindi, Gujarati, Arabic, French
    headline: ['I’m', 'Harsh'],   // shown big behind the desk: one line on desktop, two stacked lines on phones (edit index.html too)
    roles: ['PRODUCT DESIGNER', 'UX/UI DESIGNER', 'SYSTEMS THINKER'],
    bubbleStart: 'heyy!',
    bubbleScroll: 'Looks idle. Actually cutting your checkout from 7 steps to 3 in my head.',
  },

  /* ---------- Selected work (4 projects + 1 private card) ----------
     figma: link opened in a new tab by "View project"
     image: big card image (16:10 works best), thumb: tiny circle image
     metrics: two outcome badges. PLACEHOLDERS: replace with your real numbers. */
  projects: [
    {
      title: 'Industrial IoT Triage',
      subtitle: 'Taming 500+ screaming factory machines before they burn ₹9.4L in downtime.',
      tag: 'Industrial IoT · Ops dashboard',
      metrics: ['734 Alerts → 96 Incidents', '5,000+ Live Sensors'],
      image: 'assets/img/project-iot.jpg',
      thumb: 'assets/img/project-iot-thumb.jpg',
      figma: 'https://www.figma.com/design/69Wbm2PAmasYUe24dsfjr8/Sentimel-OPS?node-id=565-33015&t=ilH0KkAyICaXAlaS-1',
    },
    {
      title: 'Basecamp, Decoded',
      subtitle: 'Turning a wall of marketing text into a 5 second “oh, I get it” homepage.',
      tag: 'SaaS · Homepage redesign',
      metrics: ['7 Tools → 1 Visual Flow', '4 UX Friction Points Fixed'],
      image: 'assets/img/project-basecamp.jpg',
      thumb: 'assets/img/project-basecamp-thumb.jpg',
      figma: 'https://www.figma.com/design/ImdW8hkph9S8F8yxxVfwpN/Basecamp-Redesign?node-id=1576-124&t=tFx0imIM5GwRAKUw-1',
    },
    {
      title: 'Plainwatt Billing',
      subtitle: 'People don’t read utility bills. They scan for one answer, minus the panic.',
      tag: 'Utility · Billing',
      metrics: ['30 Sec Payment Flow', '1 Click Failed Retry'],
      image: 'assets/img/project-plainwatt.jpg',
      thumb: 'assets/img/project-plainwatt-thumb.jpg',
      figma: 'https://www.figma.com/design/J31NMcvXMjykflIYoheyhp/Plainwatt-billing?node-id=1931-374&t=QKioYzEn24Z86l6J-1',
    },
    {
      title: 'Meaning First Fitness',
      subtitle: 'Fitness apps are data rich and meaning poor. This one just tells you what to do next.',
      tag: 'Health · Mobile app',
      metrics: ['4 Competitors Audited', '1 Tap Daily Action'],
      image: 'assets/img/project-fitness.jpg',
      thumb: 'assets/img/project-fitness-thumb.jpg',
      figma: 'https://www.figma.com/design/iYEIYoxHyHduli3H7six1r/Cadence?node-id=248-11238&t=DxMcz7utIW7Lbwki-1',
    },
    {
      title: 'Globeia Booking UX',
      subtitle: 'Stopping checkout drop offs over legal jargon nobody should have to Google.',
      tag: 'Services · Booking flow',
      metrics: ['3 Conversion Leaks Fixed', 'Fixed All In Pricing'],
      image: 'assets/img/project-globeia.jpg',
      thumb: 'assets/img/project-globeia-thumb.jpg',
      figma: 'https://www.figma.com/design/S16o5WQLZo0rtyIarGYLNc/Globeia-UX?node-id=2093-13826&t=azYCnrSIc7Vv4fXP-1',
    },
    {
      private: true,
      title: 'Stealth AI Workflow',
      subtitle: 'Private project',
      tag: 'Under NDA',
      cta: 'Connect to have a look?',
      image: 'assets/img/project-nda.jpg',
      thumb: 'assets/img/project-nda.jpg',
    },
  ],

  /* ---------- About ---------- */
  about: {
    story: ['I started with messy briefs.', 'Then I questioned everything.', 'Now, I design calm systems.'],
    portrait: 'assets/img/portrait.jpg',
    hello: 'Hey, I’m Harsh.',
    paragraphs: [
      'I studied Information Technology, wandered into design, and have spent 3.5+ years turning Enterprise SaaS, FinTech and AgriTech chaos into products people don’t rage quit.',
      'I sweat the information architecture, build Figma systems engineers actually use, and run on chai. Relocation? Already half packed.',
    ],
    journey: [
      {
        when: 'May 2024 to Oct 2026',
        role: 'Product Designer · Farmsetu Technologies, Nashik',
        text: 'Led product UX for a multi role AgriTech SaaS platform and built the Figma design system engineering now ships from.',
      },
      {
        when: 'Mar 2023 to Apr 2024',
        role: 'UX/UI Designer · Qurious Click, Ahmedabad',
        text: 'Shipped responsive web and mobile products for FinTech and agency clients, with reusable components that cut repeated work by ~30%.',
      },
    ],
    footnote: 'B.E. in Information Technology · 3x National Folk Dance Gold Medalist, hence the obsession with flow.',
  },

  /* ---------- Beyond the pixels: galleries ---------- */
  galleries: {
    mountains: {
      title: 'Himalayan Diaries',
      label: 'Snow trails and thin air',
      cover: 'assets/img/himalayas/monastery.jpg',
      items: [
        { src: 'assets/img/himalayas/monastery.jpg', caption: 'A monastery stacked like a perfect type scale.' },
        { src: 'assets/img/himalayas/bridge-pose.jpg', caption: 'Wrapped like a burrito, still found the right angle.' },
        { src: 'assets/img/himalayas/valley.jpg', caption: 'Snow, river, silence. Zero Slack notifications.' },
        { src: 'assets/img/himalayas/jump.jpg', caption: 'Me when the dev says the handoff was pixel perfect.' },
      ],
    },
    anime: {
      title: 'Anime Universe',
      label: 'Character arcs',
      cover: 'assets/img/anime/thumbnail.jpg',
      items: [
        { src: 'assets/img/anime/gear-second.jpg', caption: 'Entering Gear Second the moment a client says “we need this by EOD.”' },
        { src: 'assets/img/anime/auto-layout-fixed.jpg', caption: 'Finally fixed that one broken Auto Layout constraint.' },
        { src: 'assets/img/anime/zero-revisions.jpg', caption: 'Me walking out of a design review with zero revisions.' },
        { src: 'assets/img/anime/post-launch.jpg', caption: 'Post launch energy. Do not ping me on Slack.' },
        { src: 'assets/img/anime/blank-canvas.jpg', caption: 'Staring at a blank Figma canvas until the wireframe speaks back.' },
      ],
    },
    friends: {
      title: '50+ Rewatches',
      label: '50+ rewatches',
      cover: 'assets/img/friends/thumbnail.jpg',
      items: [
        { src: 'assets/img/friends/prototype-approved.jpg', caption: 'That rare Friday when the prototype gets approved on v1.' },
        { src: 'assets/img/friends/auto-layout.jpg', caption: 'Could this Figma file BE wearing any more Auto Layout frames?' },
        { src: 'assets/img/friends/spacing-tokens.jpg', caption: 'Me counting the exact number of spacing tokens in my design system.' },
        { src: 'assets/img/friends/quick-tweak.jpg', caption: 'Me saying “sure, quick tweak” five minutes before dev handoff.' },
        { src: 'assets/img/friends/bold-rebrand.jpg', caption: 'Shipped a bold rebrand nobody asked for. Zero regrets.' },
        { src: 'assets/img/friends/one-pixel.jpg', caption: 'When you accidentally delete one pixel and the whole layout feels off.' },
      ],
    },
    grass: {
      title: 'Touching Grass',
      label: 'Lakes, sunrises and logging off',
      cover: 'assets/img/grass/close-jira.jpg',
      items: [
        { src: 'assets/img/grass/four-px-padding.jpg', caption: 'Convincing the devs that a 4px padding change actually matters, even on an offsite.' },
        { src: 'assets/img/grass/quick-sync.jpg', caption: 'Hiding from the quick 5 minute sync that was definitely going to take an hour.' },
        { src: 'assets/img/grass/testing-waters.jpg', caption: 'Testing the waters before pitching a full redesign to management.' },
        { src: 'assets/img/grass/close-jira.jpg', caption: 'Nature’s polite reminder to close Jira, mute Slack, and log off.' },
        { src: 'assets/img/grass/red-status.jpg', caption: 'The only red status indicator management can’t escalate.' },
      ],
    },
    graphic: {
      title: 'Graphic Work',
      label: 'Manga, posters and type play',
      cover: 'assets/img/graphic/dunes.jpg',   // calm abstract tile cover (not part of the gallery)
      items: [
        { src: 'assets/img/graphic/manga.jpg', caption: 'The Five Minute Tweak. A one page manga, based on true events.' },
        { src: 'assets/img/graphic/swiss.jpg', caption: 'Less, but louder. A Swiss grid poster about restraint.' },
        { src: 'assets/img/graphic/undo.jpg', caption: 'Undo is self care. A two ink riso study of my most used shortcut.' },
        { src: 'assets/img/graphic/space.jpg', caption: 'Spacing is a feeling. Also a token. A type study on the 8pt system.' },
      ],
    },
  },

  /* ---------- Pizza Hall of Fame ----------
     pizzaTile: round pizza shown on the bento card (a square image with a transparent background)
     pizzas: name, style, times eaten, note and photo for each slice in the Hall of Fame */
  pizzaTile: 'assets/img/pizzas/disc.webp',
  pizzas: [
    { name: 'Margherita Napoletana', style: 'San Marzano tomato, fresh mozzarella and basil', eaten: 48, note: 'The design system of pizzas. Simple, consistent, impossible to beat.', img: 'assets/img/pizzas/margherita-napoletana.jpg' },
    { name: 'Farmhouse Veggie', style: 'Sweet corn, crunchy bell peppers, olives and onion', eaten: 44, note: 'Every topping gets a seat at the table. Very multi role.', img: 'assets/img/pizzas/farmhouse-veggie.jpg' },
    { name: 'Peri Peri Paneer', style: 'Fiery peri peri paneer, jalapenos and extra cheese', eaten: 41, note: 'Bold, a little dangerous, needs chai on standby.', img: 'assets/img/pizzas/peri-peri-paneer.jpg' },
    { name: 'Quattro Formaggi', style: 'Mozzarella, cheddar, parmesan and gouda', eaten: 36, note: 'Four cheeses, zero compromises. Like a good stakeholder sync.', img: 'assets/img/pizzas/quattro-formaggi.jpg' },
    { name: 'Peppy Paneer', style: 'Spiced cottage cheese, crisp capsicum and red paprika', eaten: 33, note: 'Reliable, a little spicy, never ships late.', img: 'assets/img/pizzas/peppy-paneer.jpg' },
    { name: 'Smoky BBQ Paneer', style: 'Glazed paneer, caramelized onions and sweet corn', eaten: 29, note: 'Smoky in the best way. Like a launch day war room.', img: 'assets/img/pizzas/smoky-bbq-paneer.jpg' },
    { name: 'Pesto Burrata', style: 'Fresh basil pesto, creamy burrata and cherry tomatoes', eaten: 26, note: 'Soft, rich, gone before the meeting ends.', img: 'assets/img/pizzas/pesto-burrata.jpg' },
    { name: 'Tandoori Paneer Tikka', style: 'Charred tandoori paneer, red onion and mint drizzle', eaten: 23, note: 'Home team favourite. Every slice feels like a boundary.', img: 'assets/img/pizzas/tandoori-paneer-tikka.jpg' },
    { name: 'Mexican Green Wave', style: 'Crunchy onions, crisp capsicum, tomatoes and jalapenos', eaten: 19, note: 'For when the deadline needs a little heat.', img: 'assets/img/pizzas/mexican-green-wave.jpg' },
    { name: 'Mediterranean Feta', style: 'Sun dried tomatoes, kalamata olives, spinach and feta', eaten: 14, note: 'The vacation slice. Low frequency, high delight.', img: 'assets/img/pizzas/mediterranean-feta.jpg' },
  ],

  /* ---------- Testimonials (anonymous, playful) ---------- */
  testimonials: [
    { quote: 'I asked for a button. He gave me a scalable design system with documentation. I am not okay.', by: 'ENGINEER WHO JUST WANTED TO SHIP' },
    { quote: 'Replied to my Figma comment in 4 minutes. At 2am. On a Sunday. Probably holding chai. Touch grass, king.', by: 'PM WITH CONCERNS' },
    { quote: 'He said let’s just simplify it, cut 6 steps out of our workflow, and our support tickets dropped off a cliff.', by: 'FOUNDER, FORMERLY HOPEFUL' },
    { quote: '10/10 would design with again. Even if he keeps saying one more iteration until the spacing feels right.', by: 'A PATIENT STAKEHOLDER' },
  ],

  /* ---------- Visitor pins on the dotted world map ----------
     Pins are saved in the visitor's browser (localStorage).
     For a shared live map, point syncEndpoint at your API
     (GET returns [{name,lat,lon}], POST accepts one pin). */
  pins: {
    storageKey: 'hv_pins_v1',
    seed: [{ name: 'Harsh', lat: 23.03, lon: 72.58, city: 'Ahmedabad, India', owner: true }],
    syncEndpoint: null,
  },
};
