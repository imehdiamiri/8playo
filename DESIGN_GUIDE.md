# 8Playo design guide

**Web baseline · v1.3 · 2026-12-17**

Use this guide when adding a game, deck, tool or shared screen. The web library
and its artwork are the visual reference. Apply the S4–S18 decisions below.
The separate Arcade, Pop and Focus explorations remain proposals. Do not publish a
mobile build or Expo update while web review is in progress.

## Web game decisions

Use Guide A for all 20 games. Reuse the library cover, explain the action in
three verb-led steps, and show one primary action. Only games that can start
solo offer the Solo / With friends switch. Starting solo skips the setup form.
Keep the last two library entries Pass & Guess and Ten Tangle.

Use the December 17 Game UI selections for the original 19 web games. Draw & Rush retains its
current canvas and toolbar. The other 18 games use the new gameplay designs.
Keep the two Reverse Singing takes in separate panels during mimic recording.
Center the Sound Match dial above the pitch controls. Keep the Color Match
sample large and the submit action clear of the bottom track.
Separate author choices from the Pass & Guess answer. In Ten Tangle support
both dragging and adjacent arrow swaps, starting in roster order.
Shared dialogs, alerts and general account screens await separate decisions.

Finger Count supports 2–10 players on a shared touch surface, subject to
device limits. Keep the callout, touch highlights, countdown and final
count distinct. A person confirms the guess. No microphone is needed.

- Keep a secret out of the document and accessibility tree until a deliberate
  hold. Hide on release, cancellation or focus loss. Keep all five language
  choices available without indicating who the imposter is.
- Use the bundled Vazir regular and bold faces for Persian translations and
  Persian language labels. Set RTL only on that text. Keep the English fallback
  left-to-right. The font license ships in the same web asset directory.
- Never expose the Sound Match target through frequency text or wave shape.
  Use a stable symbol for each color in Color Trap, and reveal only visited
  steps in Memory Path. Keep preview timing separate from the scored round.

## Start with the shared parts

| Need | Reuse | Rule |
| --- | --- | --- |
| Page geometry | [ScreenLayout](expo/src/theme/ScreenLayout.ts), [UI layout](UI_LAYOUT.md) | 16 px gutters. Match the header, content and action bar to one frame. |
| Game controls | [GameDesign](expo/src/theme/GameDesign.ts) | 4 px spacing scale. Reserve at least 48 × 48 px for action targets. |
| Card edges | [WebDesign](expo/src/theme/WebDesign.ts) | Use one solid stroke per boundary, including on high-density displays. |
| Navigation | [ScreenHeader](expo/src/components/ScreenHeader.tsx), [tab bar](expo/app/(tabs)/_layout.tsx) | Equal side slots, optically centered title. Keep the existing compact bar and wordmark size. |
| Library art | [GameDefinition](expo/src/models/AppModels.ts), [GameCardView](expo/components/ui/GameCardView.tsx) | One selected local cover per stable game ID. The detail page uses that same file. |
| Ready cards | [Topic strip](expo/src/components/tools/CardTopicStrip.tsx), [deck](expo/src/components/tools/CardsDeckRenderer.tsx) | Keep topic navigation and horizontal card gestures independent. |

## Palette and type

| Purpose | Value | Usage |
| --- | --- | --- |
| Library canvas / tile | `#08080F` / `#1E1F30` | Dark quiet background behind colorful art |
| Gameplay canvas / panel | `#0B0E16` / `#171D29` | Neutral controls around the game |
| Main copy / secondary | `#F4F7FC` / `#AAB8CD` | Instructions, player names and supporting text |
| Primary action | `#7148D6` | White text on purple, one primary action per step |
| Feedback | `#66D4CF` / `#FF6778` | Mint success and red error paired with a mark and text |
| Games / Tools / Friends | `#723BF9` / `#66D4CF` / `#FF375F` | Games uses the logo's violet for its active disc and library selector, with a lighter label on dark surfaces. Keep labels, icon lift and active shape. |
| Illustrated game card | Radius 18, no outline | Use an inset highlight, a shaded edge and a 3 px base inset 2 px on each side. Press the face down 2 px without moving the hit area. |
| Games / Ideas selector | Radius 22, 44 px minimum target | Only the selected segment has a raised gradient face and a 3 px base. Use the Games tab gradient or Ideas blue. |
| Game introduction hero | `tileOutline` · 1 px `#626583` | Single outer stroke, radius 16. |
| Category and topic | `rowOutline` · 1 px `#50536D` | Radius 18 for rows, 22 for chips. Selected topic has a white fill and dark label. |
| All ready-card topics A | Guided `CardTopicStrip` | Single swipeable row, checked white selection. Show the swipe hint, blue advance/return button and scroll indicator only on overflow. Place shuffle between Previous and Next at every width. |
| Navigation | `NavigationFaces` | Circular Back with line arrow and blue Skip pill. Use the rose Exit pill for game exit. |
| Light card face | `deckOutline` · 1 px `#CFD2DF` | Radius 26. Keep front and waiting cards the same size. |

