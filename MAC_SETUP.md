# Continue 8Playo on another computer

## Get the current source

```sh
git clone https://github.com/imehdiamiri/8playo.git 8playo
cd 8playo
git status
git log -3 --oneline
```

For an existing checkout, run `git remote set-url origin https://github.com/imehdiamiri/8playo.git` in that checkout.

If the repository is already present, inspect status and fetch main first. Check open PRs for a newer pending handoff before editing. Preserve uncommitted work. Do not assume a local Windows chat or browser session is available on this machine.

Open this repository root in Codex, not only its `expo` subfolder. Read
AGENTS.md, RELEASE_LOG.md, RELEASE_READINESS.md and CONTENT_RIGHTS_REVIEW.md.
Git transfers source, assets, lockfiles and checked-in release history. It does
not transfer account sessions, Xcode installations or ignored credentials.

## Install dependencies and recover configuration

Install Node.js 22.13+ (CI uses 22.22) for the checked-in Expo SDK 58/RN 0.88 dependency
requirements, Git and Xcode with the iOS Simulator on macOS. Accept Xcode's
license and install its requested components in Xcode as the account owner.
Do not copy Windows node_modules onto macOS.

```sh
cd expo
npm ci
npx eas-cli login
npx eas-cli whoami
npx eas-cli env:pull --environment preview --path .env.local
npm run typecheck
npm test -- --runInBand
```

Use the existing Expo project, owner `imehdiamiri`, ID
`b7949f49-aef7-4963-9d95-5eb35280136e`. Do not initialize a replacement project.
If env:pull is unavailable in a CLI version, inspect `eas env:pull --help` and
use the existing project's preview environment. `.env.example` lists variable
names with empty values; it is not working production configuration.

Separately restore `expo/GoogleService-Info.plist` and
`expo/google-services.json` from the existing Firebase project `partyplay-8`
or the owner's secure local copy. They are deliberately ignored by Git.
Private signing keys, service accounts and tokens must never be added to Git.
Use the existing EAS signing credentials or the correct Apple team, not copied
browser sessions. Sign into Firebase only when needed; deploy commands must
explicitly target `--project partyplay-8` because `.firebaserc` is local.

## iOS continuation

As of December 26 the free store candidate targets SDK 58, app 1.4.0,
iOS runtime 1.4.0-free.1, existing bundle ID com.partybot. Keep ads and
purchases disabled on iOS. RevenueCat is not required for this free release.
The 20-game catalog includes Finger Count and 4,008 cards, including 287 Couple
cards. The Tools tab uses the die and playing card. Do not submit the older
16-game iPhone build 19 as this version. Android version codes are independent.

Check the latest RELEASE_LOG.md, STORE_RELEASE.md and EAS state before building.
Apple processed iOS build 19. On December 26 the latest completed production
build in EAS was still 19 and the remote iOS build counter was 21. A reserved
number does not prove that an archive exists. Check EAS and TestFlight before
creating another build. The owner chose to wait for the free January allocation.
Do not buy credits. Use the existing production profile and signing credentials.
The following is the optional local path if the owner chooses Mac builds.
Install Xcode and its components, CocoaPods and fastlane first. Recover the
production public variables from the EAS production environment. Do not build
a production archive from preview overrides. Keep the output outside Git.

```sh
# From expo/ after confirming a clean checkout and the existing app and team
npx eas-cli whoami
npx eas-cli build:list --platform ios --limit 5
npx eas-cli build:version:get --platform ios --profile production
npx eas-cli env:pull --environment production --path .env.local
npm run typecheck
npx eas-cli build --platform ios --profile production --local --output "$HOME/8Playo.ipa"
# Only after verifying the archive and upload credentials, send it to TestFlight
npx eas-cli submit --platform ios --profile testflight --path "$HOME/8Playo.ipa"
```

Check the remote version before and after a local build. Ensure the
archive has an unused build number. Do not rotate signing keys or create
a new app. The expected App Store Connect app is 6825284815 under DIGIGET LTD.
Keep the manual release setting. Follow the physical iPhone test and recording
requirements in STORE_RELEASE.md before App Review. Expo Go uses the separate
expo-go-sdk58 branch and is only a preview. Use a new binary for new games.

## Switching machines safely

Before starting work, check `git status`, fetch, and use `git pull --ff-only`
when the checkout is clean. If it cannot fast-forward, preserve local work and
inspect the divergence; never reset hard or force-push.

After a finished batch: run relevant checks, update RELEASE_LOG.md, review
`git diff --cached`, commit and push the reviewed `codex/` branch for a PR into main.
Check CI before merging. Push only reviewed recovery/release tags. On the other machine pull
again before editing. Git synchronization does not deploy Firebase or EAS;
their verified publication receipts belong in RELEASE_LOG.md.

Do not upload ignored caches, node_modules, credentials or local security logs.
No background synchronization job is installed: sync is part of each completed
development batch.
