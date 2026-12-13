# SnapYoga — Brand Cosmetics Guide

> **Source of truth for SnapYoga's visual identity.** Read this before any UI or design work
> so every new surface keeps reading as one considered, breathing whole across both themes.
> A rendered, interactive version lives in [`brand-guide.html`](./brand-guide.html) (open in a browser).
>
> The live values live in two places — **if this doc and the code disagree, the code wins;
> update this doc to match.**
> - **App** — [`src/app/globals.css`](../src/app/globals.css) (`.sy-*` layer) plus the components
>   that carry their own styling: [`glossy-button.tsx`](../src/components/ui/glossy-button.tsx),
>   [`app-shell.tsx`](../src/components/layout/app-shell.tsx), [`page-loader.tsx`](../src/components/layout/page-loader.tsx).
> - **Marketing site** — [`marketing/index.html`](../marketing/index.html), whose `.band-light` /
>   `.band-dark` blocks hold the most complete expression of the two-theme system.

---

## Essence — Listen · Guide · Activate

SnapYoga should feel like a slow exhale: **warm, unhurried, quietly premium**, never clinical or
loud. The mood is a candle-lit studio at dusk, not a fitness tracker. Restraint is the house style —
generous space, one accent doing the work, motion that breathes rather than blinks.

Two moods, one identity. **Light** is a soft lavender morning; **dark** is an amber-lit evening.
Every element must be designed for both — never invert one into the other.

---

## Colour — two themes

The whole palette hangs off one full-bleed gradient background per theme. Amethyst leads in light;
warm gold leads in dark. Copy these values exactly.

### Light (lavender morning)

