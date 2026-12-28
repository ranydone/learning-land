# 🌈 Pogogy

A colorful, **voice-guided learning website for a 5-year-old (KG1)**. Content
**refreshes every day** so there is something new to play with each morning — no
two days feel the same.

Built with plain HTML, CSS and JavaScript. **No build step, no installation, no
ads, no tracking.** It works offline once loaded and runs great on a phone,
tablet or computer.

## 🎮 What's inside

| Game | Skill | Examples |
|------|-------|----------|
| ⭐ **Daily Play** | A mixed set that is the *same all day, new each day* | A bit of everything |
| 🔢 **Numbers** | Counting, comparing, sequencing, adding | "How many apples?", "Which is bigger?", "What comes next?", "1🍎 + 2🍏 = ?" |
| ➕ **Add Up** | Basic addition (sums to 10) | Two groups of objects to count, shown with the number sentence ("3 + 5 = ?"), plus simple word problems and "one more". Read aloud as "count them all" |
| 📅 **Days & Months** | Calendar sequence & totals | Days of the week (Mon–Sun) and months (Jan–Dec): what comes next/before, the missing one, which comes first, and how many days in a week / months in a year |
| 🕐 **Tell Time** | Clock reading & time of day | Interactive analog clock: first "Make it 3 o'clock!" (tap the number to set the hand), then read the clock, plus morning/afternoon/night |
| 🔤 **Alphabets** | Letter recognition & phonics | "Apple starts with…?", "Find the letter B", "What comes after C?" |
| 🍎 **Fun Quiz** | World knowledge & reasoning | Animal sounds, "Which is a fruit?", odd-one-out, colors, real-life situations |
| 🧠 **Think & Code** | Logic / early coding | Continue the pattern, odd one out, biggest/smallest, "what happens first?", more/fewer |
| 🏭 **Sorting Factory** (inside Think & Code) | Coding: IF / ELSE, AND, ELSE IF, debugging | Build a picture rule ("IF 🔴 → 🐰, ELSE → 🐻"), press Go and watch it check every toy. A wrong rule really runs, so the child sees the mistake and fixes it. The next card is always named and spoken. Ends with a free round to invent their own rule. Code lives in `js/factory.js` |
| 📖 **Story Time** | Listening, values, imagination | Read-aloud picture stories (Thirsty Crow, Tortoise & Hare, Lion & Mouse…) each ending in a gentle moral. A new story each day, plus a "New Story" button |
| 🧩 **Memory Match** | Matching, focus, vocabulary | All cards stay face-up — tap two of the same picture to pair them; each picture's name is read aloud, so she learns words while she plays |
| 🕷️ **Web Hero** (Games hub) | Number sense, counting, adding | Webby the spider hero swings between buildings — tap the building with the right number ("Swing to number 7!", "How many bugs?", "What comes after 4?", "3 + 2 = ?"). 6 swings, then Webby saves the kitty |
| 🕸️ **Web Crossing** (Games hub) | Planning, directions, step-by-step thinking | An 8×8 chess-style board: move the 🐞 one step at a time (arrows or tap a square) from the bottom row to the 🌸 on top. Three spiders on the left edge each web a whole row; stepping into a web first cuts it ✂️, the next step moves in. After the ladybug moves, the spiders shift a row and re-spin their webs. Starter: spiders shift every 2 moves; Growing: every move; Champion: thick webs need 2 cuts. Code lives in `js/webcross.js` |
| 🔷 **Shapes & Space** | Spatial reasoning (a strong predictor of later maths & science) | Three games: **Shape Builder** — drag squares, triangles, circles into a picture outline (house, rocket, castle…; higher ranks must turn pieces and skip a spare); **Which is Turned?** — find the same picture turned, not mirror-flipped; **Spot the Difference** — tap what changed between two scenes |
| 🧩 **Puzzles** | Visual reconstruction, shape & spatial problem solving | Eleven puzzles over 12 code-drawn pictures, cut into 9 → 12 → 16 pieces as the child's rank grows: **Jigsaw** (real knobbed pieces), **Picture Grid**, **Spin Tiles** (52 pictures — 40 extra just for it), **Swap Tiles**, **Slide Puzzle**, **Picture Strips**, **Missing Piece** (pick the piece that fits by shape *and* picture), **Shadow Match**, **Block Fit** (fill a shape with blocks), **Copy the Pattern** (example always on screen; more colours as the child grows), **Connect the Dots** (30 dot-to-dot pictures, 6–18 dots; tap or drag 1, 2, 3… to reveal the picture). Code lives in `js/puzzles.js` |
| ✏️ **Spell It** | Spelling, letter order, phonics | An A–Z board of picture words (2–6 per letter). Pick a letter — "A is for Apple 🍎" — and put the letters into the boxes in order (tap or drag). Starter shows faint letters; Growing adds decoy letters; Champion uses longer words, hides the written word, and offers a 💡 hint. Finished letters get a ⭐. Code lives in `js/spell.js` |
| 🌅 **My Day** | Daily routines & good habits | Drag/tap picture tiles into the right order (Morning, Bedtime, Wash Hands, Get Ready for School, Plant a Seed, Eat an Apple) — sequencing everyday behaviour |