Use Fredoka Bold (`Viral-Black`) for the game name and short headings,
Fredoka SemiBold (`Viral-Bold`) for short labels and the system font for
instructions, input and dense lists. Use a readable script-specific fallback
and natural reading order for translated cards. Target 24–28 px page titles,
17–20 for section titles, 15–17 for copy and 12–14 for metadata. Keep numbers
stable with tabular digits. Check contrast against the rendered background
(4.5:1 for normal text, 3:1 for large text or essential controls). Decorative
outlines do not replace keyboard focus, text labels or clear selection states.

## Approved shared rules

- **R1. Color** — Keep tab hues stable. Use the shared web primary for the
  next action. Preserve colors with gameplay meaning, especially matching,
  recording, reaction cues and risk. A preview color is never an action.
- **R2. Rhythm and touch** — Start with 16 px side gutters and increments of
  four. Wrap dense options or provide scroll cues. Use 48 px hit areas for
  controls. Constrained puzzle cells, colored targets and the artwork inside
  a larger button use the available game geometry.
- **R3. Header** — Back before play. During play, Exit on the left and Skip
  on the right when available. Reserve both slots even when one is empty.
  Ask for confirmation before exiting a game.
- **R4. Primary action** — One per step, inside the safe area with at least
  20 px between the last control and Start or Submit. Summary copy belongs
  above Start when settings are dense. Never cover the last instruction.
- **R5. Type** — Rounded titles, plain instructions, tabular digits in timers,
  scores and counters. Check the longest localized label at 320 px.
- **R6. Feedback** — Combine the number with meaning (early / late, a symbol
  on each matching color, or a short label). Keep decorative motion brief.
  Respect reduced motion and present the same result immediately. Never
  change gameplay timing in response to a motion preference.

## Screen patterns

1. **Home.** Keep the 32 px visible wordmark and circular profile control on
   the grid edges. Use two, three or four equal square columns within 1200 px.
   Reserve roughly 65% of a tile for art. Allow two title lines and keep the
   player count visible. The whole tile opens the game. Tools stay three
   across in two rows within 680 px.
2. **Detail.** Put the approved file in `expo/assets/images/covers/` and
   reference it once via `GameDefinition.cover`. Use the 378 × 250 crop
   ratio on the web hero from first paint and reserve space before decoding.
   When illustrating people, use Imposter and Draw & Rush as references for
   the recurring cast, clothing, expressions and lighting. Show one clear
   action that reads at thumbnail size. Keep faces and the essential clue
   clear of the lower-left player badge. Check the crop alongside existing
   games in both the narrow library grid and the full introduction.
   Avoid title text baked into images, busy overlays, spoilers and alternate
   artwork during loading. Keep player and device information clear of the subject.
   Use [Guide A](expo/src/components/games/WebGameGuide.tsx) on web. Register
   [three action and description pairs](expo/src/constants/WebGameGuides.ts)
   per ID. Lead with what to do, then how to play, then how to finish or score.
   Never require a tutorial step before the main action.
3. **Setup.** Use a 680 px form. Prioritize players and rules. Keep a single
   Start action in a reserved footer clear of scrollable fields. Preserve
   settings on return. Hide controls that cannot affect the selected mode.
   Control labels and counts must agree with the game, including hidden starts.
4. **Handoff and play.** Omit handoff for solo games. For shared play, hide
   secrets until the named player confirms. Use one clear transfer direction.
   Reserve the large central area for the action. Exiting requires confirmation.
   Stop media and timers on confirmed exit. Never expose the target frequency
   in Sound Match before comparison.
5. **Results.** Lead with outcome and score, then ranking or comparison. Use
   one prominent replay action and a clear route to the library. Confirmed
   exit returns to the existing library without stacking hidden copies.
6. **Tools → Cards.** Outline the selectable category once. Long topic lists
   scroll horizontally with a visible overflow cue. Keep selected topics in
   view, preserve vertical reading of long prompts and support both swipe
   directions without changing the text or position mid-transition.

## Approved web patterns

