# 8Playo from a phone

Use the **8playo** Cloud environment and the **imehdiamiri/8playo** repository.
The repository is the common source for desktop and Cloud work. Local previews,
credentials, ignored files and chat history do not travel with a Git checkout.
Check the latest instructions and `RELEASE_LOG.md` before acting on this snapshot.

## Decisions as of December 26, 2026

- The owner requested the web and mobile release. Keep it free, with no
  Stars sales. Retain the registered app IDs. See RELEASE_LOG.md for the
  latest exact receipts and MAC_SETUP.md for the local iOS build route.
  Verified production web at `55fbf5b`, the scoped Firebase deployment
  from PR #27 and both Expo Go previews on `expo-go-sdk58`. Android 19
  is available for [internal testing](https://play.google.com/apps/internaltest/4701728947947322522).
  The owner confirmed testing 19 on a physical device. Google Play lists
  its [full rollout](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing)
  under review. Android 18 was the last confirmed public release. Check
  the current track before taking further action. Do not send a duplicate.
  The source has 20 games including Finger Count. Both signed mobile
  targets resolve to `1.4.0-free.1`.
  Android omits the billing SDK, overlay permission and cloud auto-backup.
  Native app-link metadata and package locks changed. Do not send this
  bundle to Android build 18. The last iOS archive is an older build 19.
  Recheck the free quota January 1, 2027 and use [store checks](STORE_RELEASE.md)
  for the new iOS build, physical device tests and Apple review video.
- The current catalog has 4,008 English cards and five translations
  per card, 25 subtypes including Talk / Discussion (1,000), Psychology (200)
  and Relationships (200), and 287 in Couple. Keep stable card IDs. Native
  bundles include translations. Web fetches the bank when a deck opens.
- Follow `DESIGN_GUIDE.md`. All games use Guide A. Finger Count has its own
  touch surface, Pass & Guess uses B and Reverse Singing keeps its studio. The shared dialog
  mockups are pending selection. Reuse the approved recurring cast and the same
  artwork in the grid and guide. Persian translations use Vazir.
- The three new games run on one device. Review `PartySession.tsx`,
  `partyGameContent.ts` and `WebGameGuide.tsx` under `expo/src/components/games`.
  Preserve private reveals, release-to-hide and deadline-based timers.
- For other changes use `expo/` for the app, `functions/` for backend code and
  `website/` for Hosting content. Edit the source of generated pages.

## Start and publish

1. Read `AGENTS.md` and `CI_CD.md`. Check status, fetch the latest main when
   possible and inspect open PRs for overlapping edits. Use a fresh Cloud task
   on main if a previous checkout is stale with no remote. Preserve existing work.
2. Use the Cloud setup and offline checks in `AGENTS.md`. Run affected tests
   and review the files changed. Keep credentials and local QA output out of Git.
3. Open a draft PR from a `codex/` branch. Use the Cloud Create PR action when
   there are no push credentials. Check CI for the exact head. Resolve failures.
4. For an approved web release, merge the reviewed PR into main. If the Cloud
   task has no merge permission, use the PR's Merge control on GitHub from the
   phone. The existing [workflow](https://github.com/imehdiamiri/8playo/actions)
   publishes the tested web artifact for relevant changes after all checks pass.
   Backend changes require separate scoped deployment.
5. Confirm the deploy-web job succeeded. Match the commit in
   https://8playo.com/ci-release.json to the deployed main revision and check
   the affected routes. A docs-only follow-up may leave this receipt unchanged.
   Record the release and any outstanding checks in `RELEASE_LOG.md`.

## Optional browser regression tests

Use a runner with browser binaries available. These tests intercept requests,
use a test identity and require no live user account. In `expo/`, run

```sh
export EXPO_REVIEW_DIR=.expo/party-check
npx expo export --platform web --output-dir "$EXPO_REVIEW_DIR"
node scripts/verify-party-games.cjs
# With playwright-core resolvable and its matching browsers installed
node scripts/verify-conversation-cards.cjs webkit
node scripts/verify-conversation-cards.cjs chromium
node scripts/verify-game-journeys.cjs chromium
node scripts/verify-game-journeys.cjs webkit
node scripts/verify-party-games.cjs webkit 320 568
node scripts/verify-party-games.cjs webkit 568 320
PARTY_WAIT_FOR_TIMER=1 node scripts/verify-party-games.cjs webkit 390 664
node scripts/verify-party-games.cjs chromium 412 780
```

The first command after export uses Puppeteer. The optional phone runs were
tested with Playwright Core 1.62.1 outside the app dependency tree. The long
run waits for the three-minute mission clock. The others end it early after
testing cancellation. Playwright WebKit simulates phone viewports and taps.
Confirm device-specific behavior on a real iPhone in Safari separately.