### Why "Think & Code" counts as coding for a 5-year-old
Early coding is really **logical thinking**: spotting patterns, sequencing steps
in order, sorting, and comparing. Those are exactly the puzzles in this section —
the building blocks every programmer uses, taught at a KG1 level. (See
`PARENTS.md` for the full learning plan and a 30-minute routine.)

## 🎚️ Adaptive difficulty (auto)
There's **no manual level picker** — games get harder automatically as the child
earns stars, so each account progresses at its own pace. Three stages:
- **Starter** (new) — numbers to ~10, add to 10, o'clock, short patterns, 6-pair memory
- **Growing** (80+ stars) — numbers to 20, **subtraction**, **half-past** time, upper/lowercase letters, opposites, longer patterns, 8-pair memory
- **Champion** (250+ stars) — numbers to 50, bigger add/subtract, longest patterns, 10-pair memory

## 🏅 Levels (earned by stars)
The profile shows a named **level/rank** that grows with total stars, and a
**"Level Up!"** celebration pops on the finish screen when a new one is reached:

`🌱 Seedling` → `🌿 Sprout` (30) → `🌼 Blossom` (75) → `⭐ Little Star` (150) →
`🌈 Rainbow Kid` (250) → `🚀 Rocket Star` (400) → `🏆 Champion` (600) → `👑 Superstar` (900)

Game difficulty is tied to this rank (`currentLevel()`), and everything is derived
from `getTotal()` (per-account star total) — the seed for future AI/ML
personalization. Points are stored **per signed-in account** (`ll_points_<uid>`),
so accounts never share totals.

## 🔐 Accounts, profiles & points (optional)
Add **Google sign-in** so each child gets a profile and their **points are saved
to the cloud** and follow them across devices. Powered by Firebase Auth +
Firestore, all from the static site. Setup: [SETUP-FIREBASE.md](SETUP-FIREBASE.md).
Until configured, the app shows the on-device "Play without signing in" flow.

Tap the **👤** button on the home screen to see the profile: name, school, total
stars, today's stars, and a level badge.

## 📋 Signup tracking (optional, simpler)
Prefer no logins? The **"Play without signing in"** screen can log the child's
name, school, and optional parent contact to a free Google Sheet —
see [SETUP-SIGNUPS.md](SETUP-SIGNUPS.md).

## 🗣️ Made for pre-readers
- **Every question is read aloud** automatically (tap 🔊 to hear it again).
- **Pictures and emojis first**, words second — she can play before she can read.
- **Big, tappable buttons**, instant happy feedback, stars and confetti rewards.
- ⭐ Stars earned are saved per day to celebrate progress (no account needed).

## ▶️ How to use
- **Online:** just open the live link (GitHub Pages — see below).
- **On this computer:** double-click `index.html`.
  *(Tip: the read-aloud voice works best when opened through the live link or a
  simple local server, because some browsers block speech on `file://`.)*

Tap the name (top-left) to personalize the greeting.

## 🌐 Live site
Once GitHub Pages is enabled, the site is live at:

> `https://<your-username>.github.io/<repo-name>/`

## 🛠️ Project structure
```
Logical Study/
├── index.html        # screens: Home, Play, Done
├── css/style.css     # kid-friendly theme
└── js/
    ├── rng.js         # seeded random -> daily-refreshing content
    ├── content.js     # the picture/word banks (easy to extend)
    ├── generators.js  # the academic question logic
    └── app.js         # flow, voice, scoring, confetti
```

Want more content? Add items to the banks in `js/content.js` — the games pick
them up automatically.

Made with ❤️.
