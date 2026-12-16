# 8Playo development workflow

The owner transferred all development and publishing to Codex on 2026-09-05.
Work directly in this repository. Development is managed by Codex.
Use RELEASE_LOG.md for release history.
User-facing updates are Persian; code and technical release records are English.
Use DESIGN_GUIDE.md for new games, shared screens, decks and tools. Keep
unapproved design proposals out of the shipped UI.

## Codex Cloud development

Use the `imehdiamiri/8playo` checkout. Start a new change from current `origin/main`.
On a fresh Linux machine, select Node 22.22.0 and run `bash scripts/setup-cloud.sh`
from the repository root. This installs the separate Expo, Functions and website
lockfiles. Run it again after dependency changes. Use Java 21 for Firebase emulators.

For a quick offline check, run `npm --prefix expo run typecheck`,
`npm --prefix expo test -- --runInBand --runTestsByPath src/__tests__/cardDeck.test.ts`
and `node --test scripts/ci/deployment-scope.test.cjs`. Use the matching GitHub CI
jobs for a full Expo suite, web export and backend authorization tests. For app
changes, open a pull request from a `codex/` branch. Review the diff and CI before
merging. Publishing stays in the existing workflows described in `CI_CD.md`.
Production credentials and the Windows `.env` are not required for these checks.

For continuity between the desktop and Codex Cloud, see [CLOUD_HANDOFF.md](CLOUD_HANDOFF.md).
Check the current remote revision and open PRs before modifying a saved checkout.

## Publisher identity

Use DIGIGET LTD, UK company number 17209290, for 8Playo publisher work.
The [Companies House record](https://find-and-update.company-information.service.gov.uk/company/17209290) identifies the current legal entity. Match the registration number when checking store agreements because the former company used the same name and address.

## Checkpoints and releases

- Before a meaningful batch, inspect Git status and preserve existing work with a
  checkpoint commit/tag after checking for secrets and unintended generated files.
- Preserve ignored local credentials; never commit .env, service-account keys,
  signing keys, OAuth tokens, or local Firebase/Google service files.
- Finish each batch with appropriate checks, a commit, and a RELEASE_LOG.md entry
  containing commit/tag, commands/outcomes, deployed URLs, mobile update/build IDs,
  compatibility limits and unresolved blockers. Never claim a publish succeeded
  without service confirmation.
- Git origin is https://github.com/imehdiamiri/8playo. On 2026-09-29 the
  owner authorized syncing this existing repository and keeping it current for
  work across Windows and macOS. Push reviewed commits to this origin after each
  completed batch; never push credentials or force-push. Fetch before work and
  reconcile remote changes without discarding local work. See MAC_SETUP.md.
- CI/CD is documented in CI_CD.md. Reuse successful GitHub Actions checks for the
  exact unchanged commit instead of repeating full local suites. Diagnose only
  failed jobs; do not introduce AI-powered CI steps or automatic polling agents.
- The owner excluded 100/1,000-user benchmarks from automation on 2026-09-30.
  Do not add load tests to CI, deployment, or schedules, or rerun them unless
  explicitly requested. Keep ordinary unit and authorization regression tests.
- Recover using git revert or an isolated worktree at a checkpoint. Do not discard
  current work with reset --hard or force-push. Firebase and Expo releases require
  separate rollback/republish; a Git revert alone does not roll back cloud state.

## User-approved publishing

- The user authorizes Codex to implement, verify and publish relevant changes to
  Firebase project partyplay-8 and existing Expo project
  b7949f49-aef7-4963-9d95-5eb35280136e (owner imehdiamiri).
- Web: one-off Expo export, node sync-web-build.js, then Firebase Hosting only.
  The canonical domain is https://8playo.com (DNS/HTTPS and 8Playo web release
  confirmed October 17; exact web/mobile source receipts are in RELEASE_LOG.md).
  Preserve incoming legacy partybot.games links. Deploy backend targets only for an actual
  scoped backend correction, explicitly selecting that target.
- Mobile: inspect existing channels/builds first, then publish compatible updates.
  A native dependency/config change needs a compatible new binary/runtime; never
  send an incompatible OTA to existing binaries. Expo Go is not a replacement for
  an installed development/release binary and cannot use arbitrary native modules.
- No persistent Expo/Metro/LAN/localhost server. The user checks deployed releases.
- Expo Go preview now uses SDK 58: set APP_VARIANT=expo-go when running EAS Update,
  use branch/channel expo-go-sdk58 and environment preview. SDK 57 is historical;
  do not publish SDK 58 bundles to its channel. The dynamic config derives
  exposdk:58.0.0 only for this variant. Native custom binaries use appVersion;
  SDK 58 source is 1.4.0 and needs new compatible binaries. Independent iOS signing
  is still pending. Never cross-publish to older 1.3.0/1.2.0/1.1.1 binaries.
  Google native login and real purchases are unavailable in Expo Go; email login
  and games can be previewed there. Keep the native-module guards intact.
- Stop only for genuine missing account/signing/device input or blocked permissions;
  finish independent work and document the exact blocker.