| Screen | Guidance for future features |
| --- | --- |
| S4 · Introduction · Guide A | Always show one action. When solo is supported, a Solo / With friends selector switches between Play solo and Set up game. Group games omit the selector. Keep the player range on the cover. Short screens combine the step title and explanation, then use a single row of controls in landscape. |
| S5 · Setup | Keep related options in one panel. Show what the selected mode changes. Above Start, summarize players, grid dimensions and moves the player must make. Exclude an already revealed starting tile. Preserve custom settings when reopening. |
| S6 · Recording | In the mimic step, stack two full-width pads for reverse playback and recording. Put original and half-speed playback below. Keep playback, stop and retry state explicit. Never imply a demo recording is a real one. |
| S7–S8 · Color | Keep the large swatch in view. Give each setting an icon, value and an independent drag target. Put the two result swatches side by side with one actionable difference. |
| S9–S10 · Sound | Make listening the primary interaction. Label pitch directions Lower and Higher. Do not expose the target frequency. Present two independently playable clips after submission. Stop one when the other starts. |
| S11–S12 · Tools and cards | Keep six tools in two rows of three. Compact the category rows. Put Add in the header, Favorite on the active card, and five translations in a single row. Highlight Next. Do not promote a hidden control into the tab order. |
| S13–S14 · Time and spin | Link a progress ring to remaining time, and mark the selected duration in the picker. Keep labels outside the entire bottle rotation. For crowded groups use stable positions and show the selected full name separately. |
| S15 · Friends | Put Add next to the input. Explain where names are saved. The player's own identity should not obscure the empty state. |
| S16 · Profile | Group game preferences, invitations, privacy and support. Provide clear sign-out and deletion guidance. Preserve confirmation and provider-specific flows. |
| S17 · Sign-in | Keep Google above email, persistent field labels, and a distinct account creation action. A presentation change must preserve the sign-in policy. |
| S18 · Onboarding | Preview the optional nickname on a player card as it is typed. Show limits, validation, a clear action and Skip. Keep the input focusable after clearing. |

## Web tools and sound

- Keep the Tools grid, bottle, coin, team cards and wheel in the material
  finish approved as A. Use the violet C stage for dice and sand. Bounce is
  the only dice motion. Settle the face chosen at the start of the throw,
  including with reduced motion. The bottle keeps both name modes.
- Use one audible response per action. Web haptics must stay silent. Use
  `useToolAudio` for each tool. Use `cue()` for edits, `begin()` for motion
  and `finish()` on landing. Reserve ticks for countdowns and wheel detents.
  Cancel on exit. Keep source credits and timings in the web WAV manifest.
- Assign a material and tuning in `GAME_VOICES` for every game. Use
  `AudioManager` for short feedback on confirmed actions. Never reveal a
  secret role, pitch or timing target. Keep voice capture and playback clear
  of effects. Respect the profile sound switch and give equivalent visible
  feedback when muted.

## Interaction and release checklist

- Give controls pressed, selected, disabled, loading, empty, error and keyboard
  focus states where relevant. Use text or a shape in addition to color.
  Respect reduced motion. Animate transforms and opacity without changing
  layout, image identity or the accessible name during a gesture.
- Test 320 × 568, 390 × 844, 844 × 390, tablet and desktop, including long
  labels, enlarged type, keyboard, keyboard-only navigation and touch. Keep
  important actions visible above safe areas, browser chrome and the tab bar.
- Run from `expo/` with a one-off web export. No backend accounts are needed
  for the intercepted browser checks. Point `PUPPETEER_EXECUTABLE_PATH` at
  Chrome when it is not bundled. Set `EXPO_REVIEW_DIR=.expo/layout-review`.

```sh
npm run typecheck
npm test -- --runInBand
npx expo export --platform web --output-dir .expo/layout-review
node scripts/verify-library-art.cjs
node scripts/verify-navigation-layout.cjs
node scripts/verify-card-motion.cjs
node scripts/verify-color-controls.cjs
node scripts/verify-web-game-cues.cjs
node scripts/verify-timing-games.cjs
node scripts/verify-party-actions.cjs
node scripts/verify-web-studios.cjs
node scripts/verify-web-tools.cjs
node scripts/verify-web-toss.cjs
node scripts/verify-web-sand.cjs
node scripts/verify-web-wheel.cjs
node scripts/verify-web-tool-sounds.cjs
node scripts/verify-web-game-sounds.cjs
node scripts/verify-start-flow.cjs
node scripts/verify-party-games.cjs
node scripts/verify-web-account-screens.cjs
```

When adding or retiring games, update the expected catalog and artwork checks
in the same change. Review the screenshots at phone and desktop widths. Record
the release receipt and any device checks still pending in [RELEASE_LOG](RELEASE_LOG.md).
Browser checks cover the web app only.