| Role | Value | Use |
|------|-------|-----|
| Background | `linear-gradient(175deg,#AEB0C0 0%,#A8A8BC 35%,#A3A0B8 70%,#9E9AB4 100%)` | full-bleed page gradient |
| Amethyst | `#320E3B` | text, icons, filled buttons, accents |
| Amethyst — lift | `#4A2E6B` | top stop of the primary-button gradient |
| Amethyst — hover | `#43154f` | filled-button hover |
| Cream | `rgba(255,248,235,0.96)` | hero titles **on the bare gradient only** |
| Glass | fill `rgba(255,255,255,0.12)` · hairline `rgba(255,255,255,0.40)` | frosted cards (app) |
| Splash | `#A8A8BC` | full-screen loader ground (the gradient's mid stop) |

The light ground's four stops are **monotonic and narrow on purpose**. An earlier version
travelled much further and bounced (lightness ran 176 → 157 → 168 → 155), which on a page-height
fixed background read as two different colours stacked — grey at the top, violet at the bottom —
with a visible seam across the middle. Keep each channel falling steadily and keep the hue swing
small; the lavender should drift, not change.

### Dark (ink evening)

| Role | Value | Use |
|------|-------|-----|
| Background | `linear-gradient(175deg,#1a1210 0%,#0D1821 55%,#1a0f1e 100%)` | full-bleed page gradient |
| Gold | `rgba(193,154,107,*)` | accent, icons, highlights |
| Gold — lift | `rgba(214,178,130,*)` | top stop of gradients, nav indicator |
| Parchment | `rgba(255,240,215,*)` | text (≈0.90 heading, ≈0.66 body, ≈0.44 muted) |
| Glass | fill `rgba(255,240,215,0.05)` · hairline `rgba(193,154,107,0.18)` | frosted cards (app) |
| Splash | `#0D1821` | full-screen loader ground |

### The token vocabulary

The marketing site names every one of these, and new work should reach for the **name**, not the
literal. A section that reads from tokens restyles itself when it moves between grounds — this is
how the collectibles section was moved onto ink without writing a single colour.

`--ground` · `--accent` · `--accent-strong` · `--accent-soft` · `--accent-faint` ·
`--title-on-ground` · `--text-strong` · `--text-body` · `--text-muted` ·
`--glass-fill` · `--glass-line` · `--glass-edge` · `--glass-shadow` ·
`--inset-fill` · `--inset-line` · `--btn-fill` · `--btn-fill-hover` · `--btn-text` ·
`--track` · `--green` · `--terracotta`

Note that `--glass-fill` is a **gradient**, not a flat tint — `rgba(255,255,255,0.22) → 0.11` in
light, `rgba(255,240,215,0.07) → 0.035` in dark — and that `--glass-edge` is a separate, brighter
hairline from `--glass-line`. See *Glass & light* below.

### Shared semantic accents (same meaning in both themes)

Semantic colour is **separate** from the amethyst/gold identity. Deepen it for light so it survives
the lavender; brighten it for dark.

| Meaning | Light | Dark |
|---------|-------|------|
| Mood · green | `#3B6D11` | `rgba(160,195,130,0.95)` |
| Habits · terracotta | `#A8531C` | `rgba(200,140,90,0.95)` |
| Destructive · coral | `#A83C28` | `rgba(232,131,106,*)` |
| Score ramp (low→high) | coral `#C8785A` → amber `#C88C5A` → sage `#B4BE78` → green `#A0C382` | same ramp |
| Session card gradients | amethyst · mocha · plum (cycle per card) | same, on ink |

---

## Typography

**Cormorant Garamond** (falling back to Georgia) carries every headline, title, number and price —
high-contrast, elegant, human. **System sans** handles labels, body and data, and never competes.
Two weights only: 400 and 500–600.

| Role | Face / weight | Size |
|------|---------------|------|
| Wordmark | serif 500 | clamp ~28–58px · **always the largest text on the screen** |
| Hero title ("Hey, {name}!") | serif 600 | 24–26px |
| Card heading (`.sy-card-heading`) | serif 600 | 18px |
| Button label | serif 600 · ~.01em | 17px |
| Eyebrow / section label | sans 600 · UPPERCASE · ~.28em tracking | 9–11px |
| Tier badge | **serif** 600 · UPPERCASE · ~.10em tracking | 9px |
| Body | sans 400 | 12–15px |
| Numerals (scores, stats, streaks) | serif | per context |

Sentence case everywhere except uppercase eyebrow labels. Give eyebrows real tracking (~.28em) and
keep them small but **full-strength in colour** — a faint eyebrow reads as a mistake, not a whisper.

The tier badge is the one uppercase label set in the **serif** — it sits beside a name, so it
belongs to the wordmark's family rather than the interface's.

---

## Components

- **Frosted glass card** — every surface. Gradient fill + inset top highlight + soft drop shadow =
  depth. **20px corners** on cards; see the radius scale below.
- **Primary button (`GlossyButton`)** — filled pill, serif label. 48px tall, fully rounded (999),
  17px serif 600 label, optional icon in a 30px translucent circle on the left (padding goes
  asymmetric — `0 22px 0 9px` — when the icon is present).
  - *primary* — light: amethyst gradient `#4A2E6B → #320E3B`, cream text, `0 8px 20px` amethyst
    shadow. Dark: translucent gold gradient with a `0 0 24px` gold glow.
  - *ghost* — secondary actions; the same shape, dropped to a quiet tint.
  - *coral* — destructive only.
  - Every variant carries an **inset top highlight** (`inset 0 1px 0`) — the glass edge again.
  - **Disabled is drawn, not dimmed** (see Hard-won rules). Loading keeps the live styling.
- **Navigation — the floating bottom bar.** A pill `min(340px, 100vw − 32px)` wide and 56px tall,
  floating `bottom-4`, `backdrop-blur-xl`, with a 0.5px hairline and a soft drop shadow. Light fill
  is a near-opaque cream `rgba(255,252,248,0.90)` — floating chrome sits over arbitrary content, so
  it is the one surface allowed to break the glass-transparency rule.
  - Five icons-only tabs, with **Analyze re-ordered into the centre**.
  - A **52px rolling indicator** (amethyst in light, gold gradient in dark) rides on top of the bar
    at the active tab, and the bar is **masked with a 33px circle so it dents beneath it**.
  - The indicator's position is a registered custom property (`--sy-nx`, at 10/30/50/70/90%) so it
    *slides* between tabs over 0.42s on a gentle overshoot curve — never jumps.
  - Press feedback is `active:scale-90`. No labels.
- **Floating avatar** — a 40px avatar pinned top-right, linking to the profile. There is **no top
  header**; pages that need top controls supply their own bar. The theme toggle lives in Settings.
- **Tier badge** — a 999-radius pill, 0.5px hairline, serif uppercase 9px with a leading glyph
  (`♛` Gold, `✦` Trial). Gold is a filled gold pill; Trial follows the theme accent — gold on dark,
  amethyst on light, because gold-on-lavender goes illegible.
- **Icon sets** — three stroke-drawn families on a 120×120 grid, with heavy rounded strokes
  (2.4–6) so they read as drawn, not as a UI font: **Habits** (practice, hydrate, rest, sunlight,
  active), **Paths** (flexibility, mobility, balance, strength) and **System signals** (moon streak,
  moon salutation, puffy star).

### Radius scale

One scale, used consistently — not one number:

| Radius | Use |
|--------|-----|
| `999` / `50%` | pills, buttons, the nav bar, badges, avatars, indicators |
| `20px` | cards and panels — the dominant surface radius |
| `12–16px` | insets, chips, thumbnails and small tiles nested inside a card |

The nav's notch is the single deliberate exception to "no notched corners": it is a mask, not a
corner, and it exists so the indicator reads as sitting *in* the bar rather than on it.

---

## Motifs — the signatures

- **The orbit.** A dashed ring with a single dot in slow, continuous orbit — the brand's quiet
  heartbeat. It haloes the avatar, and the `.sy-echo` variant (72px ring, 1px dashed, a 4px dot on a
  9s linear rotation) sits softly behind the wordmark on auth & onboarding.
  **Continuous rotation only — never fade the dot on/off** (it reads as a flicker).
- **The moon.** The brand's second signature, and the one that carries *time*. The full-screen
  splash is an arc of seven hand-drawn moon phases — waxing crescent → full → waning crescent, the
  centre moon in the theme accent, the outer ones smaller and dipping to form the arc. A single
  highlight sweeps left→right across the arc as the loading indicator (2.8s cycle, one moon lit at a
  time), then the overlay fades out over 450ms. The moon returns in the streak and salutation icons.
  Phases are drawn, never a spinner.
- **Glass & light.** Depth comes from layers, not borders: a **gradient** fill, a bright inset top
  highlight (`--glass-edge`), a quieter outer hairline (`--glass-line`), and a soft, far-offset drop
  shadow (`--glass-shadow`). A whisper of sparkle (≤2 marks) is allowed; heavy glow is not.

### The motion contract

Motion breathes: 4–5s pulses, 9s orbits, a 2.8s moon sweep, 0.42s for anything that slides.
Transitions use a gentle overshoot (`cubic-bezier(0.34, 1.2, 0.5, 1)`) rather than a bounce.
**Every animation must have a `prefers-reduced-motion: reduce` branch** that stops it outright —
the orbit echo, the idle bob, the nav slide and the moon sweep all do.

---

## Layout patterns

- **Onboarding & auth.** Brand lockup up top (wordmark — **always the largest text** — tagline,
  divider, orbit echo). The step's title and subtitle live **centred inside the frosted card**,
  above the content. Back/next circles sit inside the card.
- **Dashboard & app.** No header bar — content starts at the top of the page, with a floating
  avatar top-right. A stack of frosted section cards, each led by a small eyebrow, over the bottom
  nav. Summary before detail; state shown as form (rings, dots, bars, chips) as well as number.
  Interactive things look interactive.
- **Marketing page — bands and waves.** See below.

---

## The marketing surface — bands and waves

The marketing site is the one place both grounds appear **on the same page**, alternating. It is not
a theme switch; it is a rhythm.

- **A band is a ground.** Each section is wrapped in `.band-light` or `.band-dark`, which sets the
  whole token vocabulary. Sections are written entirely in tokens, so **moving a section from one
  band to another restyles it with no edits** — this is the "design each ground on its own terms"
  rule made mechanical.
- **Waves separate chapters.** Bands meet at a decorative wave SVG, never a hard edge or a rule.
- **Fewer chapters read calmer.** The page settled at **six bands and five waves**. Each band should
  be one idea with one job; when two bands say related things, merge them onto one continuous ground
  rather than adding another wave.
- **Pair the art with the ground.** Collectible product art reads far better on ink than on
  lavender — the dark band gives the pieces their edge back. Check art against both grounds before
  deciding where a section lives.
- **The ladder carries over.** Eyebrow → title → body is the same on marketing as in the app.

---

## Hard-won rules

**Do**
- **Amethyst on glass.** Text on a frosted-light card is amethyst; cream is reserved for hero titles
  on the bare gradient — cream on glass washes out.
- **Two amethyst tones.** Full `#320E3B` for body and eyebrows; the same hue reads as *fill* on
  buttons, lifted to `#4A2E6B` at the top of the gradient — pair with cream, never black text.
- **Reach for the token, not the literal.** A surface written in `--accent` / `--text-body` /
  `--glass-fill` works on either ground for free. A surface written in hex has to be rewritten.
- **One ladder, one scale.** Consistent eyebrow → title → body → caption on every card, and the
  radius scale above rather than a new number per component.
- **Draw the disabled state; don't dim it.** Dropping a whole control to 55% opacity reads as
  *broken*. A flat, quiet, fully-legible control reads as *not yet*.
- **Say it once.** The promise, the mechanism and the payoff each get one clear statement. Repeating
  a keyword across sections reads as padding, not emphasis — the page lost ~180 words and read more
  confident for it.

**Don't**
- **Don't let the page title beat the logo.** On onboarding the wordmark is the hero; the step
  heading sits smaller beneath it.
- **Don't invert a theme.** Design each ground on its own terms — dark isn't light with the lights
  off. Gold leads dark; amethyst leads light.
- **Don't over-animate.** Motion breathes (4–5s pulses, slow orbits). No blinking, no bright glows,
  no scattered effects — and every animation respects `prefers-reduced-motion`.
- **Don't put gold on lavender.** Gold is the dark theme's accent; on the light ground it goes muddy
  and illegible. Swap to amethyst (see the tier badge).

---

## Known inconsistencies

Recorded here rather than quietly papered over, so the next person doesn't take either side as law:

- **Rarity tiers are the app's to define.** Four, in order: `Common · Uncommon · Rare · Epic`.
  Marketing once advertised a fifth, *Legendary*, and had three tiers wrong besides; the copy now
  follows `rock-data.tsx`. If a tier changes, it changes there first.
- **Two colour systems co-exist.** The shadcn HSL tokens in `globals.css` (`--primary` gold,
  `--secondary` terracotta, `--accent` sage, `--background` White Smoke) predate the brand layer and
  do **not** describe the current identity. The `.sy-*` classes and per-component styling are what
  you actually see. Treat the HSL block as legacy plumbing for stock shadcn parts.
- **The light ground differs between app and marketing.** The app's gradient was compressed and
  made monotonic to fix the two-tone it showed on long pages; the marketing site still runs the
  original `#B0B5C0 → #9B96B5`, because its wave separators are cut to those exact endpoints and
  retuning them is a job of its own. The two are never seen side by side, and the difference is
  slight — but it is a difference.

---

*SnapYoga — internal brand cosmetics reference · Listen · Guide · Activate*
