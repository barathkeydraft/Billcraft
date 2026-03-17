# Saffron Invoice Design System

## Product Context
Saffron Invoice is a native-first GST invoice app for Indian solo businesses and very small teams. The product is optimized for one core outcome: create, review, generate, and share a GST invoice in under two minutes without losing confidence in compliance, totals, or payout details.

This system is designed for a phone held in one hand, in bright daylight, by someone who is switching between selling, shipping, and collecting money. The app should feel decisive and operational rather than decorative or accounting-heavy.

## Aesthetic Direction
- Style: warm-industrial fintech
- Mood: confident, tactile, high-contrast, operational
- Decoration level: restrained
- Core contrast model:
  - dark modules for money, action, and progress
  - light modules for forms, records, and readable detail
- Signature feel:
  - parchment-like neutrals instead of pure white
  - graphite dark surfaces instead of flat black
  - saffron, lime, and teal accents used with intent rather than everywhere

## Typography
- Runtime implementation:
  - display: native system fallback
  - body: native system sans
  - mono: `SpaceMono` on iOS where available, `monospace` elsewhere
- Target font roles for future bundling:
  - display: `General Sans` or `Cabinet Grotesk`
  - body: `DM Sans` or `Instrument Sans`
  - numeric and invoice identifiers: `Geist Mono` or `JetBrains Mono`
- Roles:
  - display: hero numbers, major section titles
  - body: labels, helper copy, forms, ledger descriptions
  - mono: invoice numbers, GSTIN, HSN/SAC, tax rows, financial identifiers

## Color
### Core palette
- `backgroundCanvas`: `#eeeadf`
- `backgroundPanel`: `#e4dccd`
- `backgroundElevated`: `#f7f1e7`
- `surfaceLight`: `#fffaf1`
- `surfaceLightAlt`: `#f3ecde`
- `surfaceDark`: `#17151f`
- `surfaceDarkAlt`: `#24212f`
- `accentSaffron`: `#f3a712`
- `accentSaffronSoft`: `#ffd16b`
- `accentLime`: `#d8f542`
- `accentTeal`: `#2bc4b3`
- `accentTealSoft`: `#83ebdd`

### Semantic status colors
- `statusPaid`: `#1da86d`
- `statusIssued`: `#f2a60f`
- `statusPartial`: `#6f4ef6`
- `statusOverdue`: `#d6483f`
- `statusDraft`: `#6d7182`
- `gstNeutral`: `#d3c7b3`

### Text and structure
- `inkPrimary`: `#17151f`
- `inkMuted`: `#6c6978`
- `inkInverse`: `#fffaf1`
- `borderSoft`: `#d2c7b8`
- `borderStrong`: `#2e2a38`

## Spacing
- Base rhythm: 4px
- Scale:
  - `xxs`: 4
  - `xs`: 8
  - `sm`: 12
  - `md`: 16
  - `lg`: 20
  - `xl`: 28
  - `xxl`: 36
  - `xxxl`: 48
- Density rule:
  - summaries and hero modules can be compact if numbers stay legible
  - forms should never stack more than two medium-density input groups without a visual break

## Radius and Elevation
- Radius scale:
  - `xs`: 8
  - `sm`: 12
  - `md`: 18
  - `lg`: 26
  - `xl`: 34
  - `pill`: 999
- Radius strategy:
  - avoid giant all-purpose bubble cards
  - use `md` for most cards and `pill` for status/filter controls
- Elevation:
  - cards use soft vertical depth
  - hero/action modules use stronger depth but never glassmorphism

## Layout
- Screen model:
  - single-column mobile stack
  - generous section spacing
  - action areas anchored near key information instead of floating ambiguously
- Surface model:
  - one dominant module per screen
  - supporting modules below in a calmer light style
- Component intent:
  - hero summary card for cash position
  - ledger rows for scan speed
  - segmented control for filters
  - sticky bottom action bar for conversion moments
- Max-width approach:
  - native mobile first
  - avoid web-dashboard spacing patterns

## Motion
- Implementation layer: `react-native-reanimated`
- Principles:
  - motion explains hierarchy and state changes
  - no bounce-heavy or playful physics
  - prefer opacity, translate, scale, and subtle elevation
- Timing ranges:
  - tap feedback: 120ms to 160ms
  - card and list enter: 180ms to 260ms
  - screen and step transition: 220ms to 320ms
  - success emphasis: 350ms to 500ms
- Motion presets in code:
  - screen stagger
  - card fade-up
  - step transition
  - press compression
- Reduced motion:
  - keep opacity and small translate only
  - remove larger scale shifts and celebratory emphasis

## Safe Choices
- GST details, due date, and payment status remain explicit and easy to scan.
- Forms stay linear and readable instead of turning into dense finance tables.
- The app keeps standard bottom tabs and familiar invoice/customer structures.

## Risks
- The dark hero modules make the app feel more premium and modern, but they require disciplined contrast and spacing to stay readable outdoors.
- The denser ledger rows improve scan speed, but weaker typography choices would make them feel cramped fast.
- Lime accents create memorability and action clarity, but they must stay rare or they lose meaning.

## Decisions Log
- 2026-03-18: adopted warm-industrial fintech direction for the mobile refresh
- 2026-03-18: kept runtime fonts on native-safe fallbacks instead of bundling custom fonts in this pass
- 2026-03-18: standardized one dominant hero/action surface per major screen
- 2026-03-18: moved invoice and customer lists toward ledger-style rows for scan speed
