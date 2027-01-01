# Release log

### January 1, 2027 - iOS 1.4.0 (24) - TestFlight and store media

- Source `03633ff` from [PR #41](https://github.com/imehdiamiri/8playo/pull/41), merged at `32f2002`. Restore point `codex/checkpoint-ios-24-library`. iOS now uses the shared tool shelf and artwork, all six tools, card layouts, room guides, Memory Grid board and Color Match controls. Local play, native room authentication and the ad-free iOS policy remain in place.
- TypeScript and focused Jest tests passed. [PR checks](https://github.com/imehdiamiri/8playo/actions/runs/53145631180) passed all 532 app tests, backend checks and web export. The [main workflow](https://github.com/imehdiamiri/8playo/actions/runs/53146170905) deployed https://8playo.com. The follow-up changes cover Jest and screenshot automation only. No new production OTA, Android binary or backend deployment.
- [EAS production build](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/7ebb5ba2-5976-4f7b-aa5f-f6d037992639) and [TestFlight submission](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/d23bba63-f39f-4b8a-9a51-eae1bf800006) for `com.partybot`, runtime `1.4.0-free.1`. Apple build `41479c1d-0ccf-41fd-b21d-d6a0f3ed2fc4` VALID, IN_BETA_TESTING, available in 8Playo Internal QA. ZIP integrity, versions, both device families, minimum iOS 16.4, bundled assets and absence of native ads and purchase markers verified. IPA SHA-256 `B7CB196D5B5BF3492AACE49F7878EB1FCF3848AF93AB18D235DEB5477FED4F37`.
- Simulator [fb3d4d97](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/fb3d4d97-048a-4bbd-8dc9-8aecbb2750d3) built from the same commit. Captured [medium iPhone](https://github.com/imehdiamiri/8playo/actions/runs/53146217310) and [large iPhone and iPad](https://github.com/imehdiamiri/8playo/actions/runs/53146214737) in native iOS. Confirmed Apple age rating Advertising = No and 16+. Verified 12 en-US screenshots against Apple by checksum and position. Review still awaits the real-device checks, recording and selection of the tested build in the draft. No public App Review submission.

### January 1, 2027 - iOS 23 simulator gallery

- [PR #39](https://github.com/imehdiamiri/8playo/pull/39) updated the store-only scripts to exercise local play without registering a test account. Bash and Node syntax checks, Maestro YAML parsing and the guest branch test passed.
- [Simulator binary 3040f783-4997-49fa-8bbd-72f97db8434f](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/3040f783-4997-49fa-8bbd-72f97db8434f) used the ios-simulator profile at 5e4b10b. The expo/ tree matches store build 23 (4756d74). The simulator build was not submitted.
- Ran store-screenshots.yml at 100a5f5 for [large iPhone and iPad](https://github.com/imehdiamiri/8playo/actions/runs/53140762165) and [medium iPhone](https://github.com/imehdiamiri/8playo/actions/runs/53140764286). Verified artifact hashes, inspected each image, and checked dimensions and RGB format. Originals are in [the gallery](docs/store-assets/ios/1.4.0-build23/). Medium Games and Tools match the previously uploaded PNGs exactly.
- Capture receipt only. App Store Connect metadata changes require separate confirmation via a role with editing privileges. Physical-device video still required for review. No website, production app, or backend deployment.

### January 1, 2027 - Mobile 1.4.0 candidates

- Source and rollback checkpoint `4756d74` on main. Both EAS production builds use `com.partybot` and runtime `1.4.0-free.1`. Only this release log changed between `1906ebc` and the candidate source. No new OTA or web deployment.
- iOS [build 23](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/bf427934-f286-42f5-b717-95ef38119d11), [EAS submission](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/459f70ce-4ce9-468a-b97d-9ae52752ae78). Used `eas build --platform ios --profile production` and `eas submit --platform ios --profile testflight`. Eleven targeted tests passed. Verified IPA integrity, minimum OS 16.4, iPhone and iPad support, embedded bundle and absence of the native ads and purchase modules. SHA-256 `7108C92CBF944E172C725CAF1DE174825701939C836612937EE9D519C8ECF033`.
- App Store Connect confirmed build `81eac384-19aa-48ed-bfe9-edd29fb4b09b` was VALID, IN_BETA_TESTING and accessible to 8Playo Internal QA. Build 22 predates the latest changes. No public App Review submission. Review 2.1 still requires physical-device evidence. See [store checklist](STORE_RELEASE.md).
- Android production remained on Play 19. Rechecked the December 31 production update response and launch asset SHA-256 against [group 439d31a5-3b0f-4690-b32f-13ab3b1891bb](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/439d31a5-3b0f-4690-b32f-13ab3b1891bb). The delivered code matches the candidate. An individual installation may still need a connected restart.
- Android [build 20](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/342df3bc-704b-4352-a7da-8b8f224e8e51) via `eas build --platform android --profile production`. AAB SHA-256 `150D5B8F8A96282819A664D442F3EE1AB82E1D724FD5F3DF0D076CA7113CAED8`. Checked ZIP CRC, signed contents with jarsigner, matching upload certificate with keytool against build 19, application ID, runtime, production channel, audio permission and AdMob IDs. No billing permission.
- [Google Play Console](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/tracks/4701728947947322522?tab=releases) confirmed 20 (1.4.0) available to [internal testers](https://play.google.com/apps/internaltest/4701728947947322522) on January 1 at 15:20 TRT. Existing audience unchanged. No production promotion. Test on a physical Android phone first. Both builds used free capacity.

### December 31, 2026 - Guide banners and public rules

- [Hosting deployment](https://github.com/imehdiamiri/8playo/actions/runs/52936127599) verified at https://8playo.com/ci-release.json (`1906ebc`). Verified all 20 game articles, https://8playo.com/games and https://8playo.com/games/host-a-game-night without signing in. The live sign-in page linked to the library. No banner on the app shell.
- AdSense review requested December 31 at 12:08 GMT+3. The site changed from Needs attention to Getting ready. The account home for 8playo.com confirmed all steps complete, including the payment profile. Google still listed ads.txt as Not found although HTTP and HTTPS returned 200 text/plain with the exact direct publisher entry. The app-ads.txt endpoint also returned the correct entry. No manual recrawl action was available. The AdMob panel remained Ready with zero reported requests and impressions at the post-release check. No approval, fill or revenue assumed.
- [PR #36](https://github.com/imehdiamiri/8playo/pull/36) merged at `1906ebc`. [CI](https://github.com/imehdiamiri/8playo/actions/runs/52935510184) verified 529 app tests, 96 backend tests and the web artifact. The release checks initially halted on high-severity advisories. The only dependency changes are lockfile patches to js-yaml 3.15.3/4.3.3 and ws 7.5.16/8.23.4. Audits passed the high threshold. Lower-level findings remain. No Functions deployment.
- Android production [group 439d31a5-3b0f-4690-b32f-13ab3b1891bb](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/439d31a5-3b0f-4690-b32f-13ab3b1891bb) via `eas update --branch production --platform android --environment production --input-dir dist-native/ads-31-1906ebc`. The public update service returned `01a2cb58-1752-7604-a59c-7c1ef60a8cad` for Android runtime `1.4.0-free.1`. Verified package com.partybot, adsTestMode false and exact local Hermes bundle hash. No new store binary, iOS update, or real-device impression test. Previous Android group `9393cbbb-afe0-4dd3-ab8b-b64dfe645e2a` remains the rollback reference.
- Checkpoint `codex/checkpoint-20261231-ads` at `8968cf5`. Android build 19 uses the production app and banner IDs. The room selector previously gated 16 of 20 Android banners and all web placements. The zero requests in the AdMob report do not identify a single cause.
- Prepare UMP in the Android game library. Allow a single in-flow banner on each focused game guide after consent. Re-entering a guide recovers from transient failures. Local stage warnings exclude identifiers and consent payloads. No changes to native dependencies or iOS advertising.
- Added public round examples, game-specific tips, a hosting guide and links before sign-in. Web slots are limited to focused guides at 8playo.com and require a settled CMP decision. No automated live ad requests.
- Local checks: Expo typecheck, 29 targeted tests, public guide generator and link tests, source guard, diff check. Real ad requests and impressions require separate confirmation in AdMob. The Android and web consent messages were published and included the intended app/site.

### December 27, 2026 - Production Android artwork update

- [PR #34](https://github.com/imehdiamiri/8playo/pull/34) merged at `238427f` (gallery checkpoint `codex/checkpoint-20261227-android-gallery-refresh`). [CI](https://github.com/imehdiamiri/8playo/actions/runs/52092757868) passed on `6753492`, identical Git tree to the merge. Native config and dependencies unchanged since build 19.
- `eas update --platform android --branch production --environment production --input-dir dist-native/play19-238427f` published [group 9393cbbb-afe0-4dd3-ab8b-b64dfe645e2a](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/9393cbbb-afe0-4dd3-ab8b-b64dfe645e2a), update `01a2b6fe-7af5-7d6e-9952-48d5334c54f3`. Android only, runtime `1.4.0-free.1`. No new AAB, iOS OTA, billing or backend changes. Build 18 cannot receive this update.
- Confirmed delivery on cold relaunch of a local install from the build 19 AAB in an Android emulator after stopping Metro. Verified sign-in, illustrated Tools, four dice totals, Talk translation and navigation, Memory Grid guide and gameplay. No physical Android device connected. AdMob verification succeeded and readiness was still Getting ready, with no confirmed impressions.
- Verified Color Match slider adjustments and submission to the result screen. Cleaned up the two temporary capture accounts, Metro and the isolated emulator. All eight [post-update screenshots](docs/store-assets/android/build-19-web-style/) passed PNG dimension and size checks (1080 x 1920, under 8 MB each).
- The [public listing](https://play.google.com/store/apps/details?id=com.partybot) showed the first batch of eight photos. Replaced that batch with eight captures of the delivered Android update, Home and Tools first. The [Play Console](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing) confirmed “1 change sent for review” and “Changes in review” for en-US phone screenshots only. Managed publishing off. Public availability of the second batch remains pending.

### December 27, 2026 - Android artwork parity

- Source checkpoint `codex/checkpoint-20261227-android-artwork` (6b76034), branch `codex/android-web-artwork`. Android now shares web tool illustrations, guide covers, card styling, Memory Grid symbols and Color Match controls. Native dice and coin rendering use the web toss model. Keep device selection, room creation, consent-gated banners and native gestures.
- TypeScript and targeted Jest checks for game guides, memory, color, tools, toss and card interactions passed. No new native dependencies or app config changes. Target only Android production 19, runtime `1.4.0-free.1`. No iOS release. This entry tracks source only, pending the EAS and Play receipts.

### December 27, 2026 - Android AdMob verification and review

- Checkpoint `codex/checkpoint-20261227-android-admob` at `0c7bbe4`. Linked the existing [8Playo Android AdMob app](https://admob.google.com/v2/apps/6209477204/settings) to [Google Play](https://play.google.com/store/apps/details?id=com.partybot) using the exact store URL and confirmed package `com.partybot`. AdMob confirmed successful verification and **Getting ready / Review in progress / Limited ad serving** with one active banner. Approval and actual impression delivery are separate follow-up checks.
- Confirmed Android is selected in the published 8Playo European privacy message with https://8playo.com/privacy. Policy Center showed no current issues. The public https://8playo.com/app-ads.txt returned HTTP 200 with the matching publisher. The app-ads.txt report had no query data yet. No other apps or account-wide settings were changed.
- `git diff 55fbf5b HEAD -- expo` showed no app source change since Android 19. Play Console confirmed **Changes in review** for the separate phone gallery. The public store still showed five screenshots at this check. The eight replacements include the actual Android 19 Games and Tools screens. Some native tool icons and multi-device guide art differ from web by platform.
- No new bundle, OTA, web or backend deploy. Android remains 19 (1.4.0, `1.4.0-free.1`). iOS remains on hold.

### December 27, 2026 - Google Play phone screenshots for build 19

- Confirmed Android 19 (1.4.0, runtime `1.4.0-free.1`) rolled out to 100% of the targeted production audience. The [public app](https://play.google.com/store/apps/details?id=com.partybot) keeps its registered package. Gallery checkpoint `codex/checkpoint-play19-gallery` at `19010ac`.
- Verified the [original EAS bundle](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/0da3e62d-13bc-4659-94a2-742f6711e95b) SHA-256 with Get-FileHash. Used bundletool to generate a locally signed universal APK for capture only. Installed it on an isolated Android emulator and captured [eight phone screenshots](docs/store-assets/android/build-19/) using adb screencap. Checked the images visually and verified 1080 × 1920 PNGs under 8 MB each. Removed the temporary QA account using scripts/store/simulator-account.cjs cleanup.
- Replaced the five November screenshots in the default en-US listing. Verified the order in Play Console. [Publishing overview](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing) confirmed one change sent for review, Phone screenshots only. Quick checks were running and managed publishing was off. Public appearance of the new gallery is pending confirmation.
- No changes to the app binary, ad settings, iOS, Expo updates, Firebase Hosting or backend.

### December 26, 2026 - Android 19 production request

- The owner confirmed physical Android testing of Play build 19 (1.4.0) on December 26 before submission. Their checks covered sign-in and sign-out, invitations, gameplay, audio, multi-touch, reporting and disposable account deletion. This is owner-reported device evidence. Release checkpoint `codex/checkpoint-20261226-play19` at `89342bd`.
- Promoted the unchanged signed `com.partybot` [Android build 19](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/0da3e62d-13bc-4659-94a2-742f6711e95b) from the internal track, app 1.4.0, source `55fbf5b`, runtime `1.4.0-free.1`. PowerShell `Get-FileHash -Algorithm SHA256` matched the earlier AAB receipt. Play preview showed only version code 19, no phone or tablet support losses, 100% rollout in all targeted countries and the existing English release notes.
- On December 26 at 11:12 Istanbul time, [Publishing overview](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing) showed one Production change under **Changes in review** for **19 (1.4.0) Start full rollout**. Managed publishing was off. At 11:13 the quick checks cleared and Google confirmed “Your changes are now in review.” Confirm approval and availability before announcing a public release. Version 18 was the last confirmed public release.
- No new build, tester edits, country changes, OTA, Hosting or backend deployment. The owner paused iOS until the free Expo quota refreshes. This submission does not change the iOS archive.

### December 26, 2026 - production web verification and mobile handoff

- [PR #29](https://github.com/imehdiamiri/8playo/pull/29) passed [candidate CI](https://github.com/imehdiamiri/8playo/actions/runs/51872717459). [Main CI](https://github.com/imehdiamiri/8playo/actions/runs/51873186100) published `55fbf5b4b8c103c30fa5892f000b96a322109955` to [8playo.com](https://8playo.com). Documentation checkpoint `codex/checkpoint-20261226-verified`. The three reviewed changes are PRs #27, #28 and #29. The scoped server deployment from #27 remains active.
- Rechecked the [live receipt](https://8playo.com/ci-release.json), SHA-256 of the entry and all three deferred files, 17 HTTP routes, 20 distinct game guides, their 20 WebP covers and their play links. All passed. Both direct domains returned the native association files without a redirect. Both www aliases preserved the invitation path and query. The local gzip comparison is 2,008,956 to 1,391,554 bytes for the entry (-30.7%). The published entry is 6,478,496 bytes, gzip 1,385,237 with production variables. This comparison measures the entry file only.
- Latest native check on the Android 16 KiB emulator confirmed the software keyboard's Next key focuses the password field with the form actions visible. Local iOS export produced a Hermes bundle and 130 assets. A separate offline report includes 43 screenshots, before and after pairs, all 20 web games and on-device checklists. It is not part of the app upload.
- Android [build 19](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/0da3e62d-13bc-4659-94a2-742f6711e95b) finished with `eas build --platform android --profile production --non-interactive --no-wait` using the free allocation. Source `55fbf5b`, app 1.4.0, package `com.partybot`, runtime `1.4.0-free.1`, channel production. The signed AAB has 89,427,978 bytes, SHA-256 `1fd611fef2770817172a428249f9af27d4f6b5ab12f564c7192152af50f07169`. Verified archive CRC, `bundletool validate`, `jarsigner`, upload certificate match with 18 using `keytool`, API target 36 and 16 KiB segment alignment of the 56 inspected 64-bit native libraries.
- Uploaded the AAB to [Google Play internal testing](https://play.google.com/apps/internaltest/4701728947947322522). Play confirmed version code 19 available to internal testers. No tester changes. Play's estimated download fell from 30.6 to 28.1 MB and the permission count from 16 to 14, with no phone or tablet exclusions added. Production stays on 18. Verify 19 on a real device before considering promotion. No public or closed-track rollout.
- [Mobile update 51874954605](https://github.com/imehdiamiri/8playo/actions/runs/51874954605) published [Expo Go group d15e1679-b544-40f2-a7d1-22404f041e5e](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/d15e1679-b544-40f2-a7d1-22404f041e5e) from the same commit to `expo-go-sdk58` in preview, runtime `exposdk:58.0.0`. iOS `01a2afe4-4c03-7e4f-b435-0110657b15c1`, Android `01a2afe4-4c03-7a02-b011-58ee72dbbf9d`. The protocol v1 response matched the IDs and runtime. Verified both launch hashes, 130 iOS asset hashes and 134 Android asset hashes against the manifests, reusing 123 shared files. These checks confirm delivery only. Test native sign-in on a signed build.
- EAS read-only `build:list` and `build:version:get` verified that iOS production build [19](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/fb37e442-8dce-4dad-a5fd-dbdf1f8f99ca) is still the latest completed archive and 21 is the counter only. The last verified production iOS update is [e6e0c1f0](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/e6e0c1f0-3578-4596-befa-00406b955a8c), from December 21. `eas fingerprint:compare` found only Android settings inside expoConfig changed from 19. Compared with 18 the .gitignore input also differed. This does not establish physical device behavior. No production OTA, iOS build charge or App Review submission. Recheck quota January 1, 2027 before creating a new archive. The App Store Connect session expired. Verify the review account on-device, microphone, Apple sign-in, revocation, deletion receipt and the requested Guideline 2.1 recording before submission.

### December 26, 2026 - native Android rehearsal and mobile workflow follow-up

- [PR #28](https://github.com/imehdiamiri/8playo/pull/28) passed its checks and [main CI](https://github.com/imehdiamiri/8playo/actions/runs/51870816922) published `2caec06` to https://8playo.com. Firebase finished issuing the legacy certificate. A fresh HTTPS request to `www.partybot.games/invite?code=TEST42` returned 301 to the exact matching path and query on 8playo.com.
- Checkpoint `codex/checkpoint-20261226-eas-native`. Isolated Expo prebuild and Gradle `:app:assembleRelease` for x86_64 passed. Used a local test signature, a short Windows scratch directory and CMake unity batch size one for long gesture-handler object paths in that directory only. The package passed `apksigner verify` and `zipalign -c -P 16 4`. The manifest had no billing, shared storage, overlay, location or camera permission. Tested cold launch and pre-auth invitation routing on an isolated API 37 emulator with 16 KiB pages. Explicit package routing is not a real Play App Links verification.
- The emulator reproduced the keyboard covering the nickname and signup actions. Moved navigation above the keyboard, retained edit focus on soft Next and kept the authentication card clear of the status bar. Checked nickname on 320×711 and 320×569 device layouts. Account flow tests passed at four browser sizes. Expo typecheck and 56 targeted tests passed. No real account or email was used.
- Corrected the runtime gate after comparing the actual EAS 24.8 and 28.4 response schema. Accept matching nested `runtime.version` or flat `runtimeVersion` only, reject missing and conflicting values. Deployment scope tests and isolated CLI fixtures passed. Local `eas build:inspect` excluded about 23 MiB of store assets and documentation while retaining both Firebase client config files and the mobile source. No mobile publication in this commit.

### December 26, 2026 - public web and Firebase verification for df8f301

- [PR #27](https://github.com/imehdiamiri/8playo/pull/27) merged after [candidate CI](https://github.com/imehdiamiri/8playo/actions/runs/51866971910). [Main CI and Hosting](https://github.com/imehdiamiri/8playo/actions/runs/51867463869) published `df8f30148d744132e77af652501f37d1eeb39d5c` to https://8playo.com. The entry `entry-7913590f6ff24bf25cc1dcf120c3a048.js` and three split files matched the release SHA-256 receipts. All 17 sampled public paths returned 200. Verified production sign-in navigation and password recovery entry without sending a real email.
- Expo typecheck, 504 Jest tests in 68 suites and 96 backend tests passed. The three dependency audits reported no known vulnerabilities at review time. Local Chromium and WebKit runs covered all 20 games with fixtures, 69 setup and viewport cases, the six tools, deck navigation and account screens. These tests do not establish real phone audio, actual external sign-in, email delivery or real account deletion.
- Ran Firebase CLI dry run and deploy with `--only database,firestore:rules,functions:deleteAccount,functions:searchUsers --project partyplay-8`. Database and Firestore rules were confirmed deployed. Both scoped Gen 2 functions were ACTIVE on Node 22 in us-central1. Re-read the deployed RTDB rules and matched all 19 top-level keys. Firebase CLI recommends a future major firebase-functions upgrade. Treat it as a separate migration.
- Play Console reported Android build 18 at full rollout in 178 markets. Verified both `8playo.com` and `partybot.games` direct App Links. The canonical www alias redirects with the invite query intact. Registered the missing `www.partybot.games` Firebase Hosting redirect to `8playo.com`. Its separate TLS certificate was still provisioning at the first recheck.
- Latest confirmed mobile archives remain Android 18 (`00caf99`) and iOS 19 (`ee0e052`). No paid build, store upload or OTA in this batch. The December 21 App Store Connect check showed Prepare for Submission and an outstanding Guideline 2.1 request. The session expired before a live recheck. Keep the owner's free-build preference. A fresh iPhone build, on-device Apple sign-in and revocation, deletion receipt check, reporting/blocking video and review confirmation remain required.

### December 26, 2026 - Android free-release safeguards from df8f301

- Local checkpoint `codex/checkpoint-20261226-android-manifest`. The isolated Android prebuild showed an unnecessary overlay permission and automatic OS backup despite local Firebase authentication persistence. Disabled cloud auto-backup and blocked overlays, shared-storage and billing permissions. Removed RevenueCat from Android autolinking. The iOS exclusions and Expo Go SDK 58 track are unchanged. No previous user export was staged.
- The Android and iOS dynamic native configs now resolve to `1.4.0-free.1`. The preview guard rejects absent or mismatched platform runtimes before a publish. Never deliver this Android update to the `1.4.0` binaries. Native changes require a fresh build.
- Five focused release and invite suites (35 tests) and seven isolated mobile workflow scenarios passed. Generated Android configuration contained the expected runtime, permission removal directives and backup setting. Signed store checks and release receipts remain separate.

### December 25, 2026 - review follow-up for PR #27 at 530ca0b

- Shorter results for small screens and groups. At four players the replay and share controls now fit above the fold in both browser fixtures. Unsupported Web Share falls back to explicit copy or selectable results. A cancelled share does not trigger a copy.
- Invitation codes are available independently of statistics. Disconnected reads offer retry after 12 seconds while preserving the incoming code. Covered by the isolated account journey.
- Expo typecheck and seven focused Jest tests passed. Compared with the same baseline as below, the final local web entry is 6,484,415 bytes (gzip 1,391,265). Browser tests use mocked identities and clipboard. No user data was shared. Release receipts follow after deployment.

### December 25, 2026 - public readiness candidate 0d36430

- Base `2e4d27f`, local checkpoint `codex/checkpoint-20261225-audit`. The release stays free, with the existing package IDs. User data exports and credentials remain outside Git.
- Deferred web translations and Firestore, removed unused Storage initialization, and packaged lossless WebP brand assets. Local Expo entry went from 10,316,668 to 6,482,773 bytes (gzip 2,008,956 to 1,390,644). The two onboarding images and wordmark went from 2,812,824 to 1,687,810 bytes. These are byte counts, not device timing claims.
- Reverse Singing reverses captured PCM frames directly and cleans up takes. A local Node comparison with in-memory file I/O against `2e4d27f` yielded identical mono WAV bytes for 1, 10 and 60 seconds. On 60 s the isolated median across five trials was 95.0 ms before and 0.71 ms after. This excludes real device I/O, codec and playback latency.
- Added password recovery, Apple web popup resolution, invite continuity across registration, explicit invite redemption and a recent-login requirement before deletion. Restricted social accounts keep private functions. Indexed cleanup includes telemetry and friend requests. Client Firestore history writes closed. Public App Links certificates from Play Console committed for the registered ID, with direct-host auto-verification in the next Android binary.
- Local checks passed: Expo typecheck, 68 Jest suites (502 tests before the additional Android manifest assertion, then 53 focused checks), 96 backend tests via Firebase emulators, 11 scope/dependency regression tests, npm ci dry runs and audit (zero reported in all three trees), Next.js admin production build, Expo web and local iOS/Android exports, and source guard. Scoped Firebase CLI deploy dry-run passed. Active RTDB rules matched the base revision.
- Isolated browser checks used a simulated identity. Covered all 20 web game journeys in Chromium and WebKit, 69 setup/viewport cases, 36 card transitions, six tools, account screens at four dimensions, mocked deletion, invite redemption and translation failure/retry. WebKit on Windows used simulated audio controls. These checks are not physical device tests or real OAuth or SMTP confirmation.
- Candidate only at this point. Hosting target https://8playo.com. Backend targets limited to database rules, Firestore rules, searchUsers and deleteAccount. No store release, paid build or incompatible OTA. Play Console showed build 18 at 100% in 178 territories. Apple session expired. Last known TestFlight build 19 predates this change. Fresh signed binaries, device verification, Apple login/deletion and the requested review video remain separate gates.

### December 22, 2026 - iOS build request from 60640aa

- EAS CLI 24.8.0 build --platform ios --profile production --non-interactive --no-wait verified signing and uploaded the archive. Expo reserved 21 then rejected the request due to the free iOS quota until January 1, 2027. No build ID, IPA, TestFlight submission, public release or purchase. Build 19 remains latest. Next build may use a higher number.
- One device-only follow-up scheduled on this Windows machine for January 1 at 10:00 Turkey time for a free build and internal TestFlight submission only. Check for existing builds first. Physical-device testing and review video still required before App Review.

### December 21, 2026 - Apple review follow-up at 51b411e

- App Store Connect confirmed 1.4.0 Prepare for Submission with build 19, manual release, sign-in required and unresolved November 29 Guideline 2.1 information request. Saved and verified Notes covering self-service deletion, Apple reauthentication, Firestore and Google Workspace receipts. No submission. Four screenshots present in each of the medium and large Dynamic Island and 13-inch iPad slots. Larger sets still require visual comparison with the final build.
- Registered only info@digiget.com in the team's Apple private email relay sources. Apple confirmed registration and SPF. End-to-end relay delivery and native Apple revocation need physical testing. For the required video use a disposable sign-up and a separate consenting test target, select Something else and label the report as QA. Add recording details to Notes when available.

### December 21, 2026 - TestFlight profile update, d4b87ba

- Firebase Apple provider enabled and code-flow team/key/service identifiers matched the app and setup record. Existing review user signed in successfully. No physical Apple device attached. Apple-specific revocation still needs a real test, separate from the successful disposable email test. Verify sender registration for Apple private relay.
- npm --prefix expo test -- --runInBand --runTestsByPath for appleAccountDeletion, freeIosCandidate and freeRelease: 10 passed. Build 19 production archive still latest, unchanged native dependencies and config. Export-time Google ads warning concerns a plugin excluded from the iOS build. Expo displayed 15 iOS builds in December. No paid build.
- eas update --platform ios --branch production --environment production: [group e6e0c1f0](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/e6e0c1f0-3578-4596-befa-00406b955a8c), update 01a29924-f6b1-7c79-82c2-a513d8ea73f6, runtime 1.4.0-free.1. Production manifest and authenticated launch asset HTTP 200, SHA-256 verified. Untracked data_safety_export.csv outside expo excluded from Git. No new IPA or review submission. ASC sign-in, device recording and iPad evidence pending.

### December 21, 2026 - deletion and verified email receipts, 8e044ba

- Merged PRs #25 and #26 after successful app/backend CI. Hosting confirmed at https://8playo.com (run 50826130787). Public instructions at https://8playo.com/delete-account/ link to Profile.
- Rotated the unused Google app password before deployment. Stored replacement in project Secret Manager. Firebase CLI deployed only functions:deleteAccount in us-central1 (partyplay-8). The default runtime service account has Secret Accessor on this secret. Only deleteAccount binds it in source.
- Live isolated verified test alias: callable returned HTTP 200, ok=true and receipt=sent. Confirmed Firebase Auth record absent and actual Gmail inbox delivery. No existing account deleted. 9 focused emulator tests passed; mocked browser completion returned to onboarding.
- Receipts are best effort for verified, non-synthetic mailboxes. Existing native clients use this backend. No new iOS/Android builds or OTA, no physical-device Apple revocation test in this batch.

### SMTP receipts - codex/smtp-deletion-receipts on f1c94c1

- PR #25 merged after CI. Exported web cancellation passed on 320, 390, 844 and 1440 widths. Intercepted success at 390 returned to onboarding after one POST. No real users deleted.
- Optional email verification, verified owner-only Gmail TLS receipts after deleteUser. Firebase database emulator with mocked auth and mail: 9 deletion tests passed. Expo typecheck passed. Requires PLAYO_SMTP_APP_PASSWORD and targeted functions:deleteAccount deployment. No new mobile binary.

### Direct account deletion - PR #25, e28ccd0

- Share self-service deletion across Profile surfaces and route public instructions to Profile. Expo typecheck and git diff --check passed. No production accounts used. Hosting confirmation and email provider pending. Existing native apps use the same callable. No binary submitted.

### December 20, 2026 — iOS storefront and privacy at 7f74c34

- [GitHub Mac capture](https://github.com/imehdiamiri/8playo/actions/runs/50654702314) compiled a native Release simulator app with guest play and no Google login configuration. The 27-minute job timed out during iPad boot (Waiting on Data Migration). Cleanup preserved the iPhone images at d6b9df9. Inspected four opaque 1206x2622 PNGs, uploaded them to the en-US medium iPhone draft and removed the old references from that slot. Verified all four new asset IDs in order after reload. Existing iPad screenshots retained. No new submission.

- App Store Connect confirmed China mainland Not Available and 174 regions available. Hong Kong, Macau, Taiwan and the future-storefront selection were retained. Apple indicated up to 24 hours for propagation.
- App Privacy republished and reloaded. 13 data types remain. Removed Phone Number, Coarse Location, Purchases and Advertising Data for the free iOS release. Removed advertising purposes and Device ID tracking. Retained Device ID for EAS-Client-ID, Contacts for the in-app social graph, and linked diagnostics for UID-scoped reporting. No Android or website privacy changes. Review disclosures before any SDK, geographic or monetization change.

### December 20, 2026 — Apple readiness check at 2416d17

- Updated Review Notes for items 2–6 of the November 29 request. Verified persistence after reloading App Store Connect. Free price, manual release, 16+ rating, rights entry and build 19 confirmed. No submission or release. See STORE_RELEASE.md for physical recording, account verification, screenshot, privacy and regional follow-up.
- HTTP 200 for https://8playo.com/, https://8playo.com/support and https://8playo.com/privacy. Expo Jest --runInBand --runTestsByPath for freeIosCandidate, freeRelease, socialModeration and reverseSingingNative passed 10/10. No native hardware connected. No build or OTA changes.

### December 20, 2026 — Android 18 production submission

- Promoted the unchanged signed build 18 (1.4.0, source `00caf99`) via Play Console. Submitted one change for full rollout in all targeted countries. Console confirmed Changes in review with automatic checks running and managed publishing off. Public availability pending. No iOS or web changes.

### December 20, 2026 — Mobile refresh from 00caf99

- `eas build --platform android --profile production --non-interactive --no-wait` finished [18](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/b7d6f003-8fe7-4130-bf6b-f85584a9c80c). 93,437,987 bytes, SHA-256 `be45a7979fe7649e9b9124fd473a7615cac44aece26d2cc03c92d42e7058bb1b`. jarsigner verified, keytool certificate matches 17, ZIP and embedded feature markers passed. Play confirmed [internal 18](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/tracks/4701728947947322522/releases/4/details) available. Production 17 at 100%. No public rollout of 18.

- Source `00caf998607f1057ac1164be4e26a1608ff6b431`, same app as web PR #24. EAS marked the checkout dirty due to an unrelated untracked CSV outside Expo. No tracked app changes. No native config, plugin or dependency change since iOS 19.
- `eas update --platform ios --branch production --environment production` delivered [group a081e3f9](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/a081e3f9-a5f5-47f2-bc8d-6bd4cf9e1005), iOS `01a2940f-fa16-7ad1-b0ce-931af727dcc7`, runtime 1.4.0-free.1. TestFlight 19 remains assigned to Internal QA. Prepare for Submission, no new IPA or App Review submission.
- APP_VARIANT=expo-go `eas update --platform all --branch expo-go-sdk58 --environment preview` published [group a50af238](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/a50af238-e0ef-4d81-af31-86da9bdb1e0a), Android `01a29412-8e19-7af0-9062-45de14c17066`, iOS `01a29412-8e19-7429-b6fd-8f62429d2568`. Verified all three manifest IDs and launch asset SHA-256 hashes using EAS manifest request headers. Device checks pending.

### December 20, 2026 — Unified card controls

- Checkpoint `41715cb`, branch `codex/unified-card-rails`. Reuse Talk A topics and centered shuffle for all seven decks. Hide unnecessary swipe hints and empty topic lists.
- Typecheck, 18 targeted Jest tests and web export passed. Chrome touch checks at 360×640 passed for seven categories, including empty and populated Favorites. Web only, no native builds or OTA.
- PR #24 merged as `ad42bae`. Actions 50636237697 deployed https://8playo.com/tools. Confirmed production receipt, bundle digest and overflow/Shuffle markers.

### December 20, 2026 — Talk rail A and shared navigation

- Checkpoint `c66110a`, branch `codex/talk-picker`. Replace grid C with guided Talk rail A, center Shuffle between Previous and Next, share circular Back and Skip artwork across navigation surfaces.
- Typecheck, 19 targeted tests and Chromium touch navigation at widths 320/360/390/520 passed. Web review only, no OTA or store builds.
- PR #23 merged as `bb44e74`. Actions 50634541692 deployed https://8playo.com/cards/talk. Verified receipt, entry digest, scroll controls and removal of grid markers.

### December 20, 2026 — Compact Talk grid C

- Checkpoint `ca2ad69`, branch `codex/talk-topic-grid`. Nine options, 40 px faces and 48 px touch targets. Short web layouts share the action row with shuffle. Other decks keep their horizontal navigation.
- Typecheck, 18 focused Jest checks, Expo web export and Chrome touch checks at widths 320/360/390/520 passed. PR #22 merged as `c76299c`. Actions 50632809233 deployed https://8playo.com/cards/talk. Verified receipt, bundle hash and grid markers. No native builds or OTA during web design review.

### December 20, 2026 — Release receipts for PRs #19–21

- Main `07983df`: Actions 50626444823 passed and deployed Hosting. Confirmed https://8playo.com/ci-release.json revision, entry SHA-256 and feature markers for recording-wave, deckFlick, recent history, discussion, header controls and blue Games.
- EAS Update `expo-go-sdk58` (preview only, exposdk:58.0.0), group `f9c80ddf-fbe1-4ec9-94b5-d015c8129586`. Android `01a2937a-7a67-7a37-94c3-6862a88dd024`, iOS `01a2937a-7a67-79d3-b8a3-1bb0123b1b27`. EAS marked the tree dirty; only the unrelated untracked root CSV was present. No native production update or store build. Real-device audio and Safari remain unverified.

### December 20, 2026 — Reverse Singing waveform

- Checkpoint `940f51d` (PR #20, Actions 50625303739). Confirmed https://8playo.com release receipt, bundle digest, Games blue, discussion, controls and swipe cue.
- Branch `codex/voice-wave`. Use live mic levels and saved PCM peaks. Seek from touch, follow playback time and retain original, reverse, half-speed and mimic selection. No new native dependencies.
- Passed typecheck, 28 targeted Jest tests and Expo web export. Static Chromium reverse_singing journey passed with simulated microphone, live bars, tap, drag, result and Retry. Physical phones not tested. Web and Expo Go SDK 58 preview pending CI. No store submission.

### December 20, 2026 — Discussion, swipe audio and game controls

- Checkpoint `416a486` (blue Games tab deployed to https://8playo.com via Actions 50623387691). Branch `codex/open-discussion`. Replace 672 repeated relationship cards with multilingual discussion topics and standalone prompts. Preserve previous favourites. Update the weather question, shuffle around recent views, refine game navigation and isolate a quieter web swipe sound.
- Typecheck and 61 targeted Jest tests passed. Offline translation assembly passed. Web and SDK 58 Expo Go pending CI. No store binaries or backend changes.

### December 20, 2026 — Restore blue Games tab

- Checkpoint `49d5e7a`. Restored the raised Games disc and active label from `4eb3cd3` without changing the violet Games/Ideas selector. Updated the tab color expectation. Targeted Jest tabNavigationSdk58 passed 12/12. No native changes.

### December 20, 2026 — English prompts and aligned translations

- Checkpoint `e92fecb`, branch `codex/card-questions`. Updated 1,329 English prompts (697 Discussion, 458 Most Likely To, 152 other Talk, 19 Challenges and 3 Couple). Added shared multilingual question keys for situation-specific prompts and revised all 112 scene translations in Turkish, German, French and Arabic.
- Offline assembly completed without unused corrections. Compared all 4,008 IDs and positions with the prior deck. Expo typecheck and 28 targeted tests passed. Fixed the initial CI contentExpansion mismatch by applying the question helper to both source decks. All 466 tests passed on [PR 18](https://github.com/imehdiamiri/8playo/pull/18) `15df1ae`.
- [Main CI 50620587747](https://github.com/imehdiamiri/8playo/actions/runs/50620587747) published `3763a9e` to [web](https://8playo.com). Confirmed release receipt, SHA-256, English prompts and sampled translations. Checked channel and builds before APP_VARIANT=expo-go eas update --platform all --branch expo-go-sdk58 --environment preview. [SDK 58 group f727f540-af3a-446d-8572-ced97ee99dee](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/f727f540-af3a-446d-8572-ced97ee99dee), Android `01a29349-6c62-79c5-8db8-95909eed5f05`, iOS `01a29349-6c62-77a2-be07-e4ba1fcfca06`. No physical device test, standalone OTA or store release.

### December 20, 2026 — Persian card clarity

- Checkpoint `1e8a573`, branch `codex/clear-persian-cards`. Edited Persian text on 2,038 cards, including 905 Discussion and all 458 Most Likely To cards. Paired each of 112 relationship situations with a specific practical question and kept the offline assembler in sync.
- Compared all 4,008 rendered records against the checkpoint. IDs, order, English and four non-Persian translations were unchanged. Expo typecheck passed. Jest cardTranslations, cardDeck, cardNavigation and cardSwipe passed (28 tests), then cardTranslations passed again after wording polish. Reassembling from reconstructed offline caches yielded an identical bank.
- [PR 17](https://github.com/imehdiamiri/8playo/pull/17) `58cd22c` merged as `00a35c9`. [Main CI 50617246645](https://github.com/imehdiamiri/8playo/actions/runs/50617246645) deployed [web](https://8playo.com). Verified receipt, live bundle SHA-256 and three revised Persian strings.
- Checked builds and channel, then APP_VARIANT=expo-go `eas update --platform all --branch expo-go-sdk58 --environment preview` published [SDK 58 group 6b2bfcc3-ab20-4e35-a52b-e927c1ea8b97](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/6b2bfcc3-ab20-4e35-a52b-e927c1ea8b97). Android `01a29329-a86f-706f-bda4-518d2c84cb60`, iOS `01a29329-a86f-7be1-b700-d197a6c9b790`. No standalone OTA, store submission or device verification.

### December 18, 2026 — Finger Count sound cues

- [PR 16](https://github.com/imehdiamiri/8playo/pull/16) `55fc09c` merged as `81cee6a`. [Main CI 50269319306](https://github.com/imehdiamiri/8playo/actions/runs/50269319306) deployed [web](https://8playo.com/game/finger_count). Verified the release receipt, bundle SHA-256 and all five cue IDs. After checking existing builds and channel, APP_VARIANT=expo-go `eas update --platform all --branch expo-go-sdk58 --environment preview` confirmed [SDK 58 group 525f9735-5775-4367-9150-92ad2745369c](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/525f9735-5775-4367-9150-92ad2745369c), iOS `01a28890-c869-74b5-8010-3a5201fab72b`, Android `01a28890-c869-7078-808f-d52c2a010be9`. No standalone OTA.

- Checkpoint `10f3126`. Added original touch, three rising countdown beats and a distinct short GO chord. Web and native share the same synthesis and settings. No microphone, timing or scoring changes. `node expo/scripts/generate-tool-sounds.cjs finger` produced only the five new native assets.
- Passed Expo typecheck, 29 focused gameSoundDesign/fingerCount tests and Expo web export. Offline `verify-finger-count.cjs chromium 2` verified the Web Audio starts (separate touches, grouped contacts, no movement or lift cues, rising beats and GO). Used a silent audio sink so the headless clock advances. Windows WebKit passed gameplay checks but lacks Web Audio. No physical phone verification or store submission.

### December 18, 2026 — Finger Count

- [PR 15](https://github.com/imehdiamiri/8playo/pull/15) `10f552f` merged as `7c2f5d5`. [Main CI 50262430719](https://github.com/imehdiamiri/8playo/actions/runs/50262430719) passed and deployed Firebase Hosting. Verified receipt commit, entry SHA-256, game and ring markers, [live game](https://8playo.com/game/finger_count) and [guide](https://8playo.com/games/finger-count).
- Inspected SDK 58 channel and recent builds. APP_VARIANT=expo-go `eas update --platform all --branch expo-go-sdk58 --environment preview` confirmed [preview group 590e092e-5822-425a-a6ed-961413f565a4](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/590e092e-5822-425a-a6ed-961413f565a4), iOS `01a2886b-81a8-773d-8120-fbe1a0477a76`, Android `01a2886b-81a8-7c03-a8f7-72d4d8ea62a4`, runtime exposdk:58.0.0. No standalone OTA or store changes.

- Checkpoint `bd9fb87`, branch `codex/finger-count`. Added the 20th game with matching library/hero art, guide and local setup for 2–10 players. Each player calls once per round. Touch rings follow the contacts, GO lasts 500 ms, the count locks and the group judges the call. No microphone, network service or new native dependency.
- Passed Expo typecheck, 58 tests across fingerCount, partySession, homeGridHydration and gameLogic, Expo web export and static guide generation. Offline `verify-finger-count.cjs chromium 5` and `webkit 10` passed through scoring, replay and exit. Chromium exercised touch injection and drag, partial lifts and WebKit use synthetic touch events. Physical simultaneous touch capacity varies by device. No device or store release in this change. Android 17 remains a separate submission, iOS build held.

### December 18, 2026 — Android 17 and iOS hold

- Final status after staging at `9dd0da1`: the owner confirmed Play-installed device checks and requested production review. Submitted the single full rollout of 17 (1.4.0). [Play Console](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing) confirmed “1 change sent for review” and “Changes in review”. Managed publishing is off. Public approval is pending.

- Production AAB 1.4.0 (17) from `2497ebc13f06fa7668b0696b01cfad6469ece7b6`. `git diff 5ac08c8 HEAD -- expo` was empty. Matches [web](https://8playo.com) and the SDK 58 preview source, including the violet navigation, raised library selector, borderless cards, 19 games and 4,008 cards.
- `eas build --platform android --profile production --non-interactive --no-wait` finished [ff775b89-4e05-4454-83f5-4a698958846a](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/ff775b89-4e05-4454-83f5-4a698958846a). 93,316,114 bytes, SHA-256 `a539db7beeeb4b86eecbd8bc4d2309d6116c096a5317668d971c06b9a13d0a21`. Verified EAS source, jarsigner signature, keytool certificate against 16, ZIP integrity and embedded UI and content markers. Reused the passing app CI for unchanged code.
- [Google Play](https://play.google.com/apps/internaltest/4701728947947322522) confirmed “Available to internal testers” for 17. Replaced 16 in production with 17, saved in Publishing overview pending review submission and device verification. No closed test changes, public rollout or OTA. Owner chose to wait for the free iOS quota reset on January 1, 2027. No Apple submission or paid build.

### December 18, 2026 — library update and Android internal release

- [PR 14](https://github.com/imehdiamiri/8playo/pull/14) head `0e69b23` merged as `5ac08c83a690a7c883f3c3fef6ff81a223cb5ef3`. CI 50168603957 passed after a failed-job retry for one backend timeout. [Main CI](https://github.com/imehdiamiri/8playo/actions/runs/50169772295) passed and published [8playo.com](https://8playo.com). Checked the [receipt](https://8playo.com/ci-release.json), deployed entry SHA-256, home, Tools and the new UI and content markers. For small changes check only affected interactions locally and reuse CI.
- `eas update --platform all --branch expo-go-sdk58 --environment preview` with APP_VARIANT=expo-go published [group 2a67e84b-1489-4c77-bb0b-7460450a4d8e](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/2a67e84b-1489-4c77-bb0b-7460450a4d8e). iOS `01a28610-b69c-720e-ae0d-00cc475cc7a8`, Android `01a28610-b69c-74e7-b25b-d2c5de6298b8`. Verified SDK 58 manifests and both CDN bundle hashes. No standalone OTA.
- Android 1.4.0 (16) from `1ba07f1`, EAS `d66d35fc-7eab-449e-b421-9988dde7d7d2`, SHA-256 `f599e54f44bd5ad34a567f8ae44d5e3f4fb763a082e03d725cd9b336293fb7d1`. Bundletool validate and manifest, jarsigner verification, certificate comparison with 11, ZIP integrity and embedded content markers passed. Play confirmed internal availability and saved the production draft. No public rollout. See STORE_RELEASE.md for device and iOS blockers.

- Library depth follow-up to `220b2fb`: borderless game faces press into a narrower 3 px base. The selected Games / Ideas button uses the same relief. Preserve hero and category outlines. Focused Chrome and WebKit checks verified 19 borderless tiles, Games to Ideas and back, 2 px press travel, stationary hit boxes and opening a game. Typecheck and static export passed. The 4,008-card gameplay run completed separately with 19/19 representative paths per browser (emulated devices, WebKit audio controls simulated).

- Games accent follow-up to `1ba07f1`: sample the opaque violet of the logo's 8 (`#723BF9`) for the active Games disc and library button. Use lighter violet for small text. Tools, Friends and Ideas retain their colors. Typecheck, 12 tab tests, Expo web export, and the WebKit/Chrome mobile checks for both selectors and the three Couple filters passed. Android build 16 (`d66d35fc-7eab-449e-b421-9988dde7d7d2`) started on `1ba07f1` with the revised die and 4,008 cards, before the violet change.

- Tools icon refinement after `b068212`: larger three-pip die, visible separation and two short writing strokes on the card. Verified both tab states and all three Couple filters again in mobile WebKit and Chrome. Android 15 (`6dca34f5-e47b-47ea-bea6-d8566d18cc2e`) was queued at `b068212` with all 4,008 cards and the preceding icon. The previous SDK 58 group was verified on both platforms with the manifest-supplied asset headers, resolving the direct download 403.

### December 18, 2026 — 4,008 cards and Tools tab

- Branch `codex/couple-4008`, checkpoint `checkpoint/couple-ae8d299`. Added 76 individually written Couple cards, each in English plus five offline languages. Couple now has 96 questions, 96 dynamics and 95 playful prompts. All other counts are unchanged. Replace the wrench in the shared tab bar with a die and a tilted playing card. Updated Mac and Cloud handoff instructions.
- Typecheck, 53 tests in seven suites and Expo static web export passed. Opened Tools from the home tab in WebKit and Chrome mobile profiles and checked total 4,008, all three Couple filters, Persian translation and advancing to card two.
- Previous #13 merged as `ae8d299`. GitHub Actions 50162238013 deployed https://8playo.com and the entry hash, card markers and 27 paths passed. A second exported-web run with 3,932 cards passed all 19 representative journeys on both browser profiles with simulated identities and the two WebKit audio fixtures. Expo Go SDK 58 confirmed group `bf805363-d579-4209-a374-db495c2370f4` (iOS `01a285ef-bc69-7f45-bc2f-6365a6ad7950`, Android `01a285ef-bc69-7bd5-83ad-bef6372fc069`). Manifests matched. Direct asset requests from the local verifier returned HTTP 403. Android 14 (`9e9880c9-ab97-4ea1-8052-6d72b15c9f36`) targets that previous revision. Apple still has build 19 in Prepare for Submission. No public store release confirmed.

### December 18, 2026 — Discussion and small-screen follow-up

- Added 44 standalone questions with five offline translations to the 1,000-card expansion at `a1806f0`. Discussion now has 1,000, Talk has 2,453 and the catalog contains 3,932 distinct cards, 25 subtypes and 19,660 offline translations.
- A mobile WebKit screenshot showed the bottom of the translated question below the fold. Use compact bilingual layout on short web cards. Verified both filters, identity and six languages in WebKit and Chrome, plus 36 animated transitions at three widths, 41 targeted tests, typecheck and another static export. Test fixtures are isolated from live accounts.
- Production Android 13 (`58cfdb4f-ed4f-42a5-a4d3-4645d2162c59`) targets the previous 3,888-card revision. Do not represent it as including the extra 44.

### December 18, 2026 — Multilingual conversation decks

- Branch `codex/cards-dec18`, checkpoint `checkpoint/cards-dec18-c0b504d`. The previous release #12 deployed at https://8playo.com from `c0b504d` via Actions 50158287548. Verified the entry SHA-256, UI markers, home and all 19 game routes against the production receipt.
- Add 1,000 cards in ten offline packs, each ten situations by ten follow-ups, with five translations. Talk gets 800, including two new filters. Reword 672 legacy discussion questions and six other cards across languages while retaining IDs. Space related prompts in the shuffle. Reviewed samples and ran automated checks across the catalog. Full human translation review remains open.
- Typecheck, 41 tests across six card suites and web export passed. This revision is still subject to deployment and mobile build receipts. No change to billing or native modules.

### December 18, 2026 — Compact results and store preparation

- The browser screenshots from `4fb5543` exposed redundant final status panels, a misleading "Round 0" and oversized shared podiums. Retested the smaller layouts at 390×745 and 412×820. Typecheck, 97 targeted tests and static export passed again.
- Android production build 12 (`c498992f-4f66-4723-88a6-9d3f3fab6e78`) started from `4fb5543` before this results adjustment. The iOS free quota blocked creation of 20 after reservation. No binary 20 was produced. Production iOS channel and runtime `1.4.0-free.1` verified. No package, app config or native plugin changes since the 19 archive.

### December 17, 2026 — 19-game mobile candidates and browser regression pass

- Branch `codex/mobile-qa-dec17`, checkpoint `checkpoint/mobile-qa-ce5cbbe`. Bring Mind Sync, Wrong Answers Only and Secret Mission to the native local catalog. Share the guide for local-only games, timing feedback, visual cues, ranking, audio controls and private cards. Keep native playback, room capabilities and the free release configuration.
- Local Expo typecheck, 97 targeted tests across 10 suites, 3 deployment scope tests and Expo web export passed. Added `verify-game-journeys.cjs` for 16 games alongside `verify-party-games.cjs`. Use the exported static bundle and isolated fixture account, not production data. Chrome mobile emulation uses the browser fake microphone. On Windows WebKit without Web Audio, WEBKIT_AUDIO_CONTROLS_ONLY=1 is a UI-only fixture for the two audio studios.
- No real phone verification, store approval or production release implied. Keep separate receipts for the actual builds, web deployment and review evidence. No cross-runtime updates.

### December 17, 2026 — Gameplay review selections, web only

- Branch `codex/game-ui-dec17`, checkpoint `checkpoint/game-ui-8557e58`. Apply 18 New selections. Keep Draw & Rush and its restore flow. Web-only ranking starts in roster order and supports dragging and explicit adjacent swaps. Do not use the secret assignments for initial order.
- Local checks: Expo typecheck, 97 targeted Jest checks in 10 suites, 3 deployment-scope tests and static Expo web export passed. Intercepted Chromium checks covered timing, color controls, audio studios with synthetic capture, memory boards, private reveal, party actions and game cues. WebKit phone profiles covered three complete party games at 390×664 and 320×568. No physical device verification.
- Target https://8playo.com through Hosting CI after review. No mobile update or build. The web export still warns about absent native iOS Mobile Ads configuration. Recheck native configuration before resuming mobile releases.
- [PR #11](https://github.com/imehdiamiri/8playo/pull/11) passed [review CI](https://github.com/imehdiamiri/8playo/actions/runs/50150372931) and merged as `db3296ab5d90c91b2d01240765208acde052e98f`. [Hosting CI](https://github.com/imehdiamiri/8playo/actions/runs/50151461738) succeeded. Confirmed https://8playo.com release receipt, JavaScript SHA-256 `93f3a0bc058ed0617a2084e5566eae7d39f84255feb06b9780ff47a72f308856`, six UI markers, home and 19 game routes at 20:40 UTC. Rechecked the public bundle with a simulated offline identity in WebKit. Color Match touch at 320, 375 and 390 px and Ten Tangle reorder and lock passed. The existing EAS iOS configuration excludes the ads plugin.

### December 17, 2026 — Web dice flight and coin edge

- Checkpoint `checkpoint/toss-5cc5804` on `codex/toss-flight`. WebKit flattened rotating faces, leaving a blank frame edge-on. Project cube faces and the coin cylinder from elapsed time with a continuous gold band. Vary each die's independent three-axis trajectory and increase lift. Keep the independent rejection-sampled outcomes, including natural repeats.
- TypeScript, 21 focused Jest tests (toss, tools, deck), three deployment-scope tests and a web export passed. Ran `node scripts/verify-web-toss.cjs` across five window sizes. Sampled edge and mid-flight projections in WebKit and Chromium at 390×664 using an offline identity. All start/end pairs and a sweep of edge angles passed.
- Web target https://8playo.com only. No backend, native, Expo Go, OTA or store release. Physical device Safari has not been tested. Game design concepts remain separate from production.
- [PR #10](https://github.com/imehdiamiri/8playo/pull/10) passed [CI](https://github.com/imehdiamiri/8playo/actions/runs/50076330388) with 451 app tests. Merged as `363d49b4d2a452eb032b8fd25e8a10688eae7e84`. [Hosting](https://github.com/imehdiamiri/8playo/actions/runs/50077395187) succeeded. Verified the public receipt, JS SHA-256 `d19efbaf7e4e7eb3b3922f3f08cec0cf8eea777379c953d68b18cba4c9d85d21`, home, tools, dice, coin and onboarding routes on December 17 at 14:39 UTC.
- Replayed the public bundle with an isolated fixture login in WebKit and Chromium. Sampled 113 and 109 coin frames and 51 and 85 four-dice frames respectively, with nonzero coin height and one to three visible faces per die. Inspected edge-on screenshots. Local sanity samples of 60,000 draws per tool gave 9,946–10,069 occurrences per die face and 30,087/29,913 coin outcomes.

### December 16, 2026 — Phone web game fixes and Cloud continuity

- Checkpoint `checkpoint/web-iphone-55ecee6` on `codex/party-webkit-cloud`. The phone tap count could carry over from Setup or the previous player's handoff. Scope duplicate protection to the current control and player. Refresh clocks on visibility changes and cover a private mission on pagehide.
- Show player information below narrow illustrations. Compact the three results screens on short viewports and put replay beside the results in landscape. Added a Cloud handoff guide and repeatable WebKit and Chromium modes to the offline game suite.
- Local web export, TypeScript, 23 focused Jest checks and 3 deployment scope checks passed. Tested countdown, judgement, timers, scores, replay and confirmed exits with an intercepted test identity. WebKit 26.5 in phone viewports, mobile Chromium and Puppeteer ran on Windows. A separate three-minute mission timeout completed. No real iPhone, hardware keyboard, live Firebase login or physical Safari test.
- A fast drag off the reveal button could suppress Chromium's following click. Only a fresh stationary touch on the enabled pass control can supply a missing click. Let the original click finish first to prevent it from hitting Start timer on WebKit. Short portrait guides keep the action clear of navigation.
- Web target https://8playo.com only. No backend, mobile build, OTA or store releases. The existing iOS ads configuration warning remains a native-release check.
- [PR #9](https://github.com/imehdiamiri/8playo/pull/9) passed [CI](https://github.com/imehdiamiri/8playo/actions/runs/49902475096) including 450 tests in 65 app suites. Merged as `8d6d9e989c0d88b4fe1a06e0dc3832f6dd35a5a2`. The 8playo Cloud checkout confirmed this revision and CLOUD_HANDOFF.md.
- [Hosting workflow](https://github.com/imehdiamiri/8playo/actions/runs/49903329132) succeeded. Verified https://8playo.com/ci-release.json and the public entry SHA-256 `564cea03a6ec2f1e917691d94bb1d283ed4a9bf085bf0535f567b62c79a74031` on December 16 at 21:04 UTC. Confirmed 24 HTML routes, 19 sitemap guide entries, the three new guides, their exported covers and both Vazir web fonts.
- Replayed the three full games with the public entry and assets using the isolated test identity on WebKit 390×664 and Chromium 412×780. Both passed through results, replay and confirmed exit. Local coverage also included short portrait, landscape and 12-player groups. Physical iPhone Safari and live sign-in remain unverified.

### December 16, 2026 — Recurring cast on new web covers

- Checkpoint `checkpoint/web-heroes-8a6dd17` on `codex/party-hero-cast`. Replaced the three original one-phone illustrations with the recognizable Imposter and Draw & Rush cast. Two identical answers, an apple described as a banana, and a sealed mission are the three visual cues. The library, Guide A and public game pages use the same 378 × 250 WebP per game.
- Local `expo export --platform web` produced 100 routes. The four home grid tests passed. Generated all 19 public game pages with valid cover links, counts, Play links and sitemap entries. Web target https://8playo.com. No OTA, native build, store action or backend deployment.
- [PR #8](https://github.com/imehdiamiri/8playo/pull/8) passed [CI](https://github.com/imehdiamiri/8playo/actions/runs/49888218268) and merged as `aeb8917e332b225896eb514b2e8cd72f713e6c7c`. Reviewed the new cast in the four-column and two-column game grids and in Guide A on compact, portrait and landscape web layouts.
- [Main CI and Firebase Hosting](https://github.com/imehdiamiri/8playo/actions/runs/49889226094) succeeded. The live https://8playo.com/ci-release.json matched the merge and the downloaded entry SHA-256 `f9f388e1e594348bf20ce82a093b7f4c298e765e120acce9d451c18c5279921f`. The Node smoke check verified 24 HTML routes, 19 sitemap entries and the three new rules pages. Each updated cover was referenced by both the live JS bundle and its public guide. All three WebPs and both Vazir fonts matched the local export byte for byte. Mobile releases remain on hold. No physical device or Safari check.

### December 16, 2026 — One-phone games, Guide A and Persian typography

- Started at `checkpoint/web-party-12c6690` on `codex/party-games-and-preview`. Guide A covers 19 web games. Gameplay A applies to 17 selections including Mind Sync, Wrong Answers Only and Secret Mission. Pass & Guess uses B. The existing Reverse Singing studio stays in place. Shared dialog alternatives remain outside the app.
- Added offline one-phone content, turn controls, timers, local scoring and replay. Secret roles only appear on hold. Persian translations and language buttons in decks and Imposter use locally hosted Vazir v30.1.0 under SIL OFL 1.1. Source and license at https://github.com/rastikerdar/vazirmatn/tree/v30.1.0.
- Local `npm run typecheck`, `npm test -- --silent --runInBand` (445 tests before the extra board suite), one-off `expo export --platform web` (100 routes), and Chrome fixtures passed. Checks included verify-library-art, -navigation-layout (66 setup cases), -start-flow, -party-games, -web-tools, -web-game-cues, -timing-games, -web-studios, -web-game-sounds, -audio-handoff and -party-actions. All 19 guide screens captured on web. Final copy aligns Imposter and Pass & Guess with their new controls.
- Web-only release target https://8playo.com. No backend deployment, Expo update, native build or store submission. No physical phone or Safari validation. The web export logs the existing missing iOS AdMob ID warning. The iOS build configuration filters out this plugin. Recheck before a native release.
- [PR #7](https://github.com/imehdiamiri/8playo/pull/7) initially stopped before Hosting because the static guide reader could not parse the web catalog spread. It now reads two literal catalogs and uses the same exported covers as the library. A local check verified 19 public pages, images, player counts, Play links and sitemap entries. A small-screen Persian card transition changed height during testing. Use the same preloaded regular face for deck labels and text. The targeted 27-test rerun passed.
- [PR checks](https://github.com/imehdiamiri/8playo/actions/runs/49886144655) passed with 447 tests across 65 suites, backend tests, dependency checks and web synchronization. Merged as `8a6dd176992c338d304f42fa786e7affba8258e7`. Local `verify-card-motion.cjs` passed all 36 transitions in English and Persian at three sizes. Touch emulation confirmed that releasing a hold outside the control conceals the secret in both Imposter and Secret Mission.
- [Main CI and Hosting](https://github.com/imehdiamiri/8playo/actions/runs/49887078545) published `8a6dd176992c338d304f42fa786e7affba8258e7` at https://8playo.com. The live entry SHA-256 was `0f53c3ad5d9e0589614a1ba1f9fcce5b3f27bbf2beeb5ff8c0138f107d456f7e`. Checked 24 routes, 19 sitemap guide entries, all three new guide pages, covers and both Vazir fonts. The subsequent art update is tracked above.

### December 16, 2026 — Approved web tools and sounds

- Checkpoint `checkpoint/web-tools-04f8e7e`. Applied Tools, Coin, Wheel and Teams A, Dice C with Bounce only, and Hourglass C. Both Bottle modes and artwork are unchanged. The A/B/C review script targets the historical preview export only.
- Bundled 12 short, web-specific CC0 recording edits for six tools. See `expo/assets/sounds/tools/web/SOURCES.md` for measured levels and timing. Each of the 16 games has an assigned instrument and tuning. Removed implicit web sounds from haptics after reproducing overlapping feedback. Keep the microphone, playback, listening targets and hidden timers clear of incidental effects.
- Local checks passed with `npm run typecheck`, `npm test -- --silent --runInBand` (434 tests in 63 suites) and one-off `expo export --platform web` (91 routes). Chrome with local fixtures passed verify-web-tools, -toss, -sand and -wheel, including small landscape and reduced motion. The final audio pass covered verify-web-tool-sounds, -game-sounds and -studios, including mute, Back, real buffer starts, distinct feedback, a synthetic microphone, slow playback and isolated target tones. `node scripts/preview-approved-sounds.cjs .expo/8playo-sounds.html --screens` produces the offline gallery after those checks. Seven captures and 22 playable samples verified.
- [PR #6](https://github.com/imehdiamiri/8playo/pull/6) merged `4eb3cd3` after the [PR checks](https://github.com/imehdiamiri/8playo/actions/runs/49871242051) passed. The initial emulator run hit the 20 s RevenueCat transaction conflict test timeout. Its retry and the main run passed with no backend or assertion changes. Additional local Chrome checks passed for timing, party actions, game cues and 36 card promotions across English and Persian.
- [Main CI 49872462079](https://github.com/imehdiamiri/8playo/actions/runs/49872462079) published `4674c54b0da39a357cd2a72e44a1b7a57253e314` to https://8playo.com/tools. The live receipt and bundle matched SHA-256 `b840b79477e92ca69e70b4e1faf842f2bb18cae8ec407c2af013870b301d45e5`. Home, Tools, six tool URLs and all 16 game detail URLs referenced that bundle. All 12 hosted WAV files matched the local test export byte for byte. No mobile OTA, store, signing or backend deployment. Physical phones and Safari were not exercised.

### December 16, 2026 — Web tool motion proposals

- Isolated on `codex/tools-motion-review` from `checkpoint/web-tools-1d229de`, after recording the live Bottle receipt. No Hosting, mobile, store or backend release of these proposals. Waiting for the owner's style and dice motion selections.
- A uses material illustrations, two dice roll styles, a rotating two-sided coin, synchronized sand, a numbered wheel hub and team card movement. B and C apply alternative presentation styles only to intercepted local browser captures. All three keep Bottle unchanged. Generate the local comparison with `node scripts/review-tool-motion.cjs ABC all film` using an offline export, Chromium and ffmpeg from expo/. Keep generated media outside Git.
- `npm run typecheck`, `npm test -- --silent --runInBand` (431 tests across 63 suites), one-off Expo export, verify-web-tools, verify-web-toss, verify-web-sand and the wheel browser checks passed. Covered 320×568 through 1440×900, both orientations, pause, finish, duplicate taps, result alignment and reduced motion. The standalone comparison was checked at widths 320, 390, 830 and 1360. Desktop Chrome with local fixtures only. No physical phone or Safari tests.
- Web Crypto samples once per outcome, retrying values beyond the last complete set of faces. Motion is independent of outcome selection. A local diagnostic of 60,000 samples per tool counted coin sides 29,961 / 30,039 and die sides 10,137 / 9,883 / 10,125 / 10,017 / 9,958 / 9,880. This is an offline logic check, not a service benchmark.

### December 16, 2026 — Bottle on the web

- Checkpoint `checkpoint/web-bottle-modes-77239c5`. Retain the original bottle artwork. With names requires two players. No names spins freely by touch or button, hides the roster and result, and preserves the list while switching back. Avoid a rectangular shadow around the bottle on the web.
- One-off Expo export, `node scripts/verify-web-tools.cjs` and the seven toolsFlow Jest cases passed. Checked 8, 16 and 30 players, edit locks, anonymous spin, restoration and touch at 320 × 568, 390 × 844 and 844 × 390 in local Chrome. The shadow refinement followed the geometry test.
- [CI 49862853868](https://github.com/imehdiamiri/8playo/actions/runs/49862853868) passed and published `1d229def716d893cd55dc52b58774dd51a09020a` to https://8playo.com/bottle. The live bundle matched SHA-256 `98012e7c726b6ff8593a9b88527e29f143b656d28f5c16c895c5186d35263e50` and all eight routes referenced it. Named and free mode markers are present. Other design experiments were absent. No native or backend deployment.

### December 16, 2026 — S4–S18 web review

- Checkpoint `checkpoint/web-screens-cf74d0a`. Implemented the selected introduction, setup, recording, color, sound, Tools, card, timer, bottle, friends, profile, sign-in and nickname patterns. See DESIGN_GUIDE.md v1.1. The separate shared-screen experiments remain proposals. Preserved all 16 selected covers and G/R behavior. Fixed the Memory Path restore override and a late web timer scroll event after preset selection.
- Reproduced input focus loss during the last onboarding scroll-snap event and disabled drag-based keyboard dismissal on web. Immediate typing retained the complete nickname in three browser widths. The 57 setup viewport cases passed across six widths.
- Local `npm run typecheck`, `npm test -- --runInBand` (423 tests), and one-off Expo web exports passed. Checked Color Match entry at seven dimensions, both start paths, Memory Path mode, player count and length after re-entry, timing of card promotions (36), 48 artwork pairs, game cues, a synthetic microphone, sound playback, color controls, 8/16/30-player bottle geometry and timer controls. Rechecked account entry, optional name and authenticated UI with intercepted local fixtures.
- [CI 49859829653](https://github.com/imehdiamiri/8playo/actions/runs/49859829653) passed and published `77239c5227aac68f823d321e0131f6b82fc4d643` to https://8playo.com/ via Firebase Hosting. Live entry SHA-256 `4bed8a91dbbb34d37d64c082ad6bd87d92b8dbda6af54306bf864d4564bc0e21` matched the release receipt. Verified 14 routes, 12 game markers, 15 screen markers, the account deletion instructions and exact matches for all 16 cover assets.
- No backend or mobile publication. No real user records, external sign-in, physical microphones or native devices used for the local browser checks. Safari and physical-device review remain open.

### December 16, 2026 — web artwork, game feedback and shared controls

- Checkpoint `checkpoint/web-design-3794862`. Use the selected cover on all 16 web details, a single 1 px stroke on tiles, topics and ready cards, and the R1–R6 web baseline in DESIGN_GUIDE.md. Prevent duplicate libraries after retired purchase links. Alternate screen designs stay in local review.
- G2, G5–G8 and G10–G16 include early/late timing, per-attempt feedback, editable digits, a beat marker, separated sliders, compact path settings, a next target, non-color cues, five-second drawing restore, inline bottle choices, a picker for six or more players, and swap feedback.
- Local app checks included 423 Jest tests and a one-off web export. Chrome offline tests used local fixtures. Verified 48 cover matches, 57 setup cases, six decks and multiple viewport sizes from 320 to 2560 px across the layout suite. Ran verify-library-art, verify-navigation-layout, verify-card-motion, verify-timing-games, verify-color-controls, verify-web-game-cues and verify-party-actions during the batch.
- [CI 49849846040](https://github.com/imehdiamiri/8playo/actions/runs/49849846040) passed scope, backend, app and Hosting deployment for `b2479e562d97243f3afc5ac213e1a6b1de720dbc`. Confirmed https://8playo.com/ci-release.json, downloaded entry SHA-256 `3186ac8a2dbeaa524ff692495cce0698b7ec8017929449569b80b4efb23cec77`, 12 gameplay markers, six live routes (home, Tools, Memory Path detail and setup, Color Match and Guess the Seconds) and all 16 cover references and hashes.
- Firebase Hosting only at https://8playo.com/. No backend release, store changes, mobile build or OTA. Native review is on hold by request. Browser interaction checks used a local export and intercepted test identity. Physical phones and Safari remain unverified.

### December 16, 2026 — TestFlight 19 and Play internal 11 delivered

- Supersedes the queue snapshot below. Both signed builds embed `ee0e052` with all 16 illustrated, outlined tiles, the compact menu and both studio interfaces. [Web](https://8playo.com/), SDK 58 Expo Go and compatible iOS updates remain on `a0afe63` as recorded below. No additional hosting or backend deployment.
- EAS submission `a50da7cb-2771-4dbb-8317-56d82cec0aed` for iOS build `fb37e442-8dce-4dad-a5fd-dbdf1f8f99ca` reached [TestFlight 1.4.0 (19)](https://appstoreconnect.apple.com/apps/6825284815/testflight/ios/68a98dd0-d0a1-4583-9bb4-df4a30e83dc3). Apple finished processing. Confirmed 8Playo Internal QA assigned. Updated and saved the build selection and review notes on version 1.4.0 to 19. Status Prepare for Submission, manual release. No App Review submission. Physical iPhone QA, the requested video, store media and final disclosure checks remain open.
- Android EAS build `5a6c2fc3-fad6-40c6-93a2-68c9c51f4b65` finished. AAB 93,100,817 bytes, SHA-256 `a53fcf65999ba1a08cc7df801db548e590cb5ff18c2db0f065da3c3a2f5a8838`. ZIP CRC, bundletool validate, package/version, signature comparison to 9 and 16 cover checks passed. Replaced draft artifact 9 with 11 only. [Play internal testing](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/tracks/internal-testing) confirmed “Available to internal testers” for 1.4.0 (11). No Alpha or production rollout. No standalone Android OTA to the shared 1.4.0 runtime. Include the later history and Memory Path count fixes in the next Android binary and verify a Play-installed copy.

### December 16, 2026 — session exit delivery receipts

- 15:33 UTC store snapshot: TestFlight upload of 19 and Android 11 build both `IN_QUEUE` in EAS. No duplicate requests. Apple 18 was the latest confirmed processed build, with 8Playo Internal QA and the manual-release draft configured. Google published production availability for 178 targets. The production track is inactive. Play internal testing has one authorized tester selected, with 9 still a draft pending the 11 artifact. No public store submission. Physical iPhone video and Play-installed QA remain pending.

- [CI 49822637828](https://github.com/imehdiamiri/8playo/actions/runs/49822637828) passed all four jobs on `a0afe6368b4da5fb5f92524f9633bc65ae454826`. Firebase Hosting only. Verified https://8playo.com/ci-release.json, homepage reference, entry SHA-256 `d274b7794f36175c48afc37e1d731c28242b1011ef6b32f44f0599f7a87a6f9f`, all 16 cover hashes and references, the three game routes, /privacy and /terms. The new Puppeteer regression case passed offline. On the live site Memory Path showed five moves for the default small board. Confirmed Home → game → Leave for Memory Path, Sound Match and Reverse Singing in a single tab, including cancel checks. After all three: 16 mounted and visible cards, zero hidden, one active tab.
- `eas update --skip-bundler` with matching environment and production iOS runtime `1.4.0-free.1`: group `c0d79ecf-1c5c-4fdc-9bc0-62f7eadb3e21`, update `01a27f51-4e70-7dce-8c45-36b2225ce6c9`. APP_VARIANT=expo-go with preview environment, SDK 58 branch `expo-go-sdk58`: group `dfbeb93c-cecb-4b60-b702-91fcd4e2e517`, Android `01a27f51-8cab-7f89-a38a-171bb8f13bf2` and iOS `01a27f51-8cab-7e4e-bb5e-804b9b4d0b44`. Verified live manifests, bytecode and 16/16 cover hashes for each. No standalone Android OTA. The two exit and setup changes are absent from the embedded `ee0e052` binaries. Use a network launch and restart for the iOS update.
- Signed iOS 19 IPA SHA-256 `296455177b90e6bc6888e8f469c0206966e3bca11a84a9a70f546b6c73ef6497`. Verified embedded covers, menu and studio markers, runtime, signatures and 22 nontracking privacy manifests. No ads or purchase SDK markers found. EAS TestFlight submission `a50da7cb-2771-4dbb-8317-56d82cec0aed` for build `fb37e442-8dce-4dad-a5fd-dbdf1f8f99ca`. Android 10 was canceled while queued after Android 11 was accepted by EAS.

### December 16, 2026 — library delivery verified and session history repair

- [Main CI](https://github.com/imehdiamiri/8playo/actions/runs/49818991693) passed all four jobs for `ee0e05278ebff250fa42491cfbe23c828a07c72d`. Firebase Hosting only. Verified https://8playo.com/ci-release.json against the homepage script, SHA-256 `852ecc724459b6d3865107126e60e6e4c0463804549eee9cd3296584393df589`, 16/16 linked WebPs byte-for-byte, studio markers, menu and border. Web smoke checks at widths 320, 390 and 1440 passed. Two existing live web tabs were showing different earlier releases. Both loaded all 16 outlined cards after reload. Opened Sound Match solo, Reverse Singing recording controls and Memory Path board on the live site.
- Production iOS only, runtime `1.4.0-free.1`, EAS Update group `ec25d9a1-dd91-4f1b-80f5-e77735ce71c8`, update `01a27f41-681f-74ad-adc0-c947eabae319`. Expo Go SDK 58 group `24bf923f-4b93-48a0-b347-eb5dd96c4fa8`, Android `01a27f41-c0bf-79d4-bd9d-37947971adbb`, iOS `01a27f41-c0bf-7a73-8ec0-23401de13e20`. Used the production and preview environments respectively. Confirmed live manifest IDs, Hermes and 16/16 cover hashes for each. No OTA for standalone Android with overlapping native configurations.
- EAS production builds requested from `ee0e052` to embed the updated UI at first launch: Android 11 `5a6c2fc3-fad6-40c6-93a2-68c9c51f4b65`, iOS 19 `fb37e442-8dce-4dad-a5fd-dbdf1f8f99ca`. Android 10 is superseded. Neither store has released a production binary. Physical QA and the Apple demonstration remain outstanding.
- Recovery tag `checkpoint/2026-12-16-before-exit-history` at `ee0e052`. Reproduced 64 mounted cards after three confirmed exits. Reused the original tabs on exit and on setup Back, removed the stale setup route when starting, and aligned Memory Path setup counts with the playable steps after Start. No scoring or saved-path change. TypeScript and 51 targeted Jest tests passed, Expo web export passed. Offline Chromium with a fixture kept 16 cards and one tab bar after four cancel/exit cycles including setup Back. The default five moves matched in setup and play. These follow-up changes postdate the embedded binaries above.

### December 16, 2026 — complete library and navigation

- Recovery tag `checkpoint/2026-12-16-before-library-completion` at `65724dba`. Filled the three remaining gradient tiles from sheet D (Reverse Singing, Sound Match, Memory Path), made cover assets required, and raised border contrast for all 16 cards. No game-detail or logo change. Replaced the static tab bar with the compact design, original per-tab colors, a raised active glyph and reduced-motion support.
- Expo typecheck and targeted Jest tests (71 tests in 8 suites) passed. The mobile runtime, dependencies, account requirements and game rules are unchanged. Added local report exclusions to the build archive. See subsequent receipts for public release status. No real-device verification in this batch.

### December 16, 2026 — phase one deployment

- Recovery tag `checkpoint/2026-12-16-before-phase-one` at `745d951c`. Merged [PR 5](https://github.com/imehdiamiri/8playo/pull/5) at `65724dba1a0781b576121237ad74f6fd849f8228`. [Main CI](https://github.com/imehdiamiri/8playo/actions/runs/49815097697) passed scope, app, backend and Firebase Hosting. Verified https://8playo.com/ci-release.json, live entry SHA-256 `d2163883fea127afe62472ce98f8d20ff7c1cf7aac3044b2ef702cbbdeb72b11`, both studio markers, 13/13 cover files and links, game routes and policies.
- EAS Update with production environment and iOS only for runtime `1.4.0-free.1` build 18, group `2be2a37b-717d-4883-833c-bbfc71415807`, update `01a27f33-cfa5-7cf1-9092-a17ae65dcb6e`. SDK 58 preview with APP_VARIANT=expo-go, branch expo-go-sdk58 group `bf0901da-f958-4f62-919f-a341c694803b`, Android `01a27f36-1f6f-7ef9-8345-77141b26949e`, iOS `01a27f36-1f6f-7137-8c8e-95c8309590c6`. Verified EAS delivery IDs and bundled assets. Android build 10 requested as `e8a75e9d-a9ed-4e90-a827-e44fa0ff813e`. No standalone Android OTA or public store release.
- App Store Connect build 18 processed and assigned to 8Playo Internal QA. Selected in 1.4.0 manual-release draft with updated free iOS notes. Physical iPhone video and review checks pending. Play production access granted. Staged worldwide targeting in Publishing overview, with no submission.

### December 16, 2026 — Sound Match G and Reverse Singing H

- Branch `codex/home-cover-selection`, draft PR #5. Recovery tag `checkpoint/2026-12-16-before-audio-ui` at `1c34e850`.
- Replaced the Sound Match studio with a central listening control, horizontal ear-only tuning, fine adjustment and a separate submit action. Results support both replays without displaying a frequency. Kept the mute opt-in and existing scoring.
- Split Reverse Singing into Record, Mimic and Compare. Added paired large reverse/record controls and preserved half-speed, restart, re-record and sharing. The bars are a decorative recording indicator, not a measured waveform.
- Verified with `npm run typecheck`, targeted Jest (5 suites, 18 tests), static Expo web export and isolated Chromium using a test account fixture and synthetic microphone. Web export warns about the missing iOS ads ID. The iOS build config excludes that plugin.
- No native dependency, runtime or backend changes. No public deployment URL, OTA or build ID for this draft. Physical iOS and Android checks remain pending.

### December 16, 2026 — selected home game illustrations

- Branch `codex/home-cover-selection`, recovery tag `checkpoint/2026-12-16-before-home-covers` at `745d951c`. Applied the revised 13 selections including Reaction Time E. The existing Reverse Singing, Sound Match and Memory Path tiles and all game-detail art remain unchanged. The separate audio UI study is outside this release.
- Added 13 bundled WebP assets (249,592 bytes total) with source and selection records in `docs/home-cover-selections-2026-12-16.json`. The existing navigation button and game modes are preserved.
- Passed Expo typecheck and 44 targeted Jest tests (homeGridHydration, modesAndIcons, gameLogic). Expo static web export passed. Isolated Chromium fixture checks at widths 320, 390, 768 and 1440 verified square cards, title fit, all 13 decoded asset hashes and three original tiles. Opened and returned from all 16 details at 390.
- Pending review. No public URL, OTA, new binary, store submission or backend deployment in this batch. Shared component only, no native configuration or dependency changes. Device verification remains outstanding.

### December 16, 2026 — card gestures and overflow controls

- Recovery tag `checkpoint/2026-12-16-before-card-topics` at `5cc7fb67`. Branch `codex/card-topic-scroll`. Design comparisons are separate previews, not release changes.
- Restored right swipes from the opener and completion screen. The actual previous face is promoted without reshuffling or changing language. A normal forward run still ends. Added overflow-only arrows, mouse and keyboard navigation to topic and player strips and the brush palette. Memory size and Ten Tangle number choices wrap.
- npm run typecheck, npm test -- --runInBand --silent (407 tests before the additional strip layout regression), Expo static web export and source guard passed. Isolated browser smoke with a fixture identity passed both swipe directions with touch and mouse at 320, 390 and 1366 pixels, including selecting the last Talk topic and returning to All at narrow widths. Each of six decks passed a next/previous identity check with English and Persian at 320 and 390. All 16 game detail routes opened. Bottle and Teams reached and removed player eight on both narrow viewports. A separate visual proposal addresses the center bottle overlapping names on the wheel. No device test implied.
- [PR #4](https://github.com/imehdiamiri/8playo/pull/4) merged `b96f8c36` as `0c6061329708605047af2fb14e0591e834e8de2e`. The first PR emulator run hit a 20 second concurrency-test timeout. The failed job passed on retry without changing any test. [Main CI](https://github.com/imehdiamiri/8playo/actions/runs/49785899080) passed 408 app and 85 backend tests and Hosting deployment. Verified https://8playo.com/ci-release.json and downloaded entry SHA-256 `3114a095a7a9def72b905343a9c25321726978789ad88bf14619ae987bf96508`, the new topic control, home, auth, all six /cards routes and public help/policy pages. No backend deployment in this batch.
- EAS Update on `expo-go-sdk58` with APP_VARIANT=expo-go and preview environment, runtime `exposdk:58.0.0`, [group 0d1c37e2](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/0d1c37e2-3586-4e24-9658-6a9858eae88e), Android `01a27e9e-ec0e-71a1-83e2-9d6f4f44899f`, iOS `01a27e9e-ec0e-7edf-851c-0be24ede8542`. No standalone Android update or Play submission.
- Confirmed build 18 Expo.plist project, updates enabled, runtime `1.4.0-free.1` and channel `production` before publishing iOS-only EAS Update `01a27ea0-1cf0-7c32-bf54-d259e129aa5e` in [group 767b327c](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/767b327c-9b37-487b-8462-ac81a49bae68). No dependency/config change since build 18. No updates to older iOS runtimes. Verify on the actual phone before App Review. Rollback requires separate Hosting and EAS republish steps.

### December 16, 2026 — free release receipts

- [PR #3](https://github.com/imehdiamiri/8playo/pull/3) merged as `5cc7fb67fc3961782a0d66c156f27308fb9410e8`. [Hosting CI](https://github.com/imehdiamiri/8playo/actions/runs/49781654715) succeeded. Verified https://8playo.com and its entry SHA-256 `ad56b3a43f9a5ccb45ac3ff78a54d62999eb2ffdc9a383ed859d0fa8f195d082`, auth and public support, deletion and policy routes. Firebase database rules and only searchUsers and blockUser functions deployed.
- iOS 1.4.0 (18) production EAS build `bb13ed8d-0733-4953-9d78-06a2144f7a4c` finished from `31a1fd14`. IPA SHA-256 `9114aca3e2756f28c46ed169cfee6124ec1d8447b7571907f61ae8402beff796`. Verified runtime 1.4.0-free.1, minimum iOS 16.4, no ads or purchase SDK classes, 22 privacy manifests without tracking. [TestFlight upload](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/379efd0f-e284-4bb0-a9c9-b23c189b8245) confirmed delivered by EAS. Apple processing and tester visibility not independently confirmed. App Review held for real iPhone testing and video. This binary predates the card changes.

### December 16, 2026 — free iPhone candidate and cross-platform usability

- Recovery tag `checkpoint/2026-12-16-before-free-ios` at `18b4100`. Branch `codex/free-ios-readiness`. No production changes at checkpoint.
- Account required on Android and web, optional local play via a secondary action on iOS, scoped storage, profile cleanup and support, friend search and block enforcement, guest restrictions, game flow and feedback, accessible controls, card motion and six tools. Revised 62 prompts and their five translations. Updated public help and policies.
- App checks in expo passed with npm run typecheck, npm test -- --runInBand --silent (399 tests including the platform gate) and Expo web export. Database emulator functions/index.test.js passed 82 tests. Production config introspection and iOS autolinking exclude ads and purchases on iOS. Android retains consent-controlled ads. Web shows ads only after the existing consent checks. The app remains free on all platforms.
- Native iOS requires a new binary and runtime 1.4.0-free.1. Expo Go keeps SDK 58. No cross-runtime OTA. Device QA, video, supported test accounts, App Privacy and App Review submission remain pending. See STORE_RELEASE.md. Publishing receipts follow separately when confirmed.

### December 14, 2026 — Google Play trader declarations

- Local recovery tag `checkpoint/2026-12-14-trader-receipts` at `f19d898`. Play Console Account details showed Trader already recorded, superseding the earlier phone verification note. No account contact changes made.
- Verified https://8playo.com/terms is a public, app-specific Terms of Service page with the free release text. Confirmed Trader for 8Playo, saved this URL and submitted only the one trader declaration. [Publishing overview](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing) showed Changes in review with automated checks running. Both apps on the account now have their separate declarations in review. This is not approval or a production rollout.
- [Production access](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/app-dashboard) still under review. Console and release record only. No Hosting, backend, binary, OTA, or test track changes. A Git revert cannot revert store declarations.

### December 14, 2026 — free web release

- Recovery tag `checkpoint/2026-12-14-before-free-web` at `da1bf85`. Merged [PR #2](https://github.com/imehdiamiri/8playo/pull/2) with expected head `acef160` into main as `5999b149b850a5b004bcbe0b5eb9207ff361a606`. The deployed tree matches the reviewed PR. Local main fast-forwarded after fetch. Use a reviewed revert and redeploy to roll back Hosting.
- [GitHub Actions run 70](https://github.com/imehdiamiri/8playo/actions/runs/49170722727) passed scope, app, backend and deploy-web. Firebase Hosting only, project partyplay-8. Independent Node fetch verified [live revision](https://8playo.com/ci-release.json?revision=5999b149b850a5b004bcbe0b5eb9207ff361a606), HTML entry and downloaded bundle SHA-256 `d31ec355dd950992e47407433ee2febac76b10f4823c46bd8fa68d7642a8c3d2`. HTTP 200 and expected content on https://8playo.com/, https://8playo.com/terms, https://8playo.com/privacy and https://8playo.com/support/.
- No backend, EAS build, OTA or mobile store release in this batch. Native candidates remain Android 9 and iOS 17, runtime 1.4.0. Play production access and Apple's review video remain separate from this web deployment.
- The publisher selected Trader for the Play account and approved public contact details. Play requires verification of the public contact number before the declaration can be completed. No private contact data stored here.

### December 14, 2026 — free first release candidates, 1.4.0

- Source `da278bfc209b8b220103e8ab5dbc68d1d0b1cca4` (includes `8edd38d` and `4c91fe3`). [Draft PR #2](https://github.com/imehdiamiri/8playo/pull/2), recovery tag `checkpoint/2026-12-14-play-readiness` at `c9a12fc`. Restore store configuration separately from source control. No change to application IDs.
- All 16 games and tools are free. Removed checkout, subscription and restore prompts. Legacy purchase links redirect to home. No RevenueCat initialization in this release. Native module retained for compatibility. All four Google Play purchase options (50, 200, 400, 1000 Stars) verified Inactive, catalog and RevenueCat mappings retained. Apple consumables remain in Prepare for Submission and are not included. No purchase or balance migration.
- Type check and 60 targeted tests passed on the first free change, then 3 free-release tests passed after the Rewards copy update. [GitHub Actions](https://github.com/imehdiamiri/8playo/actions/runs/49165986924) passed scope, app including web export, and backend on the build source. No Hosting deployment from the PR. Web copy pending merge. No backend deploy or EAS Update. SDK 58, native appVersion runtime 1.4.0. Do not send paid code via an update to these binaries.
- iOS build attempts 15 and 16 failed on CocoaPods downloads. Set EAS_BUILD_DISABLE_COCOAPODS_CACHE for direct downloads. [Production build 17](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/918b2aa6-ea75-41ab-9f8a-2d920042e43b) finished. Checked ZIP integrity, Info.plist and bundled JS. IPA SHA-256 `4E4E88E5433AF67F660728ACB698E7BC842CC5EB9EAF47407E3A67A17F7A8EB9`. [EAS Submit](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/a24acc2a-88af-492f-a13e-65a840c59900) delivered it. Automatic group setup returned 401. Assigned in TestFlight and verified 8Playo Internal QA with one tester. Replaced 14 with 17 and updated the review notes in the [manual release draft](https://appstoreconnect.apple.com/apps/6825284815/distribution/ios/version/inflight). Both changes persisted after reload. No review submission. Pending physical iPhone video for 2.1, device checks and verification of privacy details.
- Android 8 superseded by [production build 9](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/ecf59086-a108-4d6e-9fed-e137d99f41fe). AAB SHA-256 `4EFD70154074BC8CA8A9A7D203C16832697C2397042700A29FF7C3FB0DE26A2D`. ZIP and 1,624 manifest digests matched. Inspected both platforms' JS for the free Rewards string and absence of purchase UI/entry points. jarsigner -verify returned "jar verified" with self-signed chain, timestamp, permission and stream-order warnings (manifest last). Play accepted bundle 9, API 24+, target 36. Replaced 7 in the [internal draft](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/tracks/internal-testing?releaseType=defaultReleases). Save confirmed. Preview showed only one warning, no internal testers. No rollout or device test. Alpha 6 unchanged. Dashboard still reviewing production access. Trader status, test deposit verification, Play-installed sign-in and device checks pending.

### December 14, 2026 — Play internal draft and store review checks

- Recovery tag `checkpoint/2026-12-14-play-readiness` at `c9a12fc`. Play Console only and documentation. No code, backend, Hosting, OTA, new build or public rollout. A repository revert cannot change the Play draft.
- [Internal testing](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/tracks/internal-testing?releaseType=defaultReleases) confirmed a saved draft using only 1.4.0 (7) from the existing library. Previous draft 1.4.0 (3) used bundle 3, still in the library. Preview reported one warning (no internal testers), no errors. No tester was enrolled or notified. Closed Alpha 6 unchanged. No pre-launch device report was available.
- [Dashboard](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/app-dashboard) still showed production access under review. Policy status clear and no pending app content forms. Account trader declaration pending. Payout method marked primary with verification pending.
- HTTPS GET checks via Invoke-WebRequest returned 200 with expected page titles for https://8playo.com/terms, /privacy, /delete-account/ and /support/. /app-ads.txt returned 200 with a Google DIRECT entry. No ad serving or store transaction inferred.
- Inspected the wallet UI and server handlers at the tagged revision. Star credits and display exist, but no redemption path was found for the benefits advertised in purchase-detail.tsx. See STORE_RELEASE.md before selling packs. Apple's existing November 29 review thread requests information under 2.1. All four consumables showed Prepare for Submission. No Apple submission or product change.

### December 13: Android Stars catalog and RevenueCat activation

- Local recovery checkpoint `checkpoint/2026-12-13-android-stars` at `c7e1822`. Store configuration only. No application code, hosting, OTA, backend or binary release. A Git revert cannot undo store configuration.
- Verified the existing Play developer identity and public 8Playo merchant profile after owner registration. The payments dashboard still requests a payout method. No payout account was added.
- [Play Console](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/one-time-products) confirmed one active backwards-compatible Buy option (`buy`) for each of `stars_50`, `stars_200`, `stars_400` and `stars_1000` under `com.partybot`. Matched the iOS US prices of $0.99, $2.99, $4.99 and $9.99, with Play local pricing across 174 markets. Single quantity per transaction. This does not grant production access.
- RevenueCat Android credentials showed Valid. All four products showed Published and Consumable. Reloaded the [default offering](https://app.revenuecat.com/projects/da5545b5/product-catalog/offerings/ofrngd82e1eec23) and verified matching Android and existing iOS IDs under all four custom packages. The app uses react-native-purchases 10.14.0. Stars are wallet credits, independent of the Premium entitlement.
- Read-only Node smoke check of the existing syncRevenueCat handler with simulated subscriber responses and an in-memory wallet: 50, 200, 400, 1000 and a fresh 50 credited 1700 total. Replaying each receipt credited zero. No live purchase was made. Remaining verification requires a Play-installed Android build and a license tester using the Google test payment sheet. Check localized pricing, one credit, relaunch, and a second purchase of the same pack.

### December 13: Play production access and iOS 1.4.0 review preparation

- Recovery tag `checkpoint/2026-12-13-store-access` at `0e103d8`. [PR 1](https://github.com/imehdiamiri/8playo/pull/1) merged at `b7ca911`. Source `8eb00cd` restored reporting from Friends, added a separate block retry, filtered blocked requests, provided password visibility controls and opened legal pages in-app on mobile.
- Google confirmed receipt of the production access application on December 13. The closed test remains available. Registered the three Google Play signing SHA-1 fingerprints on the existing Firebase Android app, verified the resulting OAuth registrations and refreshed the ignored local client configuration. A real Play install still needs to confirm sign-in. No new package ID or signing identity.
- The first CI run flagged transitive dependencies. Updated only the affected lockfile resolutions in `3c9290e`. Separate npm audits of expo, functions and website then reported zero high or critical findings and 32, 28 and 9 moderate findings respectively. The lockfile revision followed build initiation. Local Android and iOS Expo exports with source maps contained none of the changed packages in app JavaScript. No claim of identical native build environments.
- Passed Expo TypeScript, 23 focused Jest tests, source guard and git diff checks. [PR checks](https://github.com/imehdiamiri/8playo/actions/runs/49154705590) passed 357 app tests and 82 backend and authorization tests. [Main CI](https://github.com/imehdiamiri/8playo/actions/runs/49155719708) deployed Hosting and verified the artifact and entry at https://8playo.com. No functions deployment or OTA update.
- EAS production profile for 1.4.0, existing app `com.partybot`. [iOS 14](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/0876110e-1a45-42c3-bbde-38dcac64d23c) finished. [TestFlight submission](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/07a6741f-5090-4229-96cf-ca3c5af3b001) processed by Apple. Verified internal group assignment, version draft selection and saved review notes for the app and all four Stars consumables. MRDP shows Active. Real-device recording and purchase review screenshots are outstanding. See [store handoff](STORE_RELEASE.md) for the sequence.
- [Android 7](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/4c43ee62-6d85-42f2-b980-1a7be300aad0) finished. The [Play bundle library](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/bundle-explorer-selector) confirmed upload of 7 (1.4.0), target SDK 36, minimum 24. Bundle 7 is inactive, while 6 remains active on Alpha. Do not equate an upload with approval or public availability.
- Both signed archives passed CRC checks. Confirmed the embedded Google web client ID, platform-specific public RevenueCat SDK key presence, moderation changes and production ad configuration. `jarsigner -verify` verified the Android signature with self-signed chain, timestamp and streaming order warnings. Checked the manifest at the end of the ZIP separately. All 1,624 payload digests matched and there were no duplicate entries. SHA-256 for AAB 7: `3210af98daa34f8f443443b8d617b9b31fa247c33b1ae995550bcbc36384db5a`. IPA 14: `8edc821479449d56afcf5a187f7cb4303fbf9b73ad1690e6d313516c62dc4123`. No physical-device test or purchase was performed in this batch.

### December 2: Codex Cloud development setup

- Recovery tag `checkpoint/2026-12-02-codex-cloud` (`b41d9a0`). Added `bash scripts/setup-cloud.sh` for the three npm lockfiles and documented the development and pull request workflow in `AGENTS.md`.
- Verified the script in a clean checkout without local Firebase files or `.env`. Expo typecheck, four card tests and three CI scope tests passed. The private `8playo` Codex Cloud environment was published for repository 1239119509 on `main` and verified `ready` and runnable. On the Linux setup machine Expo typecheck and all 357 Expo tests passed, the web export and Next.js admin build succeeded, and Chromium verified onboarding, login routing and the Imposter guide. Existing lint results: 102 errors and 273 warnings. Firebase emulator tests did not run before publication because the download was blocked. The published configuration includes package-manager access and `storage.googleapis.com`; a post-publication emulator run and a GitHub push from the cloud machine remain unverified. No product deployment, OTA or native build.

### December 2: independent primary Windows checkout

- Recovery tag `checkpoint/2026-12-02-primary-workspace` at `73e74be`. Cloned the existing GitHub repository into `D:\VC PROJECT\8playo`. The original Windows workspace remains available for archived builds, logs and design drafts.
- Verified the original 960 tracked files, restored local Firebase and Expo configuration, review account files, generated public game pages and the Play Console data safety export. The 25 restored files matched the originals by SHA-256. The local export lives with Android store assets and is excluded from Git and EAS uploads.
- Ran `npm ci` in `expo`, `website` and `functions`, Expo typecheck, nine card tests, the source guard, three deployment-scope tests and a backend entry-point syntax check. Workspace and documentation changes only. No deployment, mobile update or build.

### December 2: GitHub repository rename and Windows workspace path

- Recovery tag `checkpoint/2026-12-02-repository-rename`. GitHub confirmed repository ID 1239119509 at https://github.com/imehdiamiri/8playo. Updated the Git remote, current setup and Actions links, and the website source link. Verified `git ls-remote origin refs/heads/main`.
- Updated the existing Hosting identity provider's exact workflow reference to `imehdiamiri/8playo/.github/workflows/ci.yml@refs/heads/main`. Read back the condition and verified that the repository ID, owner ID and branch restrictions were preserved.
- Windows denied renaming the active checkout. Created the sibling `A play` directory junction to the original checkout and verified its Git remote, branch and working tree. No mobile update or build was requested.

### November 30: current publisher registration

- Recorded the owner's current UK company number in AGENTS.md after checking the Companies House overview and officers register. Documentation only. The Apple agreement's company registration number still needs verification before submitting tax forms.

### November 29: Apple account revocation configuration and iOS Stars catalog

- Checkpoint `checkpoint/2026-11-29-apple-stars` at `54bba7e`. Configuration applies to the installed 1.4.0 (13) TestFlight binary. No binary, OTA, or Hosting release.
- In DIGIGET LTD, associated Sign in with Apple for Services ID `com.8playo.signin` with the primary app `com.partybot`. Registered the Firebase and canonical 8playo.com auth handlers. Enabled only Sign in with Apple on the dedicated key. Patched the existing Apple provider in Firebase project `partyplay-8` and confirmed the enabled provider, service, team and key identifiers with a field-limited GET. The owner can now retest deletion on a disposable Apple-linked account. A successful on-device revocation and deletion still needs verification.
- Created Apple consumables `stars_50`, `stars_200`, `stars_400` and `stars_1000`, with US base prices $0.99, $2.99, $4.99 and $9.99 respectively, automatic comparable prices, US English localizations and worldwide availability including future storefronts. Created the matching iOS consumables in RevenueCat and verified all four iOS product mappings in the existing [default offering](https://app.revenuecat.com/projects/da5545b5/product-catalog/offerings/ofrngd82e1eec23).
- [App Store Connect Business](https://appstoreconnect.apple.com/business) showed the Paid Apps Agreement as New and required an update to the legal entity first. An active agreement is required for sandbox testing. After activation, verify the StoreKit purchase sheet, transaction and exactly-once wallet credit on TestFlight. Apple review and public sale are pending.

### November 29: approved game artwork for installed icons and Instagram

- Source `010be9d`. Recovery tag `checkpoint/2026-11-29-approved-game-icon`. Exported the approved square artwork to an opaque 1024px app icon, padded Android adaptive layer, web icons and 1080px Instagram JPEG. Confirmed alpha in the existing in-app and website wordmarks.
- [CI and Hosting](https://github.com/imehdiamiri/partybot-anti/actions/runs/46285858231) deployed to https://8playo.com. Compared the live `/8playo-icon.png` and `/8playo-install-icon.png` bytes to both source files. Instagram confirmed “Profile photo added” on [@8playo](https://www.instagram.com/8playo/).
- Native launcher artwork requires a new binary. Requested [iOS 1.4.0 (13)](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/071adef2-900e-4e15-a9be-2ee6e77186aa), [TestFlight delivery](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/951a0d51-3d45-486b-ac93-4911fd27f6b7), and [Android play-testing 1.4.0 (6)](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/da1ee716-a091-46ce-97f8-c75c3abecbcc). No OTA. Existing App Review and closed-test releases have their original binary icons.
- Apple accepted the signed IPA upload for TestFlight processing. Validated ZIP integrity and compared the packaged 120px iPhone and 152px iPad icons against resized approved artwork. Apple requires withdrawing the existing App Review submission to replace build 12 while it is waiting for review; that decision is pending owner direction.
- Play Console saved `docs/store-assets/android/1.4.0/play-icon.png` for the English default listing. The Publishing overview showed exactly one change (Change app icon); submitted it and verified Changes in review. This listing review is separate from the Alpha binary update.
- Android build 6 finished. Validated the signed AAB archive and compared its legacy and adaptive launcher assets to the source. Uploaded the bundle to the existing Alpha track, with its existing testers and countries. Play Console accepted release `6 (1.4.0)` and showed **Changes in review** for the Alpha rollout. Public production was not selected.

### November 29: Android closed-test recruitment submitted

- Retained the Android application ID `com.partybot` and submitted the existing [8Playo closed test](https://play.google.com/apps/testing/com.partybot) to Testers Community. The service confirmed that it deducted one prepaid Pro credit and left one available for ist2do.
- The [8Playo order](https://www.testerscommunity.com/app-details/Rl0Grj6ZhsWAgdTXaKxt) showed In Progress, 0/25 testers and day 0/16 at submission. The provider estimated testing would start in six hours. Google Play enrollment and the required 14 consecutive days are tracked separately. No new binary or deployment.

### November 29: worldwide store availability

- Google Play closed Alpha (Android 1.4.0, build 5): submitted all available markets. Publishing overview showed two changes in review: add 176 countries/regions alongside Türkiye and add Rest of World. [Publishing overview](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing).
- Google Play Production is locked. The Dashboard showed zero opted-in testers and requires at least 12 for 14 days before applying for production access. Select all available production markets once access is granted.
- App Store Connect: confirmed All Countries or Regions, including future storefronts. All 175 rows showed Available on App Release. iOS 1.4.0 (12) was Waiting for Review. [App availability](https://appstoreconnect.apple.com/apps/6825284815/distribution/pricing/availability).
- Store configuration only. No new binary, web release or OTA.

### November 29: iOS build 12 submitted and Android closed Alpha resubmitted

- Apple received iOS 1.4.0 (12) and displayed **1 Item Submitted** and **Waiting for Review**. App Store Connect shows four native screenshots each for medium Dynamic Island iPhone, large Dynamic Island iPhone and 13-inch iPad. [App Review submission](https://appstoreconnect.apple.com/apps/6825284815/distribution/reviewsubmissions/details/dd1a7922-8d4b-44a3-b45b-7b773ba28082).
- Play Console listed one enforcement issue for `com.partybot`: the developer account type was incompatible with an app category or declared feature. The listing category is Casual game. Corrected Financial features from financial rewards to “My app doesn't provide any financial features.” Stars are closed-loop game items. Google requested no additional documentation. Resubmitted 13 staged changes for Android 1.4.0 (5), closed Alpha in Türkiye. Quick checks finished and Google confirmed **Your changes are now in review**. [Publishing overview](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing).
- Store-only update; binary source `24bbdd0` for iOS and `17cab3e` for Android. No new binary, web deployment or OTA. Store approval and public availability remain pending. Android tester enrollment still requires the test group.

### November 29: native App Store screenshot sets verified

- For 1.4.0, captured Games, Tools and an active one-player Memory Grid board on Apple's simulators at native resolution. The separately captured introduction is fourth in each set. No web rendering or resizing was used. The 12 PNGs are in `docs/store-assets/ios/1.4.0`. Verified dimensions, opacity, and contact sheets for the three gameplay captures in each family.
- Source `24bbdd0`; [large iPhone capture](https://github.com/imehdiamiri/partybot-anti/actions/runs/46212704404) (iPhone job succeeded), [medium iPhone capture](https://github.com/imehdiamiri/partybot-anti/actions/runs/46213849541) and [13-inch iPad capture](https://github.com/imehdiamiri/partybot-anti/actions/runs/46214225804) succeeded. The two dedicated runs used a normal temporary player's sign-in and successfully deleted their test accounts.
- Store status: Apple App Privacy published; EAS delivered build 12 to TestFlight. Apple sign-in expired before screenshots, build selection and App Review submission could be saved. Google Data safety was completed; the subsequent rejection concerns the developer account category. No new public store URL exists.

### November 29: Google Play closed-track enforcement

- After the console accepted the changes for review, Google Play Support sent a rejection at 04:14 Istanbul time for package `com.partybot`. Google identified a category or declared service that requires an organization developer account. It did not identify a specific checkbox or cite Data safety.
- The app's store purchases and earned Stars are in-game items. `claimDailyReward`, `redeemInvite` and RevenueCat grants credit a player balance; the purchase screen restricts use to this app. No cash withdrawal, peer-to-peer payment, external redemption or investment feature was identified. The previously selected financial rewards category is the leading explanation, not a confirmed finding by Google. Reconcile it and the app category in the live Play Console before resubmitting.

### November 29: Google closed Alpha submitted and iOS launch alert fixed

- EAS subsequently confirmed `FINISHED` for [TestFlight upload of build 12](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/678807e2-3dd0-4d33-a7d8-1789ca44726b). App Review submission and Apple processing require independent confirmation. Native screenshots from the corrected iPhone 17 Pro and 13-inch iPad Pro simulators are in `docs/store-assets/ios/1.4.0`.

- Google Play Publishing overview confirmed **Changes in review** after submitting 13 changes, including build 5 on closed Alpha in Türkiye. The completed Data safety answers cover 13 categories. The two other outstanding declarations (Advertising ID and Financial features) also cleared. The financial declaration identifies non-cash Stars as rewards/points. Production access still requires 12 opted-in testers for 14 days. No tester group has been supplied.
- Screenshot QA on the iPhone 17 Pro and 13-inch iPad Pro showed a native Expo Handoff origin alert on top of the initial screen. Fixed the shared root in `24bbdd0` to mount its document title on web only. Exact-source CI run 46208433261 passed. The corrected simulator binary is `6bfefaeb-e905-4384-9f5e-232a19569c9d`; production iOS 1.4.0 (12) is `088d01e2-4a8f-4921-bb5d-4dbda0230ebb`. EAS scheduled TestFlight submission `678807e2-3dd0-4d33-a7d8-1789ca44726b`. Scheduling is distinct from receipt, Apple processing and App Review.

### November 29: store privacy and native screenshot preparation

- App Store Connect confirmed publication of the 1.4.0 privacy label. The 17 data types were reconciled against the signed IPA, UID-scoped crash collection and the actual RevenueCat and sign-in integrations. This publishes the label only.
- Play Console saved the Data safety draft with username/password and OAuth, the deletion URL and the 13 selected data types. Prepared and round-trip verified the official 763-row CSV for Android build 5. Check the current portal-only questions after any CSV import. See STORE_RELEASE.md.
- EAS simulator build `0f43569f-6df4-4082-bfcd-1698707ec205` completed, using the same Expo app sources as the store build. The manual macOS screenshot workflow validates that source before installing the simulator binary. Source checkpoint: `checkpoint/2026-11-29-ios-screenshots`; workflow revisions: `8fcea87`, `3da03a8`, `1be95e4`, `6cc4ecd`. No new public web, native or Expo Go version was released by these changes.

### November 29: store and preview receipts for source 17cab3e

- GitHub Actions 46202140225 passed the final source verification. The earlier Expo Go job stopped when its source was superseded; [the successful replacement](https://github.com/imehdiamiri/partybot-anti/actions/runs/46202554093) published both platforms on `expo-go-sdk58`, group `f4c1cff8-589c-4541-852d-344e81244415`, runtime `exposdk:58.0.0`.
- [iOS production build 11](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/387d35d7-9c0c-4141-b4ca-b367cbfc3df2) finished. [TestFlight delivery](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/1454b9aa-7a44-40d0-84a0-b8c8777a88ce) was confirmed in App Store Connect. Selected and saved build 11 for 1.4.0. Apple now requests App Privacy and two native screenshot families. Download price, content rights, age and review contact are saved.
- Android production 1.4.0 (5): [EAS build](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/9c215536-4308-4b26-ae76-2babd10ddfdc) finished. Downloaded the 93,203,125-byte AAB; bundletool validated it and reported versionCode 5. Uploaded it to Play's app bundle library independently of a release track. See STORE_RELEASE.md for Play rating, audience, privacy and closed testing status. Neither store has a public listing for linking to AdMob.
- The Windows source ZIP for tag `release/2026-11-29-project-handoff` passed CRC and exact entry-set comparison against all 940 tracked files. The separate release-receipt commit contains documentation updates. Web production remains https://8playo.com.

### November 29: workspace handoff and source archive

- Source `36250fd`, CI 46201484877: app, backend, scope and Hosting passed. Checked https://8playo.com/terms for the new minimum age and matched https://8playo.com/8playo-logo.png byte-for-byte to the transparent source PNG.
- Google Play saved the IARC questionnaire after the publisher accepted its Terms of Use. The ratings summary included PEGI 12 and ESRB Teen. These regional content ratings are distinct from the service minimum age of 16.
- Added the repository folder guide, excluded the local APS certificate from Git/EAS, and removed ignored emulator logs and an obsolete SDK 57 export. A Windows directory junction named `8Playo` opens the same active Git checkout; Windows prevented renaming the open physical directory. Source archive tag: `release/2026-11-29-project-handoff`. Private credentials and local history backups remain separate.

### November 29: transparent wordmark, 16+ eligibility and reviewer access

- Checkpoint `checkpoint/2026-11-29-transparent-wordmark`, source tag `release/2026-11-29-transparent-wordmark`. Restored the original transparent header, auth, onboarding, splash and web wordmark from `ac7f6d8`. Kept the approved purple launcher and favicon artwork. Verified the four restored PNGs are RGBA with transparent corners.
- Updated both copies of each public policy to the owner's minimum age of 16 and described the actual Truth or Dare Bold prompts. Removed outdated descriptions of an app-wide mature-content switch. Checked equality of each static document pair.
- Apple displayed an overridden age rating of 16+ (calculated 13+). Verified the private review contact and sign-in information persisted on reload. Google Play saved the review login and five Android screenshots. Production AAB 1.4.0 (4) launched into the game catalog on the dedicated emulator. Apple 1.4.0 (10) and Google (4) predate this wordmark change. No public store release was confirmed.
- Previous web deployment `acdf781` passed all four CI jobs (run 46199707383); verified the privacy and terms URLs returned HTTP 200. New deployment receipts are recorded after confirmation.

### November 29: reviewer access, Android screenshots and store disclosures

- Checkpoint `checkpoint/2026-11-29-store-review-start` at `b8ff241`. Release tag `release/2026-11-29-store-review`. Updated the web privacy and terms pages to reflect registered play, user-initiated audio sharing and platform-specific billing. Both URL variants match per document.
- Verified two separate ordinary accounts with Firebase password sign-in. Verified native Google reviewer sign-in, solo Memory Grid, confirmed exit, Tools and a three-dice roll on Android 1.4.0 (3). Preserved five native 1080 × 1920 PNGs. Private credentials remain outside Git. See STORE_RELEASE.md for the live Apple submission errors and outstanding Play tasks. Store dashboards have not confirmed submission or new screenshot uploads.
- No new mobile runtime or OTA. Existing store binaries remain 1.4.0 (iOS 10, Android production 4). Web deployment target: https://8playo.com.

### November 28: production binaries and app-scoped Google Play purchases

- Source `6175568`, tag `release/2026-11-28-store-delivery`. [GitHub Actions](https://github.com/imehdiamiri/partybot-anti/actions/runs/46171019067) passed the app, backend and Hosting checks for https://8playo.com. This follow-up records store configuration, with no new OTA or runtime change.
- EAS production iOS 1.4.0 (10) finished, and [EAS Submit](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/2ff818d8-9389-4117-add5-ec59918f83ba) delivered it. [TestFlight](https://appstoreconnect.apple.com/apps/6825284815/testflight/ios) showed builds 9 and 10 Ready to Submit. Selected build 10 in the 1.4.0 App Store draft and saved. The public release still requires review.
- Created the Google Play provider in RevenueCat and configured its public SDK key in the Expo production environment. Created a dedicated service account without project IAM roles. Play Console confirmed Active access only to `8Playo / com.partybot` for app information (including its implied quality read access), financial data, and order/subscription management. Enabled the Google Play Android Developer API. Uploaded the private JSON only to the [8Playo Android provider](https://app.revenuecat.com/projects/da5545b5/apps/app555bd93dd8). Both product catalog checks passed. The purchase check returned “No application was found for the given package name.” Verified the package matches in both consoles. Retry after the first Play test release is available and verify with a test transaction.
- Android production 1.4.0 (4) succeeded in [EAS Build](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/aad346c6-a0f4-4fc7-b7e7-48dab0c3d437). Code 3 remains saved in the internal Play draft. Play reports zero closed testers and requires app setup before starting the closed test.
- Saved the Google Play government-app and health-feature declarations. Installed the code-3 bundle's locally signed universal APK on a dedicated Android emulator and reached account creation after onboarding. The 2 GB virtual device reported a low-memory termination during launch. The 3.5 GB virtual device completed onboarding. Physical-device and authenticated gameplay checks remain open.

### November 28: signed iOS build and store records

- Native source `5ce03e2`. GitHub Actions https://github.com/imehdiamiri/partybot-anti/actions/runs/46168172830 passed app and backend checks, deployed Hosting and verified https://8playo.com.
- The TestFlight profile produced a signed, physical-device IPA: https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/afad1579-138b-4593-905a-6c98d55fc4ea. Inspected the archived Info.plist: bundle and display names 8Playo, ID com.partybot, version 1.4.0 (9). Explicitly pin both names for future builds. EAS Submit points to ASC app 6825284815. After owner approval, Apple enabled API access and issued a dedicated Developer-role key. EAS confirmed delivery https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/e408fee9-9e44-4313-984a-94eb56bbf4d7 and App Store Connect showed build 9 processing.
- RevenueCat validated the authorized Apple IAP credentials on the iOS provider. Added its public iOS SDK key to the EAS production environment. Purchases still need store products and end-to-end verification.
- Play saved the privacy URL, ads declaration, English listing draft, icon, feature graphic, Casual category and support contact. Internal AAB build https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/2ad3cead-2015-4996-87c2-e9529cb2b484 finished. Play processed and saved the bundle as 3 (1.4.0), target SDK 36, in the internal release draft. The owner has no closed testing group yet. Neither platform has a public release.
- Compared the deployed PNG at https://8playo.com/8playo-icon.png with the approved local export (identical SHA-256). Expo Go CI https://github.com/imehdiamiri/partybot-anti/actions/runs/46169877901 succeeded for both platforms; update group `f84ff1ee-aa01-43a0-8042-8db21ea1af46`, `exposdk:58.0.0`. Follow-up config and receipts tag: `release/2026-11-28-store-delivery`.

### November 28: unified brand and store preparation

- Checkpoint `checkpoint/2026-11-28-brand-store-start`. Source tag `release/2026-11-28-brand-store-start`.
- Applied the approved profile artwork to install and launcher icons, favicons, splash, shared wordmarks and web copies. Added a store-distribution Android testing profile with AAB output and test ads.
- Google Play created the free game record for com.partybot after owner declarations. Dashboard https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/app-dashboard requires 12 opted-in testers for at least 14 days before applying for production. Apple draft https://appstoreconnect.apple.com/apps/6825284815/distribution was updated to 1.4.0. Production EAS project environment did not list either platform's RevenueCat public key.

### November 28: purple Instagram avatar

- Checkpoint: checkpoint/2026-11-28-purple-avatar. Release: release/2026-11-28-purple-avatar.
- Brightened the lavender backdrop beneath the numeral and used two short reflected highlights. Checked the circular crop, uploaded the 1080-square JPEG and verified that Instagram served a new profile image at https://www.instagram.com/8playo/. Social artwork only.

### November 26: original horizontal Instagram wordmark

- Checkpoint: checkpoint/2026-11-26-original-wordmark. Release: release/2026-11-26-original-wordmark.
- Centered the complete official 8Playo asset on a rose-to-burgundy background, checked the circular crop, and confirmed the changed image on https://www.instagram.com/8playo/. Social artwork only.

### November 26: Instagram avatar and brand hashtag

- Checkpoint: checkpoint/2026-11-26-instagram-avatar. Release: release/2026-11-26-instagram-avatar.
- Composited the official purple 8 and white Playo on mint, checked the circular crop, and uploaded the 1080-square JPEG. Reloaded https://www.instagram.com/8playo/ and verified the new profile image and #8Playo in the bio. Social-only update.

### November 26: Google and Bing search discovery

- Checkpoint `checkpoint/2026-11-26-search-discovery`; deployed source
  `2c3d54b541a989b223e9892fe124ab3d1426a549`; tag `release/2026-11-26-search-discovery`.
- CI run https://github.com/imehdiamiri/partybot-anti/actions/runs/45855929852
  passed app, backend and Hosting deployment. Verified the live commit receipt,
  both home verification tags, robots.txt, XML MIME type, all 21 live sitemap
  URLs and the canonical link and instructions on each of the 16 game guides.
- Published https://8playo.com/games and https://8playo.com/sitemap.xml.
  Google Search Console confirmed URL-prefix ownership with the selected personal
  account. Bing Webmaster Tools confirmed site ownership in the existing account.
  Both dashboards processed the sitemap successfully and discovered 21 URLs.
- Google inspection reported the homepage is indexed. Google accepted crawl
  requests for the updated home and new games directory. Bing accepted an indexing
  request for the directory. Search rankings, per-game indexing, generated snippets,
  sitelinks and AI recommendations remain engine decisions. No mobile release.

### November 25: Instagram carousels with in-app covers

- Checkpoint `checkpoint/before-instagram-carousel-redesign-20261125` at b6ae88c.
  Release tag `release/2026-11-25-branded-carousels`.
- Party tools uses the six bundled tool icons. Pick a card! uses three genuine
  card faces from the app. Each cover leads into six separately captured app
  screens with a short English instruction. The 14 finished images and both
  captions are in social/instagram/2026-11-25/carousels.
- Captured the local Expo web export with Puppeteer and a local fixture.
  Checked all 14 JPEG dimensions with Sharp (1080 x 1080) and visually
  reviewed both covers and all twelve feature slides.
- Instagram confirmed both shares and displayed seven items per carousel.
  Tools: https://www.instagram.com/8playo/p/DgKTg0ODjI0/
  Cards: https://www.instagram.com/8playo/p/DgKTj0Yjkmx/
- Archived the two November 24 guides DgJcE8yCBn7 and DgJb52IiC5S.
  The previous four-deck guide DgJcJc4iAcY was already absent from the public
  grid and its permalink returned to the profile. Its deletion history is unverified.
- First-pass illustrated covers DgKTKL8Drum and DgKTOHGjuDH were superseded.
  An additional archive confirmation is pending for these two posts.
- Social assets only. No web deployment, mobile update or runtime change.

### November 25: remaining Instagram games, tools and card decks

- Checkpoint `checkpoint/2026-11-25-before-instagram-wave-two` preserves
  088aa0f. Campaign release tag: `release/2026-11-25-instagram-wave-two`.
  Increased the official avatar wordmark width from 810 to 947 on the same
  1080 canvas and checked the circular result on the published profile.
- Completed all 16 individual game posters. Instagram confirmed seven new
  game posts: Eye Sight DgJbkkViPun, Drum Challenge DgJbm0jiOnb, Tap in Order
  DgJbpHOiJ5p, Color Trap DgJbsuWCNuC, Truth or Dare DgJbvCcCBqB,
  Pass & Guess DgJbxb1CGo3 and Ten Tangle DgJb1jgiMng.
- Captured the actual Tools and Act interfaces from the web export using a
  local fixture. Published a three-slide guide to all six party tools at
  https://www.instagram.com/8playo/p/DgJb52IiC5S/ and two two-slide card
  guides at https://www.instagram.com/8playo/p/DgJcE8yCBn7/ (Act and Talk)
  and https://www.instagram.com/8playo/p/DgJcJc4iAcY/ (four other categories).
  Confirmed publication receipts and carousel markers on the profile.
  English artwork and captions are in social/instagram/2026-11-25.
  No app code change, Hosting or mobile deployment.

### November 25: 8Playo Instagram game collection

- Checkpoint `checkpoint/2026-11-25-before-instagram`; campaign release
  `release/2026-11-25-instagram`. Final export files and English copy are
  under `social/instagram/2026-11-25/`. The avatar uses the canonical
  8Playo wordmark. Nine 1080-square covers use the corresponding bundled
  game illustrations and gameplay instructions from GameHints.
- Instagram confirmed each post with “Your post has been shared.” Reloaded
  https://www.instagram.com/8playo/ and verified the nine new post links,
  English bio and existing website link. Inspected the uploaded circular avatar.
  The original post remains. Post shortcodes in the same order as captions.md:
  DgJY0rGCNyt, DgJY9IfCG4t, DgJZA64iIKr, DgJZDrpiPq_, DgJZHaLiPH5,
  DgJZJiliLFI, DgJZMlYCLHb, DgJZOskiDNT, DgJZRSAiMri.
- Social content only. No app runtime, web deployment or mobile release.

### November 19: three-column Tools on phones, tablets and desktop

- Checkpoint `checkpoint/2026-11-19-before-tools-grid` preserves 3ec6f87.
  Release tag `release/2026-11-19-unified-tools` points to 007a2e1.
  b187b8b adjusts only the browser regression for the web store's own layout.
- Six square buttons now use two explicit rows with equal columns on React
  Native and web. Narrow screens and larger type previously fell into a
  two-column branch. Long names can use two lines; the artwork yields space.
  The tool library has a bounded desktop width. The Friends controls now
  accommodate narrow widths and the global notification banner reacts to
  viewport and safe-area changes.
- Local type checking, tracked source guard, static web export and Chrome
  layout suite passed. Mounted Tools was resized across 320, 360, 375, 390,
  430, 768, 844 and 1440 CSS pixels. The six-viewport navigation suite checked
  57 setup/viewport combinations, plus game detail and session screens,
  six individual tools, card decks, Friends, profile, invite and store
  pages. Login was simulated locally. Store transactions were outside scope.
- CI passed 357 app tests across 52 suites, eight dependency regressions and
  the backend checks. Hosting deployed b187b8b at https://8playo.com through
  https://github.com/imehdiamiri/partybot-anti/actions/runs/44498142631.
  Confirmed /tools serves the released entry and independently verified SHA-256
  c8c800ca14980404e67fbe30e969049958c704d6af3edc0d76fb8dc536da8ae0.
- Expo Go published both SDK 58 previews in group
  4c548a14-81a5-46b1-b12d-1d8b4ba96165, iOS 01a1f333-d3a9-7267-873e-b28f8b5caa04,
  Android 01a1f333-d3a9-7df3-9730-4136ea83b0e5. Both manifests and launch
  bundles returned HTTP 200 on expo-go-sdk58, runtime exposdk:58.0.0.
  https://github.com/imehdiamiri/partybot-anti/actions/runs/44498758970.
  Independent iOS 1.4.0 signing remains pending. No store submission.
- Android preview APK 3081cfb0-1d1e-4806-9580-0085b6b897c1 finished from
  007a2e1. Downloaded the artifact, installed it on a temporary read-only
  Pixel 7 AVD, and confirmed a cold launch to onboarding at 360 dp with
  system font scale 1.3. The cached app used a different signature, so this
  was a fresh install in the disposable instance. Authenticated native Tools
  and physical iPhone/Safari were not exercised. APK:
  https://expo.dev/artifacts/eas/F2b2hQeYHOIhPSNg-C8n3lQ-QRR84BOV4zg1PHTEvKs.apk
- On the Android emulator, Chrome 157 ran the web export with the offline
  fixture identity at its actual 360 CSS pixel viewport. All six square
  targets, row/column alignment, spacing and label bounds passed. Firefox
  also rendered the captured Tools DOM and CSS in the required geometry at
  360x800. Full Firefox navigation automation did not complete.

### November 19: security review of native, web, admin and backend

- Checkpoint `checkpoint/2026-11-19-before-security-review` preserves f617fd6.
  Initial security source 05596e4. Web and Functions release source 7bd1a27.
  Final RTDB rules and regression source are tagged `release/2026-11-19-security-audit`.
  Findings, remaining risks and limits are in SECURITY_AUDIT.md.
- Firebase confirmed the deployment of both databases' rules and all 12 existing
  Node 22 functions in us-central1. No functions were created or removed.
  Compared the live baseline with the checkpoint before replacing rules.
  Re-read final RTDB rules and Firestore ruleset 8ab58ef5-b249-4d89-97a9-615d3a6db98d
  and matched both against source. The final rule-only follow-up fixes host
  badge and presence validation. An initial boolean expression failed emulator
  compilation, was corrected and passed the suite before deployment.
- Local combined RTDB/Firestore emulator suite passed 82 tests. Next.js 15.5.29
  admin production build passed. Tracked source guard passed for 888 files.
  Full npm audit including development packages found zero high/critical
  entries in expo, functions and website. CI now checks all three package trees.
  Existing moderate advisories are itemized by component in SECURITY_AUDIT.md.
- Web release CI succeeded at https://github.com/imehdiamiri/partybot-anti/actions/runs/44432081046
  including type checking, 358 application tests, eight dependency regressions,
  backend checks and Hosting deployment. The public release at https://8playo.com
  reported 7bd1a272960a101a7bb6ec1282e1504a93bc0443. Downloaded entry
  entry-a36b1188c04238240a9d4ab4420f7c13.js matched SHA-256
  654d7d7331ecd145b78ba0a62c335701f8dab1261de9ee65cf434d3eab6ed321.
  Checked security headers on home, tools, auth and game routes. Firebase's two
  reserved auth helpers responded normally. Chrome smoke checks covered mobile
  and desktop viewport onboarding, editable login fields and navigation to the
  Google account page with no app exception observed. No account was created.
- SDK 58 mobile client runtime code was unchanged. Rechecked both existing
  Expo Go manifests and launch assets (HTTP 200), group c31d99c4-a607-4b98-a878-5c8a516512dd,
  iOS 01a1ca92-9ae4-79f0-aef2-d504997ba33f and Android
  01a1ca92-9ae4-7fa0-ae7b-5dec91caa74c. Verified Android APK availability for build
  53e1a9ea-cd35-47b7-87ab-abafd9d231bb. No new binary or OTA. No physical-device
  testing, purchase or account deletion was performed on production.
- Final rules commit 66605b4 passed https://github.com/imehdiamiri/partybot-anti/actions/runs/44432772069.
  The concurrent RevenueCat credit regression exceeded 20 seconds on the first
  CI attempt. Rerunning only the failed job on identical source passed. Both
  wallet balance and receipt assertions were retained. Hosting was skipped
  for this rules-only follow-up. Public privacy, terms, PWA manifest and ads
  declarations returned HTTP 200. Android App Links currently returns an empty
  association list. The Play signing fingerprint is still needed for verification.

### November 11: direct solo start and remove in-game teaching screens

- Clean main matched origin c8299fc. checkpoint/2026-11-11-before-solo-start
  preserves the previous release. The hero now offers Play Solo in each of the
  eight games with one-player support. It starts with one configured round and the saved
  profile name and game options without rewriting the saved group roster.
  Game Setup remains available for custom settings and group play.
- Removed the shared introductory screen and Pass & Guess's separate guide
  for every player count. Hero help now includes real Color Match and Sound
  Match steps and corrects Tap in Order's modes. Solo sessions hide the turn
  owner and skip-turn confirmation entry. Shared handoffs auto-advance for
  local solo play. Color Trap keeps its forbidden-color preview and goes
  directly to results. Drum Challenge keeps a browser audio start and a
  manual audio retry without a player handoff.
- Local `npm run typecheck` passed. Seven focused suites passed (51 tests),
  including the solo header, exit protection, shared handoffs, replay, Eye
  Sight and native drum exit. Updated browser regression scripts for the
  shorter flow. Initial source 18165d1 deployed to web, then live QA found
  Color Trap still had its own skip-player button. Final source
  edf16d21d8d03d66276e4ebbdaab183ac8f080ea hides it for solo players and updates
  the Draw & Rush and Pass & Guess hero instructions. Canceled superseded
  mobile run 43018112685 and Android build f7a34e35-222b-4263-93f7-d8a002e5d2ec.
- Final exact-source CI: https://github.com/imehdiamiri/partybot-anti/actions/runs/43018619323.
  TypeScript, 358 app tests, backend tests and production audit gates passed.
  The first Hosting verification saw a release receipt mismatch immediately
  after upload. The live served bundle matched locally, and retrying the
  failed CI job verified the deployment. The mobile job retried after its
  initial exact-source CI check correctly blocked publication.
- Live https://8playo.com/ci-release.json and the served bundle match source
  edf16d2, entry-7d95b31e5eea79c1246afad76ef8753b.js, SHA-256
  2bb4a47a6dd9c1d77cd2b14ec44f3fa0a496fc5440d657f4df786b8682634240.
- Chrome at 390x844 verified direct session entry for all eight solo games,
  Color Match scoring and replay, Color Trap preview/game/results, Drum
  Challenge audio start and the Pass & Guess private-answer handoff.
  Rechecked the final deploy for removal of Color Trap's solo skip button.
  No application bundle errors were captured during the interactions.
  Hero proof: .security/solo-start-hero.jpg (local, ignored). Mobile testing
  here is limited to artifact delivery and responsive browser verification.
- Latest finished iOS builds are SDK 57 or earlier. No compatible signed
  standalone iOS 1.4.0 build exists, so the native OTA guard remains in place.
- Expo Go SDK 58 update succeeded at
  https://github.com/imehdiamiri/partybot-anti/actions/runs/43019263395.
  Group c31d99c4-a607-4b98-a878-5c8a516512dd, Android update
  01a1ca92-9ae4-7fa0-ae7b-5dec91caa74c, iOS update
  01a1ca92-9ae4-79f0-aef2-d504997ba33f. Both manifests and launch bundles
  verified at runtime exposdk:58.0.0 on the expo-go-sdk58 channel, with
  preview environment and APP_VARIANT=expo-go. No older runtime was targeted.
- Android preview APK build 53e1a9ea-cd35-47b7-87ab-abafd9d231bb completed
  from edf16d2 with SDK 58 and runtime 1.4.0 (`eas build --platform android
  --profile preview --non-interactive --no-wait`). Verified APK signature and
  download range HTTP 206, total 129,075,585 bytes:
  https://expo.dev/artifacts/eas/3BVgmT5kNCg_iwXgMKVKjo9JYe2QIXEbPOPuDWgVX_0.apk.
  Release tag: release/2026-11-11-solo-start (edf16d2).

### November 4: repair SDK 58 game and bottom-tab navigation

- Fetched clean main/origin b7e1dd8; checkpoint/2026-11-04-before-navigation-fix
  preserves the previous release. Browser access is available again. Reproduced
  a Color Match card returning to the library, then reproduced Tools throwing
  "Cannot read properties of undefined (reading 'emit')" in the deployed bundle.
- Registered game/[id] explicitly in the JS tabs layout. SDK 58 redirects focused
  undeclared routes AND href:null/hidden routes to an accessible tab. Keep the
  detail route navigable; the custom bar still exposes only Games/Tools/Friends.
  Migrated the bar from its removed navigation prop to typed BottomTabBarProps,
  emitter and navigateToTab. Games uses a full href via useRouter and retains the
  reset from Ideas to Games. Cancelled tabPress events remain respected.
- Reviewed the official SDK 58 migration guide and the installed Router's actual
  option processing/redirect hook:
  https://docs.expo.dev/router/migrate/sdk-57-to-58/.
  No remaining application usage of legacy navigation.emit/navigate, custom
  drawer/navigator implementations or beforeRemove was found.
- Local TypeScript passed. Eight focused regressions passed after correcting the
  test harness imports: real SDK screen processing and redirect rules reproduce
  both failure modes, and the actual custom bar works without a navigation prop
  for web/iOS/Android, keeps three buttons and respects prevented presses.
  No native dependency/config change or backend correction in this batch.
  Source: 2818faff23de1e5db673e274e78c9b56b8fe68dd;
  release tag: release/2026-11-04-navigation-fix.
- Exact-source CI and Hosting deployment succeeded:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/41747812618.
  TypeScript, 362 app tests (52 suites), 81 backend/authorization tests, eight
  vendored exploit regressions and high/critical production dependency gates
  passed. The app production audit still reports 10 moderate advisories; the
  complete development tree has additional findings, so this is not a zero-risk
  dependency claim. No load benchmark or backend deployment was performed.
- Live https://8playo.com/ci-release.json reports source 2818faf. HTTP verification
  confirms HTML references entry-cb7c337c6f56f76a11bd6e00bfc59559.js, served SHA-256
  cd96cb92d503ef5381f9f3e7f391a0e0c2e385c963b5d33eded6377f027bb798, 11,060,625 bytes.
- Deployed Chrome verification: all 16 game cards reach their matching detail
  pages and return; Games/Tools/Friends work; Games resets Ideas; Dice rolls and
  returns; ready-made cards advance and return to the same original text. At
  390x844, Color Match and Sound Match start from their cards, accept slider
  drags, submit and show results. Color Match reaches final standings. Sound
  Match target-tone playback changes state, fine tuning works, browser Back
  stays in the active game and confirmed Exit returns home. Cancelled Exit was
  also checked. No new application console error during these interactions.
  Temporary viewport override reset. Visual proof retained locally in ignored
  .security/navigation-color-match.jpg. This is responsive Chrome verification,
  not a physical iPhone/Android or microphone/audio-quality certification.
- Independent iOS build recheck with existing credentials failed before upload:
  `eas build --platform ios --profile testflight --non-interactive --no-wait`:
  "Credentials are not set up ... interactive mode." EAS incremented its remote
  build number from 6 to 7; no iOS build or store submission was created. Apple
  signing/account input remains required for the standalone SDK 58 binary.
- Expo Go SDK 58 publication succeeded through
  https://github.com/imehdiamiri/partybot-anti/actions/runs/41748493679:
  group a743569e-434d-4d39-96a8-6c016d218040, Android update
  01a1a404-8364-7883-a385-679013faa9ec, iOS update
  01a1a404-8364-7df6-b13d-6f23cdf7f404. Branch/channel expo-go-sdk58,
  environment preview, APP_VARIANT=expo-go, runtime exposdk:58.0.0.
  Both update manifests return HTTP 200 with the expected project/SDK/IDs;
  authorized launch-bundle range requests return 206. Historical SDK 57 and
  native appVersion update tracks were not changed. Open with:
  exp://u.expo.dev/b7949f49-aef7-4963-9d95-5eb35280136e?channel-name=expo-go-sdk58.
- Android preview build 90ac686e-abf2-4f87-8126-7f4c41801efc FINISHED from
  source 2818faf with SDK 58, appVersion/runtime 1.4.0 and the existing signing
  keystore (`eas build --platform android --profile preview --non-interactive
  --no-wait`). Download:
  https://expo.dev/artifacts/eas/DhgID6rM5Y1qNwAtUG4nmqcETS_YPtKH0EeW2oJ8s_g.apk.
  Verified artifact HTTP 206, ZIP/APK signature and total size 129,080,749 bytes.
  This is a new internally distributed APK, not a Google Play submission or an
  OTA for older runtimes. No physical-device installation was available here.
  Standalone iOS remains blocked on signing as noted above; Expo Go's email-login
  and game preview guards remain, including no native Google login/real purchases.

### November 2: migrate preview to Expo Go SDK 58

- Owner's iPhone reports Expo Go 58 cannot open our SDK 57 update. Fetched clean
  main/origin 0806c36; checkpoint/2026-11-02-before-sdk58 preserves that source.
  Used the official Expo 58 dependency matrix and Router migration guide:
  https://expo.dev/changelog/sdk-58 and
  https://docs.expo.dev/router/migrate/sdk-57-to-58/.
- Upgraded Expo to 58.0.22, Router 58.0.29, RN 0.88.1, React/test renderer 19.3,
  and matching Expo/native modules. Jest 30 matches Expo Doctor and ts-jest's
  supported peers. No force/legacy-peer installs. Router 58 no longer depends on
  query-string/decode-uri-component, so removed the unused decoder adapter and
  its consumer tests. Existing relevant security overrides remain.
- Native appVersion/runtime increases to 1.4.0; no SDK 58 OTA may reach 1.3.0 or
  older binaries. Expo Go stays APP_VARIANT=expo-go with sdkVersion policy, now
  exposdk:58.0.0. Created separate channel expo-go-sdk58
  (01a19d43-3a99-7e54-88d8-4a2d4cbcdf0c), mapped to same-named branch
  01a19d43-3924-71bf-b878-84e4e1807a1b; SDK 57/preview/production unchanged.
  Updated the CI track selector/compatibility guard and current setup docs.
- Await async File.write before exposing a recorded WAV URI; write failures
  release capture and do not advertise a playable file. Migrated RN strict refs
  and nullable AppState initialization. Replaced the removed beforeRemove event
  with Router 58 usePreventRemove and explicitly disable it on confirmed Exit.
  Existing disabled game swipe gestures remain intact.
- Static web output remains static with synchronous web routes. Root HTML now
  includes Router 58 document attributes/head/body nodes needed for hydration;
  title remains in initial HTML. CSS safe-area env padding protects the web shell
  and install guide because Router 58 no longer measures web insets in JS.
- Local TypeScript and all 20 Expo Doctor checks pass; expo install --check is
  clean. Runtime audit passes (15 moderate; no high/critical). Focused audio/native
  reverse/card tests: 14 passed. New confirmed/cancelled Exit regression passes
  after adding the loading indicator to its mock. Full final-source CI follows.
- The previous audio APK is now FINISHED: Android build
  d2442af2-3ef6-4d54-a2da-29cbbac70a25, source 7b0d682, SDK 57/runtime 1.3.0:
  https://expo.dev/artifacts/eas/FdhwnoOnrQafXwfw6V8WzcPT_aygAul4pFli944uCYI.apk.
  This is not an SDK 58 binary. Native iOS signing remains incomplete. No new
  native build/store submission or backend deployment in this migration batch.
  Final web/Expo Go receipts and device verification limits follow.
- Initial migration source 5ef1c55 reached CI 41489823942; publication stayed
  blocked. The CLI regression still used SDK 57 internal module paths and Zod
  plugin schemas. Updated it to SDK 58's JSON Schema validator and injected Zod
  MCP schema API; all 8 security-fork tests now pass locally with invalid input
  rejection retained. The unchanged backend suite had one 20-second transaction
  retry timeout (80/81 passed); verify it again in the corrected-source run.
- Interactive browser verification is unavailable: CUA reports local browser use
  disabled in Work settings. No physical iPhone/Android test is claimed; automated
  checks, exported artifacts and service receipts remain the verification basis.
- Source 2b742b5 / CI 41490636443 passed the backend suite, TypeScript, 8
  standalone security tests and all 354 app tests. Jest 30 additionally discovered
  the node:test .cjs suite, then rejected it as an empty Jest suite. Excluded only
  that file from Jest discovery; its dedicated CI security step stays mandatory.
- Final source 6c71380f9c175206094d043e3b82e8664d0c3afe passed CI
  41491186847: TypeScript, 51 app suites / 354 tests, 8 security-fork tests,
  81 backend/authorization tests, runtime audit and verified static web export.
  Firebase Hosting-only publication succeeded. Live https://8playo.com and
  /ci-release.json confirm this revision; served entry
  entry-b0ad6cba0a8dd057c3982b2a9670d2f6.js matches SHA-256
  9b599a97858821ded9772fc555df6819d47460c03309adb6e01272eee0477558.
  Live HTML includes root/hydration entry, safe-area CSS and one viewport meta;
  entry/HTML both return HTTP 200. These HTTP checks do not replace device testing.
- Mobile workflow 41491949566 reused successful CI for the same 6c71380 source.
  EAS confirmed publication on expo-go-sdk58, preview environment, SDK 58.0.0 /
  runtime exposdk:58.0.0, group 30caf7bd-274e-4dcb-88cd-10e23f617eb5:
  iOS 01a19d56-026b-7d39-a454-905e6ba69671;
  Android 01a19d56-026b-7474-a257-b42ae0c4b882.
  Direct update-service checks returned the expected platform IDs, SDK/runtime
  and HTTP 200 manifests; bundle range downloads returned HTTP 206 after applying
  each manifest's assetRequestHeaders. Bare asset requests correctly require those
  headers. No access-header values were logged or committed.
- Open the new preview, not the historical SDK 57 Recent entry:
  exp://u.expo.dev/b7949f49-aef7-4963-9d95-5eb35280136e?channel-name=expo-go-sdk58
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/30caf7bd-274e-4dcb-88cd-10e23f617eb5
  Release receipt tag: 8playo-sdk58-2026-11-02. Existing SDK 57 channels/binaries
  remain unchanged. Expo Go cannot validate real purchases/native Google login;
  native SDK 58 binaries require a separate build, with iOS signing still pending.
  Runtime audit has 15 moderate findings and no high/critical; the full developer
  dependency graph still reports 4 high findings. No load benchmarks were run.

### November 2: louder Reverse Singing replay on all supported platforms

- Owner requested louder original/reversed replay on every platform. Fetched
  clean main/origin 344878e; checkpoint/2026-11-02-before-reverse-volume.
- Increased active-voice RMS target from 0.28 to 0.45 (+4.1 dB where unconstrained)
  and maximum weak-capture gain from 64 to 256 (+12 dB additional headroom).
  Kept the 0.89 linked look-ahead peak ceiling and silence threshold; no sample
  saturation, arbitrary player-volume multiplier or microphone hardware changes.
  Shared PCM processing serves web and native original/reversed recordings;
  pitch-preserving half-speed output is levelled again after time stretching.
- Browser recording explicitly selects capture mode, stops microphone tracks
  before decoding and restores playback mode on supported Audio Session APIs.
  Replay reasserts playback mode; unsupported/read-only APIs safely no-op. This
  addresses a possible Safari capture-volume route, not a claim of a physical
  device reproduction: https://bugs.webkit.org/show_bug.cgi?id=236219#c10.
  Newly decoded fallback recordings are normalized once and cached for replay.
- Local TypeScript passed. 35 focused tests passed across voice gain, native/web
  interaction, WAV/half-speed pitch and browser playback/session suites, including
  16/44.1/48 kHz weak signals, transient headroom, linked stereo, no repeated
  boosting, unchanged duration/pitch and capture-stop ordering. Fixed a test's
  reference to the adapter's cached context after its initial assertion failure.
- Inspected active preview/expo-go-sdk57 channels. Latest Android preview is
  09edb25b-c6aa-4872-b579-6cccdf7ec618, source ec9f8a6, version 1.3.0.
  Package overrides/lockfile changed since that build; preserve the conservative
  native-OTA guard and create a fresh Android preview. No matching physical iOS
  1.3.0 binary exists (latest physical preview 1.0.0; simulator 1.1.1).
  No backend changes. Web/mobile deployment receipts and signing limits follow.
- Audio source c36d948 passed all 351 app tests and backend checks in CI
  41452557307, but Hosting was correctly skipped after new high-severity runtime
  advisories blocked npm audit. Updated re2js to 2.8.7 and used upstream
  decode-uri-component 0.5.1 with only a CommonJS export adapter for Router 57's
  query-string 7. MIT license, source integrity and consumer regression retained;
  no audit exclusion, Expo SDK or native module upgrade. Local runtime audit now
  passes with 0 high/critical (17 moderate, 1 low remain), two decoder regressions
  and TypeScript pass. Full final-source CI follows.
- Cancelled queued Android build f3172b92-4f56-4bff-928c-d45a960d3dcf so the
  replacement includes those security patches. iOS testflight noninteractive
  build could not start: distribution/signing credentials are incomplete; no
  build ID or artifact. EAS incremented remote iOS buildNumber from 5 to 6 before
  that failure. Physical iOS needs interactive credential setup and a new 1.3.0
  binary; no incompatible OTA is sent to old builds. No physical listening test.
- Final source 7b0d682ccc7a9e28b4e1bc5c668a6bd63f80330c passed all CI jobs
  (51 app suites / 353 tests, TypeScript, security regressions/runtime audit,
  backend authorization tests and web export) and Hosting publication:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/41453808669.
  Live https://8playo.com/ci-release.json confirms that source and
  entry-9ee9c31969308357a4fdf30f15303590.js, SHA-256
  c1bc5d518fb5d781198601ceb87d77e3ce19c761e894eb5013c3ba83dbc84f47.
- Expo Go publication confirmed for both platforms by successful workflow
  https://github.com/imehdiamiri/partybot-anti/actions/runs/41454598216;
  branch/channel expo-go-sdk57, runtime exposdk:57.0.0, same 7b0d682 source.
  Group 09e74666-0735-4ebd-87e1-1aba179757b4; Android update
  01a19c7f-b9cf-79e6-b3d5-31e846904907; iOS update
  01a19c7f-b9cf-73e6-b209-e9891e5d52be. Expo Go remains a separate preview,
  not an update for installed release binaries or an App Store release.
- Replacement Android preview build d2442af2-3ef6-4d54-a2da-29cbbac70a25
  accepted using existing remote keystore, source 7b0d682, version/runtime 1.3.0,
  versionCode 2. At the final November 2 service check it remains IN_QUEUE;
  no APK/download artifact or completed-install claim. Build status:
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/d2442af2-3ef6-4d54-a2da-29cbbac70a25.
  iOS signing blocker above remains; no native OTA or store submission this batch.
  Receipt tag: 8playo-reverse-volume-2026-11-02. Reopen the updated web/Expo Go
  app and record a fresh take to hear the new normalization.

### October 26: visible card stack and swipe affordance

- Owner requested that the ready-card deck clearly show more cards behind it
  and communicate that it can be swiped. Fetched clean main/origin 23e659a;
  checkpoint/2026-10-26-before-visible-card-fan preserves the previous release.
- Kept stable decorative layer identities and the existing continuous face
  transition. Spread three card backs with small fixed alternating angles,
  restrained shadows and extra vertical clearance. Added a legible hand/arrow
  swipe hint inside every face; content layout remains identical on promotion.
- Local TypeScript, six existing actual-renderer swipe regressions, diff check
  and targeted source credential guard passed. No new dependencies, runtime,
  backend or native configuration. Web/Home Screen scope only; no mobile OTA.
- Source 44da535838fcc0033417fecf04db59ebfcb0c98f passed all CI/Hosting jobs:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/40325919376.
  Live https://8playo.com/ci-release.json confirms that commit and
  entry-cf618a1b8bbee25ebaa448a05fb6738b.js, SHA-256
  ddc73d8c9c11f5c165548e97ad4f4f35b0a9267d6c0e6ca641d6d18964928838.
- Live Chromium visual check at 390x844 confirmed the fan and legible swipe hint;
  next/previous returned to the original face/text. Checked 320x568 and 1280x800:
  no horizontal document overflow, exposed backs remain inside the viewport and
  above navigation controls. Small screens retain internal text scrolling.
  No captured console errors; viewport reset. Screenshot stored in ignored
  .security/ui-card-fan-2026-10-26.png. Physical Safari/native not retested.
  Receipt tag: 8playo-visible-card-fan-2026-10-26. No mobile update/build IDs.

### October 26: continuous card motion with stable deck layers

- Owner requested removing the remaining background-card snap at index commit.
  Fetched clean main/origin b0a02d1; preserved checkpoint
  checkpoint/2026-10-26-before-continuous-card-motion.
- Replaced index-dependent fan offsets with stable, inert deck layers. Only
  the outgoing face and real previous/next destination animate. Destinations
  rise from within the stack and finish at the exact foreground transform;
  the outgoing face fades before its hidden role changes. Background identities
  and geometry remain unchanged across navigation; the last deck fades away
  before the empty state appears. No incoming offscreen entrance, reordering
  of exposed tail cards or substitution of another face's text.
- Bounded real-face rendering to current plus immediate neighbors instead of
  iterating the entire catalog for each transition. Kept one transform/opacity
  timeline, enabled the native animation driver on existing native platforms,
  and added targeted web compositor hints to those three faces. No new modules,
  timers, layout animation, per-frame React updates or runtime changes.
- TypeScript and diff checks passed. Six actual-renderer regressions passed;
  new tests compare the identity, transform and opacity of every painted layer
  immediately before/after a left and right commit, disallow newly appearing
  tail layers, and check the last-deck fade. English/translation node retention,
  cancelled swipes, rapid input, boundaries and exhausted-deck return retained.
  Source 865f57ab96f6baab0e797a94b9b8fc0b2640daf2 passed every CI and Hosting
  job on its first attempt: https://github.com/imehdiamiri/partybot-anti/actions/runs/40323700385.
  Live https://8playo.com/ci-release.json confirms that source and
  entry-b45aa26cace0c97bf7542b324aff490e.js, SHA-256
  e2e1c963538097213387bcb29f0ebe7aa6e202e3fefe28d0fabbf24c35f34b8e.
  Independently fetched the live JS bytes, verified their hash and the HTML
  entry reference, in addition to the service-confirmed Hosting deployment.
- Live Chromium checks at 390x844: actual left/right drags selected the expected
  card and returned to the original English and Persian text. All three deck
  layer matrices/opacities matched before/after both directions; compositor
  hints applied. At 320x568 and 1280x800, no horizontal document overflow or
  card/action overlap. Browser captured no console errors. Saved the final
  Persian-card screenshot in ignored .security and shared it in chat; viewport
  override reset. No physical-device frame-rate or Safari status-bar certification.
- Owner confirmed app mode is the installed Home Screen website. Web-only
  publication updates that site; no Expo Go/native OTA, store or backend deploy.
  Apple status-bar metadata is black and theme/body are #08080F; the installed
  page needs a fresh launch to pick up document changes. Native edge-effect
  options remain source-only until a separate compatible mobile release.
  Receipt tag: 8playo-card-motion-ui-2026-10-26.

### October 26: keep card navigation inside the deck and remove edge fades

- Owner reported that the offscreen previous-card entrance changed the intended
  animation and that the top fade remained in browser/app mode. Fetched origin,
  zero divergence; checkpoint/2026-10-26-before-card-stack-revision at f8bd9e8.
- Previous and next cards now rest on opposite sides of the same fan. Right
  swipes uncover/promote the previous face from inside the deck while the
  outgoing card follows the swipe. No previous card enters from outside the
  viewport. Stable keyed text/translation nodes remain in place. Made faces
  opaque and hide the previous neighbor as soon as a left drag begins, avoiding
  text from multiple cards blending through the incoming face.
- Changed installed-web-app Apple status-bar metadata from black-translucent
  to black, matched the responsive shell/loading/navigation surfaces to
  #08080F, and explicitly disabled native-stack scroll edge effects on all
  edges using the already-installed Screens API (iOS 26+). No new native
  module, SDK, app version, signing or dependency configuration changes.
  Browser-owned chrome cannot be removed by page CSS. Physical Safari/PWA and
  native effect behavior are not certified by desktop browser emulation.
- TypeScript passed. Four actual-renderer swipe regressions passed, covering
  in-deck placement/stack order, unchanged face/text/translation identity,
  promotion geometry, opaque incoming faces, cancelled drags, rapid input and
  exhausted-deck recovery. Prior navigation boundary tests remain unchanged.
  Source b0a02d1181d90a3580c06ebce87e360d18080b04 passed all CI/deployment
  gates after rerunning failed jobs: https://github.com/imehdiamiri/partybot-anti/actions/runs/40321303644.
  Initial backend emulator transaction test timed out at 20s (80 others passed);
  unchanged rerun passed. Firebase released successfully, but the immediate live
  receipt check saw the prior CDN revision; independent recheck matched, and a
  failed-job rerun completed green. No tests or release checks were suppressed.
  Live receipt: entry-abe1551161ac568e14945195d825c672.js, SHA-256
  dbfa7ec4b2caf1ef17a5840dca4c852f7e3246d44028a0bd569d4a03c38e5dd4.
  At 390x844, actual mouse drags left/right returned to the identical original
  English prompt; next/previous with Persian selected returned identical English
  and Persian text. Profile/upper selector geometry also checked at 320/1280px.
  Owner clarified app mode means installed Home Screen web app: no mobile OTA.
  Physical status-bar appearance still unverified. Motion superseded above.

### October 26: crisp web headers, circular profile controls and bidirectional cards

- Started from clean main/origin a0de92b after fetch and zero divergence;
  checkpoint/2026-10-26-before-ui-chrome-fix preserves the prior release.
- Owner identified the haze in a phone browser. Removed diffuse shadows and
  glossy layers from the upper Games/Ideas and Friends selectors; made page
  backgrounds and shared game/tool headers opaque #08080F. Contained document
  overscroll on web. Browser-owned address/status-bar rendering is outside the
  page; no claim of physical Safari verification or native scroll-edge changes.
- Replaced three duplicated 44px/radius-20 profile controls with one flat 44px
  circle (radius 22), explicit focus styling and accessibility labels. Upper
  selectors now have 44px touch targets; related toolbar targets were aligned.
- Found the right-swipe card defect: both directions advanced the next-card
  preview, then a right swipe committed the previous index, replacing the text.
  Previous cards now enter from the left while the current/following cards
  recede. Keyed card faces, English text and translations stay mounted through
  promotion. First-card right drags stay still; cancelled drags and transition
  locking preserve navigation bounds and stable deck order.
- TypeScript and git diff --check passed. Eight focused card navigation/swipe
  tests passed, including actual renderer identity and animation endpoint
  continuity, translation node retention, cancelled drags, rapid input and
  returning from an exhausted deck. Initial Jest runs could not rename the
  sandbox's temporary cache; rerun with ignored .security/jest-ui cache passed.
  Targeted source guard passed. Source f8bd9e8d6b9a0bd1d176075bd857931e010705f1
  passed CI and Hosting: https://github.com/imehdiamiri/partybot-anti/actions/runs/40312336549.
  Live receipt confirmed entry-c525268c67ddf5b4227d717a50922d33.js, SHA-256
  8036652e5fd9f6ab1b812a511d580316caf30c81e8244ac62d71be32e1a97406.
  Deployed Tools profile measured 44x44px, radius 22, no shadow/filter/backdrop,
  no horizontal document overflow at 390x844; profile opens and Done returns.
  Browser frame sampling was inconclusive (restricted evaluator, later CDP
  action race); no frame-by-frame live-browser pass is claimed.
- No dependencies, native configuration, backend or runtime changes. This batch
  publishes web only; shared source fixes need a separate compatible mobile
  publication. Superseded by the owner-directed in-deck animation revision above.

### October 26: minimal install guidance after onboarding

- Clean main c2ce7ae, fetched origin, zero divergence; checkpoint
  checkpoint/2026-10-26-before-post-onboarding-install preserved before changes.
- Moved the web Home Screen guide after onboarding completion and before
  sign-in. Gate waits for settings hydration and reacts when onboarding
  finishes; native apps still bypass it. Existing guide dismissal key retained,
  and standalone/Google redirect-return paths continue to skip installation UI.
- Removed the large preview panel, promotional headline and extended step copy.
  Owner then requested one guide with no device selectors or platform names:
  removed all tabs, enlarged the Share/menu and Add icons, and retained two
  short action labels plus Not now. The appropriate browser control is detected
  automatically; no iPhone/Android/computer labels appear in the interface.
  Eligible browser install prompts are captured during onboarding but only
  requested after onboarding and an explicit user tap.
- TypeScript passed. Six focused regression tests passed, including actual
  component transitions, hydration, persistent dismissal, Google return and
  deferring an early browser install event. No new dependency/runtime changes.
- Initial revision 3a9b049 passed CI/Hosting 40307569131, then was superseded by
  the additional owner-directed simplification. Final source
  f6cdfbb5d4b062dd03da8441836d37c4addf2326 passed all CI gates and Hosting:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/40308107694.
- Live https://8playo.com/ci-release.json confirms the final source, entry
  entry-f39352f32f6bae826eacc3925c67c235.js and SHA-256
  70cdfff96f12a967f2abe5b8ad5eb8d40a9f3ce82c2e61ade25704f4aa96400b.
- Tested the same deployed artifact on the fresh default Hosting origin
  partyplay-8.firebaseapp.com to preserve existing canonical-domain preferences:
  onboarding appeared first, all 3 pages completed with a local test name, then
  guide showed Tap Share / Add to Home Screen. Not now opened signup at
  /auth?mode=signup; reload retained dismissal. No account created.
- Guide visually checked at 390x844 with a temporary iPhone user-agent override
  (browser emulation, not physical Safari): large icons, no device labels/tabs,
  no horizontal overflow or captured console errors. Screenshot saved locally
  in ignored .security and shown in chat. User-agent and viewport overrides reset.
  Physical Home Screen installation remains unverified. Receipt tag:
  8playo-minimal-install-guide-2026-10-26.
  Web-only installation behavior; no mobile OTA, backend or store publication.

### October 24: owner-approved Expo Go publication and release-gate corrections

- Owner explicitly approved publishing the Google-first sign-in and three-page
  onboarding to Expo Go SDK 57, resolving the prior web-only approval rejection.
  Clean main 0674887, origin fetched, zero divergence; checkpoint
  checkpoint/2026-10-24-before-expo-go-release preserved before the batch.
- Existing mobile workflow requires successful CI on the exact current main.
  Manual checks-only CI 40086065301 passed 334 app tests but failed new high
  dependency advisories in both audits; no publication was attempted through
  a bypass. Zod advisory scope was updated October 23; body-parser was patched
  upstream October 22. Failed-job logs inspected rather than rerunning tests.
- Scoped Expo CLI's Zod resolution to official 4.6.7 without changing SDK 57,
  Router/native package versions or custom binary runtimes. Added plugin/output
  validation and command-schema acceptance/rejection regressions to the existing
  security test step; all 8 security compatibility tests passed locally.
- Updated functions body-parser lock resolution 1.20.8 to compatible 1.20.9.
  Both npm audit --omit=dev --audit-level=high now pass. Moderate upstream
  decode-uri-component/uuid dependency advisories remain (Expo 9, backend 8);
  no forced SDK/Firebase major upgrade or audit suppression. Backend runtime
  deployment is outside this Expo Go batch and is not claimed.
- Corrected source c889e05a8a403d4c0ced33e3dcfa6c5c567f9dc9 passed all CI
  gates and the existing Hosting pipeline: https://github.com/imehdiamiri/partybot-anti/actions/runs/40086603056.
  Live web receipt confirms this source with unchanged entry-a0ae27c19d8a0deda71a1d1d1c95383b.js
  and SHA-256 7e9409fe6eb823b9a9ae2c6a33d7efe3c0d759397e4137eb7b5b499bb90e14ba.
- Mobile workflow 40086865263 succeeded and EAS confirmed the owner-approved
  publication: https://github.com/imehdiamiri/partybot-anti/actions/runs/40086865263.
  Branch/channel expo-go-sdk57; runtime exposdk:57.0.0; preview environment;
  project b7949f49-aef7-4963-9d95-5eb35280136e. Group
  a1e1047f-6590-4dc3-a01a-cd5dfe67376b; Android update
  01a16d84-13c8-777d-b5ee-281286352453; iOS update
  01a16d84-13c8-7c33-bc01-a65976cb96bc. Existing channel mapping and SDK were
  inspected by the workflow before publishing. Exact source CI reused.
- Independently requested the live channel manifests for both platforms using
  Expo Updates protocol 1: HTTP 200, matching update IDs and exposdk:57.0.0.
  Initial legacy protocol 0 probe returned 406; current protocol verified the
  actual release. No signed asset URLs or credential contents printed/saved.
  Physical phone acceptance remains unverified. Receipt tag:
  8playo-expo-go-2026-10-24.
  Google native login, real ads and purchases still require a custom binary;
  email login/games and UI are available in Expo Go. Web-only install guide
  remains bypassed by native apps. No store submission or old-runtime OTA.

### October 23: Google-first sign-in, web installation guide and shorter onboarding

- Checkpoint checkpoint/2026-10-23-before-google-button-ads at 7f13895 after
  clean status, fetch and zero divergence. Enlarged Google sign-in to a 60px
  white button using the official unmodified color G asset, ahead of email.
  Email remains directly below a labeled divider; shared errors remain visible.
  Preserved Google redirect recovery and the iOS Apple option.
- Onboarding now has three pages: original first two pages, then the name
  entry combined with personalized ready-to-play copy and the final action.
  Name validation/persistence, friends synchronization and signup routing remain.
- Added a first-visit web installation guide before onboarding/sign-in with
  selectable iPhone/iPad, Android and computer instructions, an optional browser
  install prompt only when supported, and Continue in browser. Seen preference
  survives reload; standalone mode and returning Google flows skip the guide.
  Native apps bypass it. Added manifest, standalone Apple metadata and branded
  install icon; no service worker or offline/auth response caching introduced.
- TypeScript passed; focused install/auth regression suites passed 19 tests.
  Source 8cc1625e4854ea687deec5b69bc8624e3f88fb17 passed all CI jobs and
  Hosting-only deployment: https://github.com/imehdiamiri/partybot-anti/actions/runs/40009239610.
  Live https://8playo.com/ci-release.json confirms that source, entry
  entry-a0ae27c19d8a0deda71a1d1d1c95383b.js, SHA-256
  7e9409fe6eb823b9a9ae2c6a33d7efe3c0d759397e4137eb7b5b499bb90e14ba.
- Live manifest is HTTP 200 / application/manifest+json with correct standalone
  display/name and both icons HTTP 200. Guide checked at 390x844: iOS manual
  steps and Continue visible; skipping persists across reload. Physical OS
  installation and a browser-provided install prompt have not been certified.
- On the same deployed artifact's default Firebase Hosting origin, isolated from
  canonical-domain settings, completed pages 1/2/3, entered Web QA and reached
  signup directly from page 3. Google is before email, 60px tall; no horizontal
  overflow at 390px. Screenshots saved locally in ignored .security and shown
  in chat. No account created or existing profile settings erased.
- Repeated real Google login on canonical 8playo.com using the new button:
  account picker showed the canonical domain, existing account selection returned
  to the games library, install guide did not interrupt the return, and no
  console errors were captured. Temporary responsive viewport override reset.
- Automatic approval review rejected an attempted separate Expo Go publication:
  it interpreted the current request as web-only and required fresh mobile
  release authorization. No bypass or mobile publication occurred. Asked owner
  explicitly; web work and the successful Hosting release are unaffected.
  Mobile authorization is still pending; no native binary/runtime change made.
- AdSense still Getting ready / Review requested; ads.txt now Authorized.
  AdMob Android/iOS still Requires review / Limited / Add store to lift limit.
  No newer matching approval email found. No advertising account mutations.
  Details and remaining store dependencies in RELEASE_READINESS.md.
- Receipt tag: 8playo-web-install-onboarding-2026-10-23. Physical iOS/Android
  installation remains a device acceptance check, not a claimed browser result.

### October 23: web Google sign-in recovery and dark browser canvas

- Checkpoint `checkpoint/2026-10-23-before-web-auth-fix` at feafcce; fetched origin,
  clean tree, zero divergence. Reproduced the live Google button leaving a blocking
  Signing in overlay without opening an account picker in the available browser.
- Web now starts Google authentication in the same tab with Firebase redirect
  APIs, preserving the verified same-domain authDomain 8playo.com. A session-only
  boolean marks returning flows; ordinary email/password initialization does not
  load Google's resolver. Firebase's authenticated state remains authoritative;
  no fabricated user, guest bypass, token logging or OAuth scope expansion.
- Bound redirect start/result waits to 25 seconds with actionable errors and
  preserved email sign-in. Added Back to sign in during web busy state; reload
  aborts pending navigation/helper work rather than leaving it behind a spinner.
  Native Google sign-in is unchanged. Web form uses a centered readable width.
- Set an opaque dark HTML/body/root canvas, browser theme/color-scheme metadata
  and dark web navigation theme to prevent light system-theme/transparent-root
  exposure above screens and during route changes. Native theme choice unchanged.
- TypeScript passed. Focused auth regressions: 17 tests passed (same-tab start,
  return restoration, no helper on ordinary startup, storage rejection, stalled
  helper recovery, late rejection and email fallback). Initial Jest run hit an
  OS temp-cache rename EPERM before tests; workspace-local ignored cache passed.
  Live /__/auth/{iframe,iframe.js,handler} returned HTTP 200 and correct types,
  not app HTML; no Hosting rewrites or Firebase Auth server changes required.
- Source e7d84c96e69b25b7a774a09e3a06d0352de7828e passed scope, backend,
  app and Hosting jobs: https://github.com/imehdiamiri/partybot-anti/actions/runs/40006295589.
  CI reused for the exact source: typecheck, full Jest, dependency audits,
  authorization/security regressions, Expo web export and artifact validation.
  Hosting-only deploy and deployed-revision verification both succeeded.
- Live https://8playo.com/ci-release.json confirms that source, entry
  entry-cd1506e156652da5fc304d8a49ae2fcd.js and SHA-256
  f4837661f99b44deab7e57f1a0c6be48101b22bab839d1b26d9358f089e2734f.
  Auth page and Firebase handler returned HTTP 200; live HTML contains dark
  theme metadata/CSS. Browser computed HTML/body/root backgrounds are rgb(8,8,15)
  with dark color-scheme; no horizontal overflow at 1280 and 390 CSS pixels.
- Real Google sign-in verified end-to-end in the available in-app browser:
  signed out the test session, clicked Google, reached Google's account picker
  showing 8playo.com, selected the existing account, and returned to the games
  library without manual reload. Chrome also loaded the authenticated library.
  No credentials, OAuth response codes or state values recorded in release files.
- Live UI smoke checks covered library, Tools, profile, game detail/setup and
  Color Match at 390x844, including dragging Hue (180 to 252), submitting a match,
  final standings and confirmed exit. No captured console errors. Screenshots
  saved locally in ignored .security and shown in chat. This is representative
  web coverage, not certification of every game or physical Safari/Android.
  No backend/rules, store binary or mobile OTA publication in this batch.
  Receipt tag: 8playo-web-auth-fix-2026-10-23.

### October 21: confirmed store-support web release and Apple IAP handoff

- Source ea23df9e6786c190dfc30aace5afafe030a427b3 passed all existing app/backend
  gates and Hosting: https://github.com/imehdiamiri/partybot-anti/actions/runs/39585694057.
  Live https://8playo.com/ci-release.json confirms that commit, unchanged app entry
  entry-c6b6bc994e9cf787f79cb266a05ab519.js and SHA-256
  e61056327c759e74c7369db49d498a79aab5c881301a2d3b74acbf8cfa5b1a5b.
- https://8playo.com/support/ and https://8playo.com/delete-account/ both returned
  HTTP 200 with correct content and working cross-links in browser inspection.
  Support page visually checked; iOS listing Support URL saved to the live page.
  Screenshots saved locally and shown in chat. No backend/rules or mobile publish.
- Owner explicitly approved creating the team IAP key and sharing its P8 only
  with the existing RevenueCat project. Apple confirms 8Playo RevenueCat key
  Active / Downloaded October 21. The owner then confirmed the downloaded file
  location; exact filename/size verified without reading private contents.
- Automatic download-event observation timed out. Chrome internal Downloads URL
  was blocked by browser security; no alternate browser/CDP workaround used.
  Owner supplied its location instead. RevenueCat file chooser then timed out;
  provided official Chrome extension file-upload permission instructions and
  owner file-selection alternative. Provider save/upload is NOT confirmed.
- Google Play legal declarations still await owner approval. EAS iOS login still
  awaits owner password/2FA in the prepared terminal. No real store binary,
  App Review submission, public store URL, AdMob association or app approval.
- Receipt checks: git diff --check; CI success reused without repeating suites.
  Delivery tag: 8playo-store-preparation-2026-10-21. Private P8 remains outside
  Git in the owner's Downloads; no credential contents in code or release records.

### October 21: store records and public support/deletion preparation

- Checkpoint `checkpoint/2026-10-21-before-store-setup` at 2aee8b2; fetched origin,
  clean tree and zero divergence before the batch. Work recorded in STORE_RELEASE.md.
- Registered Apple explicit App ID com.partybot / 8Playo under 9R9TPVS9UL, with
  Associated Domains and Sign in with Apple matching existing native config.
  Created App Store Connect app 6825284815 / SKU 8playo-ios. Saved version 1.3.0
  listing text, Games / Casual, subtitle and privacy URL. Prepare for Submission,
  manual release; no review submission or store publication claimed.
- Developer account shows Program License Agreement Accepted October 21; this
  task did not accept it. Connect stale agreement warning cleared after reload.
- Prepared Google Play create form (8Playo, available com.partybot, Game, Free,
  English U.S.) and requested owner approval for its three formal declarations.
  Prepared RevenueCat iOS form; Save rejects absent IAP P8/key ID/issuer.
- EAS metadata confirms no current physical iOS store binary. TestFlight signing
  workflow reached Apple password prompt; owner login/2FA requested directly in
  terminal. Preview APK remains 09edb25b-c6aa-4872-b579-6cccdf7ec618, test ads,
  not an AAB. No new native build/OTA or RevenueCat guard bypass.
- Added accessible static support and external account-deletion instruction pages
  with active info@digiget.com contact, ownership verification and subscription
  cancellation distinction. No account deletion is performed by opening a page.
  Hosting publication is pending CI service confirmation at this source commit;
  current app web/mobile receipts below remain valid. No backend/rules deployment.
- Checks before commit: git diff --check and source guard. Reuse CI for actual
  export/Hosting confirmation; no new app-specific test or load benchmark added.
- Pending: owner Play declarations, iOS signing login, store purchase credentials,
  ratings/privacy/review access and EU trader information, device screenshots and
  acceptance, testing/store review, then verified store URLs for AdMob linking.

### October 21: AdMob app readiness and native consent branding

- Recovery checkpoint: `checkpoint/2026-10-21-before-admob-readiness` at
  5f6aba2. Delivery tag: `8playo-admob-readiness-2026-10-21`.
- Audited live AdMob Android/iOS records, banner units and Policy Center.
  Renamed both existing PartyBot records to 8Playo without changing IDs/units.
  Both remain Requires review / Limited ad serving / Add store to lift limit;
  no store association. Policy Center says No current issues, which is separate
  from app-readiness approval. Unrelated 888 Friends record was untouched.
- Corrected both native CMP privacy URLs to https://8playo.com/privacy and
  published the existing message as "8Playo advertising privacy". Google confirms
  Published / 2 apps / Oct 21. Consent/Manage/Do not consent retained On, Close
  Off; no consent-purpose/vendor expansion. Delivery may take up to one hour.
- Google Play still has no apps. Owner-assisted Apple login succeeded; DIGIGET
  LTD Apps also shows No Apps. Apple additionally requires Account Holder
  acceptance of its updated Developer Program License Agreement and EU trader
  status. No agreement accepted, store record fabricated or app approval claimed.
- Checks: public app-ads.txt HTTP 200 and correct seller; matched live app/banner
  IDs against existing config; confirmed preview/TestFlight test-ad selection,
  production-only real units and Expo Go/UMP guards. UI screenshots saved locally
  and shown in chat. No code/runtime/dependency changes, so no repeated app test
  suite, export, backend deployment or new mobile build/update in this batch.
  Existing web https://8playo.com and mobile receipts in the preceding entry
  remain current. `git diff --check` passed before commit.
  AdMob's app-ads.txt tab reports No ad requests with app-ads.txt yet / No data
  to display; no verified crawler status or real impression is claimed.
- Blockers: real store listings and association, app-ads.txt discovery/verification,
  app review, production signing/purchase configuration and installed-device
  acceptance. Do not replace test units in preview just to trigger live ads.

### October 21: music-free web/Expo Go and AdSense review request

- Source ec9f8a67178ae8702e715e06d576f95aabf172ca passed app/backend gates
  and Hosting: https://github.com/imehdiamiri/partybot-anti/actions/runs/39579422315.
  Live https://8playo.com/ci-release.json confirms entry
  entry-c6b6bc994e9cf787f79cb266a05ab519.js, SHA-256
  e61056327c759e74c7369db49d498a79aab5c881301a2d3b74acbf8cfa5b1a5b.
  Removed legacy music URL returns HTTP 404; live Setup shows Metronome only.
  Artifact guard also rejected the original bytes under a renamed fixture and
  accepted synthesized Metronome. No backend/rules/store deployment.
- Expo Go succeeded: workflow 39579897530, group
  aff41de3-4c2b-4b8b-9ea1-f07e4fc94688, runtime exposdk:57.0.0. EAS confirms
  iOS 01a15de1-5d5a-7fa1-938e-43760d084981 and Android
  01a15de1-5d5a-7c97-999b-aae9524473c0, 2026-10-21T09:53:33Z.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/aff41de3-4c2b-4b8b-9ea1-f07e4fc94688
- Existing Android preview 1d2a14cc was inspected first. Replacement signed
  preview APK build 09edb25b-c6aa-4872-b579-6cccdf7ec618 was accepted from the
  music-free source, 1.3.0 / versionCode 2, now FINISHED. APK:
  https://expo.dev/artifacts/eas/jkXJ16rEx1UJWf7ThYa_6ysh4xDzQX5aldtmZ1N2n1I.apk
  Downloaded APK (142822476 bytes): all 28 audio entries checked, no retired name
  or original recording SHA-256. APK SHA-256
  610b1b720032701c968ba7bee8944c4139df2b8338947692558d406e2ed8ed85.
  Preview/test-ad APK, not a Play Store release. Native runtime/dependencies
  unchanged. Old installed binaries require installing the replacement; no
  incompatible OTA, physical-device acceptance or store approval is claimed.
- Initial policy attestation/resubmit attempt was blocked by automatic approval
  review; no submission occurred then. The owner subsequently explicitly approved
  the exact policy checkbox and resubmission in chat. After approval, resubmission
  succeeded; added current domain 8playo.com, verified the deployed exact meta tag,
  and Google confirmed site ownership. Requested site review; console now shows
  Getting ready and Review requested. This is submission confirmation, not ads
  approval. Legacy partybot.games record retained and not resubmitted/deleted.
- Updated the existing published European consent message to "8Playo web
  advertising privacy". Included 8playo.com alongside the retained legacy domain;
  both site display names are 8Playo and privacy URLs are https://8playo.com/privacy.
  Consent/Manage options/Do not consent remain On; optimization remains Off.
  Google confirmed Published / 2 sites / October 21. Transient Google editor
  event-bus loading error cleared after reloading. No privacy/security guard
  disabled, new consent purposes or partners added. Google notes message delivery
  may take up to one hour; an actual visitor CMP/ad impression is not certified.
- Live screenshots saved locally and shown in chat. Approval remains with Google;
  review request does not activate guaranteed ad serving. Ads.txt HTTP 200/seller
  matches; crawler status initially Not found for the newly added site, so no
  claim that Google's ads.txt crawl is already complete. iOS signing/store gates
  remain separate. Delivery tag: 8playo-adsense-review-delivered-2026-10-21.

### October 21: AdSense follow-up and unlicensed music removal

- Latest located email: October 5, "Action needed: Your AdSense application".
  Live AdSense pub-9376144248169220 console still reports account not approved /
  meet program policies with a resubmit checkbox; no specific violation supplied.
- Owner explicitly confirmed no license and authorized removal on Android/web
  as well as iOS. Recovery: `checkpoint/2026-10-21-before-adsense-music-removal`
  at c5c6978. Source tag: `8playo-unlicensed-music-removal-2026-10-21`.
- Disabled the commercial mode on every platform, removed original source WAV,
  checked-in legacy Hosting WAV and downloader. Current game keeps locally
  synthesized Metronome. Old session settings safely fall back; guides/catalog
  now describe the rhythm/silent-bars mechanic. Historical Git remains recoverable.
- Added actual Hosting artifact filename/hash rejection before deployment to
  prevent an old or renamed commercial recording from reappearing. This does not
  erase cached assets or old installed binaries; compatible replacement/update
  distribution remains separate from source removal and any store submission.
- `npm run typecheck` passed. Focused Jest: 4 suites / 26 tests passed. Initial
  sandbox transform-cache rename EPERM ran zero tests; reran outside that cache
  restriction successfully. One-off web export succeeded; all 28 exported audio
  assets scanned with no retired filename/original recording SHA-256.
  `git diff --check` passed. No load benchmark or backend/rules change.
- Public ads.txt/app-ads.txt HTTP 200 and seller ID match; privacy/terms HTTP 200
  and current brand/contact match. Correcting these readiness risks is not proof
  of Google's rejection reason or a guarantee of approval. Deployment, Expo Go,
  replacement Android build and AdSense submission receipts follow confirmation.

### October 18: card motion web delivery receipt

- Final source `02829297ebdd69918a5d36f06517215945e435d0` passed full CI and
  Hosting: https://github.com/imehdiamiri/partybot-anti/actions/runs/39071273672.
  This manual full-web run superseded cancelled duplicate backend-only push run
  39071273920. All app/backend gates passed; no assertion or security gate removed.
- https://8playo.com/ci-release.json confirms source above, entry
  `entry-5f8808152cb26f5ef44c955a3397c9cc.js`, SHA-256
  `e4134e655cecf08df0eb6da4e0ad47751724c39988feaf816b2d3b84662b2a39`.
- Live Chrome Talk deck: next preview and promoted front card retained identical
  card ID, text offsetTop 234, text height 112 and text area height 546. Clicked
  Next and verified the result; screenshot saved locally and shown in chat.
  Offline regression separately sampled 36 English/Persian promotions at three
  viewport sizes. No physical-device acceptance or store update is claimed.
- Expo Go publication succeeded for the same final source through workflow
  https://github.com/imehdiamiri/partybot-anti/actions/runs/39071649965.
  Group `6a4f70e9-07cf-404e-bd66-d7d045adb0a7`, runtime `exposdk:57.0.0`;
  iOS `01a14bcf-ba59-703d-b3f1-b7a91cadde79`, Android
  `01a14bcf-ba59-716f-9d14-fb6c2ca0994c`, confirmed by EAS update:view.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/6a4f70e9-07cf-404e-bd66-d7d045adb0a7
- Delivery tag: `8playo-card-motion-delivered-2026-10-18`; source/checkpoint and
  release records synced to origin. Git rollback alone does not roll back
  Hosting or Expo updates: republish the reverted source to each matching runtime.
  No production Cloud Functions/rules were deployed; the test timeout affects
  only the local/CI emulator regression. Native signing blocker is unchanged.

### October 18: continuous card text layout during stack promotion

- Release CI 39070838157 passed the app gate but the unchanged RevenueCat
  transaction-conflict emulator regression exceeded Jest's default 5s limit
  twice (initial job 117507930825, targeted retry 117508758887). Both failures
  are timeouts, not assertion failures. Isolated checkpoint:
  `checkpoint/2026-10-18-before-ci-contention-timeout` at `4db0d3b`.
  Give only this multi-transaction contention test 20s for RTDB retry backoff;
  all exact balance, receipt and per-call credit assertions remain unchanged.
  No production backend code/configuration or test skipping was introduced.

- Recovery checkpoint: `checkpoint/2026-10-18-before-card-text-animation` at
  `59e45c4`. Source tag: `8playo-card-text-motion-2026-10-18`.
- Fixed a visible text jump in Tools prepared-card decks: background cards
  omitted the language toolbar/translation, then inserted them only when promoted
  to the front. Their centered text area consequently shrank at animation end.
  Every visible CardFace now retains identical content geometry, including the
  selected translation and toolbar, before/during/after promotion. Stable card
  keys preserve the existing text node; no extra delayed layout or fade hides it.
- Background language controls stay disabled, unfocusable and hidden from
  accessibility; only the front translation announces changes. Existing swipe
  timing, reduced-motion handling, filtering, shuffle and navigation are retained.
- `npm run typecheck`, one-off web export and `git diff --check` passed.
  `node scripts/verify-card-motion.cjs` passed 36 promotions over six built-in
  decks, English/Persian and 320x568, 390x844, 1440x900 viewports. It samples
  text layout each animation frame, verifies stable node identity/geometry and
  promotion, selected translation preview and inactive background controls.
  Mock identity/local export only, no real account, server or load benchmark.
  Screenshot inspected at phone width. Browser checks do not certify physical
  iOS/Android rendering; no native dependency/config/runtime change is included.
- CI, Hosting and compatible Expo Go receipts follow after service confirmation.
  Installed mobile/store builds remain separate; iOS signing remains pending.

### October 17: shared layout delivery receipt

- Source `bf0e0008aa8eb4fddecd4813031cc6474f09c453` passed app/backend
  gates and Hosting deployment without a retry:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/39068280605.
- https://8playo.com/ci-release.json confirms the same source, entry
  `entry-11c66516ec74dbd84d0f3cf4d4f6de38.js`, SHA-256
  `d57262645ef67f7bd0878e5fd65c411e946293b68cc7f8fcf05f4d546cb49dbc`.
- Reloaded the real Chrome site with the owner's existing session. The library
  visibly ends with Pass & Guess and Ten Tangle; the wordmark/profile align to
  the library edges. Opened Drum Challenge Setup and confirmed its centered
  header and Back/Start/content frame. No gameplay/account data was changed.
  Live screenshots were saved under ignored expo/.expo and shown in the chat.
- Expo Go SDK 57 publication succeeded for the exact tested source:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/39068503573.
  EAS update:view confirms group `6b771745-d607-4f32-9711-fffae18dd7b8`,
  runtime `exposdk:57.0.0`, created 2026-10-17T20:56:25Z. iOS update ID
  `01a14ba6-cdab-70af-99a9-006f44657bb9`; Android update ID
  `01a14ba6-cdab-7dcb-8db5-619e1233e00a`. Dashboard:
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/6b771745-d607-4f32-9711-fffae18dd7b8
  Native installed binaries/store submissions remain unchanged; physical-device
  UI acceptance and the existing iOS signing blocker remain separate.
- Delivery tag: `8playo-shared-layout-delivered-2026-10-17`. Code/checkpoint tags
  and receipts are on origin. Rollback requires republishing the reverted source
  separately to Hosting and the matching Expo runtime.

### October 17: shared navigation geometry and library ordering

- Recovery checkpoint: `checkpoint/2026-10-17-before-layout-standardization`
  at `1842a43`. Source tag: `8playo-shared-layout-2026-10-17`.
- Centralized screen widths/gutters and a shared, safe-inset-aware navigation
  header for game details/setup/sessions, tools, card decks, lobbies, profile,
  invitations and purchase details. Titles remain centered with asymmetric
  actions. Setup Back, cards and Start now share one frame on wide web screens;
  the Start footer reserves height outside its scroller instead of overlaying it.
- Aligned the visible wordmark letters and profile control to the library edges
  by framing the existing PNG's alpha bounds. Approved logo artwork is unchanged.
  Shared tab toolbar spacing and 44-point navigation/player controls; narrow
  player toolbars wrap and inputs no longer push removal buttons outside cards.
- Compact narrow library card typography/icons prevents clipped two-line titles.
  Pass & Guess and Ten Tangle now occupy the last two entries, in that order,
  using the same stable IDs and gameplay configuration on every platform.
- Local `npm run typecheck` and `git diff --check` passed. One-off web export
  succeeded. Offline Chrome review passed six viewports (320x568, 390x844,
  844x390, 768x1024, 1440x900, 2560x1440): 57 setup/viewport cases, all tool/card
  headers, library alignment/title bounds and 32 session exit/cancel flows.
  Mock identity only; no real account, persistent server or load benchmark.
  Screenshots inspected at narrow phone and desktop widths. Quick-add chips also
  use 44-point targets; that final style-only adjustment passed TypeScript.
- CI/deployment receipts will follow service confirmation. These JavaScript UI
  changes introduce no native dependency/configuration/runtime changes. Browser
  review is not physical iOS/Android, keyboard or accessibility certification.
  Existing iOS signing/matching-binary blocker remains; native OTA guard is intact.
  No backend, Firebase rules, OAuth settings or app-store submission in this batch.

### October 17: verified branded Google account chooser and Hosting delivery

- Published source `d58b3f424c31db946f9a74a787d70621872a4cde` passed CI and
  Hosting: https://github.com/imehdiamiri/partybot-anti/actions/runs/39065493949.
  App/backend checks succeeded, including 81 backend regressions. The initial
  post-deploy receipt check observed a previous CDN revision; only the failed
  deployment job was rerun using the same tested artifact, then verification
  succeeded. No security gate was bypassed or weakened.
- https://8playo.com/ci-release.json confirms this source and entry
  `entry-3c95c12c29d0f937eb93deb46e3367e2.js`, SHA-256
  `51a9b4faedb7863fe0e043376c71682f19e44ac86a54ebde4a6f1e2a26335a14`.
- Opened Google sign-in from the newly deployed /auth page. The real account
  chooser visibly displays `to continue to 8playo.com`; its redirect_uri and
  app_domain point to 8playo.com. No account selection, consent or completed
  authentication was performed. Screenshot capture of the popup timed out;
  browser DOM/accessibility verified the visible label. Saved OAuth settings
  screenshot confirms the new origin/handler and was shown in the chat.
- Source-only invite concurrency repair was checked locally (16 focused tests,
  plus five prior four-call repeats) and in CI. No Cloud Functions or rules were
  deployed: that isolated backend correction still needs its own scoped release.
  Web release did not alter installed mobile binaries or Expo Go updates.
- Prior Android icon build `1d2a14cc-cc25-4948-a51c-09050e332fed` is now confirmed
  FINISHED (1.3.0 preview, source d5e5376). Download:
  https://expo.dev/artifacts/eas/WBMgktOIPg1RqGawbLr4l0fV-DjU4bMDZV0VoL0VBxk.apk
  No Play submission or physical-device acceptance is claimed. iOS independent
  signing remains pending owner completion; unrelated to the web domain change.
- Delivery tag: `8playo-google-auth-delivered-2026-10-17`. Checkpoints and source
  commits remain available on origin for rollback; OAuth/client environment and
  Hosting require their own rollback, not only a Git revert.

### October 17: custom Google sign-in domain

- Recovery checkpoint: `checkpoint/2026-10-17-before-auth-domain` at `252802e`.
  Source release tag: `8playo-google-auth-domain-2026-10-17`.
- Google Cloud confirmed OAuth client saved for the existing web client:
  added origin `https://8playo.com` and redirect
  `https://8playo.com/__/auth/handler`. Existing client, secret and legacy
  entries retained; no new scopes or accounts were created.
- Firebase Auth settings confirm 8playo.com and www.8playo.com are authorized.
  The custom domain's reserved /__/auth/handler and /__/auth/iframe return 200.
- GitHub EXPO_PUBLIC_CONFIG now contains authDomain 8playo.com; other public
  fields preserved. Local ignored environment overrides match. The web-config
  guard rejects the old domain to prevent regressions in future exports.
- This is a web configuration release; native Google login, Firebase databases,
  rules, functions and mobile binaries are unchanged. Deployment and browser
  account-chooser confirmation will be recorded after service success.
- CI run 39064526404 reproduced the known concurrent invite completion failure.
  Recovery checkpoint before the isolated source repair:
  `checkpoint/2026-10-17-before-invite-ci-repair` at `301e1b8`.
  The reward helper now confirms persisted receipt state when a concurrent SDK
  transaction returns an incomplete/noncommitted snapshot, still rejecting
  deleted accounts and mismatched receipts. Added deterministic stale-response
  and deleted-account regressions with exactly-once balance assertions. Backend
  source is prepared/tested in CI only; no functions/rules deployment is included
  in the web-domain release.
- Follow-up diagnosis also covers aborted reservations exposing speculative
  losing receipt IDs: resume only the server-confirmed reservation. Added an
  exact-receipt payment regression. Focused local Emulator tests passed 16/16;
  five isolated repeats of the existing four-call concurrency regression passed.
  Emulators shut down after each run; no real backend data or load benchmark.

### October 17: purple 8 / white Playo artwork revision

- Recovery: `checkpoint/2026-10-17-before-white-wordmark` at `32eab0e`.
  Source release tag: `8playo-white-wordmark-2026-10-17`.
- Built-in imagegen edited the canonical wordmark, opaque app icon and final
  onboarding hero: only numeral 8 stays purple; all of Playo is white. Exported
  header/web copies, splash, adaptive foreground and favicons from those images.
  Prompt set and canonical paths are recorded in BRANDING.md.
- The owner cancelled the onboarding page-3 badge redesign before publication;
  its existing name form and illustration remain byte-for-byte unchanged.
- Local export reached asset persistence but hit Windows EPERM creating an
  existing dist route directory; no release was made from that partial export.
  Reuse the clean GitHub CI artifact for Hosting publication instead.
- Published source: `d5e5376c7c4d0000661db58a98a9addd47623d10`.
  CI + Hosting succeeded: https://github.com/imehdiamiri/partybot-anti/actions/runs/39060847778.
  Initial backend run had one concurrent invite-retry failure (77/78 passed).
  Retried only failed jobs for the unchanged source: backend and all dependent
  checks passed. No test suppression or backend source/deployment change.
  This intermittent backend test remains a separate reliability concern.
- Live https://8playo.com/ci-release.json confirms source d5e5376 and entry
  `entry-0b934148b100155949cc6248c5a0b041.js`. Browser review confirmed white
  Playo in the header/final hero and the unchanged editable page-3 name form.
  Review used a temporary unsaved display name; no user account was created.
- Expo Go publication succeeded for Android and iOS, `exposdk:57.0.0`, separate
  branch/channel `expo-go-sdk57`, update group `d27bb821-0c5b-4034-8d50-69f3577300e6`.
  https://github.com/imehdiamiri/partybot-anti/actions/runs/39061335985.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/d27bb821-0c5b-4034-8d50-69f3577300e6
- Android preview build accepted: `1d2a14cc-cc25-4948-a51c-09050e332fed`, source
  d5e5376, 1.3.0 / versionCode 2, remote existing keystore reused. Last observed
  IN_PROGRESS; no completed artifact or store submission claimed at this entry.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/1d2a14cc-cc25-4948-a51c-09050e332fed
- Launcher/splash changes need new native binaries; OTA cannot replace installed
  launcher icons. iOS signing is still unconfirmed; last noninteractive retry
  failed credential validation (remote build number advanced to 5, no build ID).

### October 17: 8Playo delivery receipts

- Web source `95e4170c3ee05068e7fd615973665ea769719b47` passed all CI/deploy jobs:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/39052482199.
  https://8playo.com/ci-release.json confirms that commit, entry
  `entry-fc774364d0bd9d9124af139ec2a04f43.js`, SHA-256
  `bba5e84f6034f6809729b3e552b3733cffa38ebbe97e64e03b9292d143e9200a`.
  Browser confirms the managed 8Playo title. Live privacy/terms return 200,
  contain 8Playo and approved info@digiget.com; inactive mailbox is absent.
  The deployed 8playo-icon.png exactly matches the robot-free source bytes.
- Expo Go publication succeeded for Android and iOS, runtime `exposdk:57.0.0`,
  branch/channel `expo-go-sdk57`, source `e7744bd1b823a973c3a9ac499587ac974f0dd50d`:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/39052239103.
  Confirmed update group: `8c27f6db-1778-43e6-a188-b0b1bb53e8da`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/8c27f6db-1778-43e6-a188-b0b1bb53e8da
  Web-only title follow-up does not change native behavior. Expo Go still lacks
  native Google login/real purchases; no incompatible custom-binary OTA sent.
- Android preview build `4173092b-d29e-43c1-ad33-afb434e150b5` is FINISHED,
  source e7744bd, version/runtime 1.3.0, versionCode 2, package com.partybot.
  APK manifest independently confirms application label 8Playo/version 1.3.0;
  apksigner verification succeeded. Artifact SHA-256:
  `227c57db852c15eed21216ab6ce7bef609d4741ccc86f26fc8d8e6b6646755fd`.
  https://expo.dev/artifacts/eas/h_irRz1dSIVOV3LWyargsa7eUC23f9qp9ODGI_W383E.apk
  This is an internal preview APK with preview configuration, not a Google Play
  store submission or a claimed physical-device acceptance test.
- Expo project display name is confirmed as 8Playo. Removed its legacy robot
  dashboard avatar; app icon assets themselves are included in the APK/update.
  Dashboard upload of a custom avatar was unavailable because browser local-file
  access is disabled; no broad browser file permission was enabled.
- Independent iOS binary remains blocked by missing provisioning credentials.
  Both internal and TestFlight noninteractive attempts failed at credential
  setup. The owner has an interactive EAS iOS credentials window for Apple login
  and signing setup. No iOS build ID, TestFlight submission or Store release is
  claimed. Existing simulator 1.1.1 is not a compatible 1.3.0 release binary.
- Build-upload hygiene: root `.easignore` now excludes local `.security` reports
  and caches. Official EAS Ignore engine confirms exclusion, while retaining
  required Firebase native client configs and patched vendor source. This
  packaging/docs follow-up changes no tested app/backend runtime code.
- Source guard passed; production audit remains 0 high/critical, 18 moderate.
  Private forks require ongoing review; npm audit alone does not assess their
  source. Mandatory exploit tests and provenance remain committed. No load tests,
  security threshold weakening, backend deployment or persistent server.

### October 17: successful web publication and browser title follow-up

- Source `e7744bd1b823a973c3a9ac499587ac974f0dd50d` passed full CI and deployed
  Hosting successfully: https://github.com/imehdiamiri/partybot-anti/actions/runs/39051884177.
  Live https://8playo.com/ci-release.json confirms this commit and entry
  `entry-8bec59a4388c9804b5bd3aca74898969.js`, SHA-256
  `de859ed2033e1054ad58db18a33842cad5358437df5d3f71d0c2c15f1be575f8`.
  Live onboarding visually confirms robot-free art and purple 8/o wordmark.
- Live browser inspection found Expo Router's empty managed title preceding the
  static HTML title. Moved the title into Router Head at the root layout so SSR
  and hydration use the same non-empty brand title. No native config change.
- Mobile workflow for e7744bd is in progress. Android 1.3.0 preview build
  4173092b-d29e-43c1-ad33-afb434e150b5 was accepted (not yet a successful APK).
  Internal and TestFlight iOS attempts require interactive signing setup; no
  suitable provisioning credentials were available. Apple setup was handed to
  the owner in an interactive EAS credentials window. No store submission.

### October 17: dependency security fixes and robot-free release preparation

- Recovery checkpoint: `checkpoint/2026-10-17-before-dependency-fix` at `68b2a7e`.
  Source batch tag: `8playo-security-robotfree-2026-10-17`.
- No patched official braces/node-forge release exists for the recorded root
  advisories. Added private, licensed local source forks with minimal fixes:
  bounded brace/paren/AST recursion and strict nested RSA DigestAlgorithm
  element/NULL validation. Provenance and patch scope: `expo/vendor/SECURITY_PATCHES.md`.
  Registry audit does not cover private source; mandatory CI regression tests
  supplement the unchanged production high/critical audit gate, without waivers.
- Clean lock generation and `npm ci --ignore-scripts` succeeded. SDK remains 57;
  Expo Router and React test renderer are pinned to compatible SDK/React versions.
  Compatible transitive updates also remove current development high/critical
  reports. Production audit: 0 high/critical, 18 moderate propagated findings.
- Seven security tests passed, including crafted malformed RSA signatures,
  deeply nested patterns under upstream's length cap, external/cyclic ASTs,
  transitive caller resolution and real Expo certificate signing/verification.
  Earlier local full app suite passed 329 tests; final exact-source CI is pending.
- Removed robot from icon/favicons and all three affected onboarding scenes;
  preserved typography-only wordmark/splash with purple 8/o. Removed obsolete
  duplicate mascot asset directory. Android adaptive art uses safe-area padding.
  Asset prompts and canonical paths are recorded in `BRANDING.md`.
- Version/runtime 1.3.0 requires new native binaries; existing Android preview
  is 1.2.0, iOS simulator is 1.1.1. No incompatible OTA or store release is claimed.
  Web/Expo release receipts will be recorded only after service confirmation.

### October 17: 8Playo rebrand source and domain configuration

- Source commit `6f663fb3036d3bcfb8c172b6c4bde5267ac79ae1` and both recovery/rebrand
  tags were pushed successfully to the existing origin. Exact-source CI receipt:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/39049567995.
  Source guard, TypeScript, all 329 app tests (46 suites), scope checks and backend
  checks passed. The app production dependency audit failed and Hosting correctly
  skipped publication; no successful CI/deployment is claimed.
- Firebase project display name and Android/iOS/Web Client app nicknames now
  use 8Playo; the console confirmed the saved names. Project/app identifiers are
  unchanged. Public Google sign-in project name is confirmed as 8Playo.
- Source checkpoint: `checkpoint/2026-10-17-before-8playo` at `f5fee26`.
  Completed source batch is identified by tag `8playo-rebrand-source-2026-10-17`.
- Replaced active app/web branding, sharing URLs, legal page branding, icons,
  splash and onboarding artwork. Wordmark preserves the previous style with
  purple 8/final o and white Play. Canonical URL: https://8playo.com.
- Source native version is now 1.3.0 because icons, associated domains and URI
  schemes changed. Existing package/bundle IDs, purchases, Firebase/EAS projects,
  persistent storage and legacy incoming links remain compatible. New scheme is
  `eightplayo` (URI schemes cannot start with a digit). No incompatible 1.2.0 OTA.
- GoDaddy confirmed A @ = 199.36.158.100, TXT @ = hosting-site=partyplay-8,
  CNAME www = partyplay-8.web.app. Firebase confirmed custom domain setup for
  8playo.com. Root and www now show Connected; public HTTPS GET returned 200,
  and https://www.8playo.com resolves to https://8playo.com/. This serves the
  existing October 1 content until a successful publication. Auth authorized
  domains include both new hosts; Google
  sign-in public project name was saved as 8Playo. Old hosts remain supported.
- Owner declined paid mailbox and then deferred forwarding setup. The approved
  existing contact address is info@digiget.com. No mailbox purchase, forwarding
  account creation or MX mutation was performed.
- Validation: TypeScript passed; nativeIntent/homeGridHydration passed (2 suites,
  16 tests), and one-off `APP_VARIANT=preview expo export --platform web` passed
  (91 static routes). No persistent development server or load benchmark.
- Publication remains blocked by existing dependency gate: production app audit
  reports 23 high / 12 moderate findings propagated from upstream braces and
  node-forge advisories. Registry latest remains braces 3.0.3 / node-forge 1.4.0;
  neither root advisory has a patched compatible version. No gate bypass added.
  Last confirmed live Hosting release remains October 1 (652718); this source
  batch is not a claimed web or mobile deployment. New native builds are required.
- Prior Android preview build 13cf32fb-802a-4d1e-9549-0fccd22fefd6 is now FINISHED,
  version 1.2.0, from older source 46a7ad3. It does not contain this rebrand and is
  not a production store release. No new build/update ID exists for this batch.

### October 7 backend publication receipt

- Dependency source: `6b5a1dee5ad15a5de523e074f5e6086daeac41c8`.
  https://github.com/imehdiamiri/partybot-anti/actions/runs/37582147482:
  324 app tests and 78 backend/authorization tests passed. Backend audit passed;
  app audit failed on the recorded upstream advisories; Hosting skipped.
- Firebase confirmed successful update of all 12 explicit existing targets:
  recordHostMigration, claimDailyReward, redeemInvite, ensureInviteCode,
  syncRevenueCat, searchUsers, sweepStaleRooms, reportUser, blockUser,
  unblockUser, deleteAccount and bootstrapFirstAdmin, Node 22/us-central1.
  Used `firebase deploy --only functions:NAME,... --project partyplay-8
  --non-interactive`. Shared dependency lockfile fix; no endpoint/schema change,
  no database/rules/Hosting deploy, no production user actions executed for tests.
- Local `npm test` backend attempt could not fetch the CLI under sandbox network
  permissions; no emulator remained. Successful exact-source CI emulator tests
  provide verification instead. Local TypeScript and 9 targeted ads/prebuild tests
  passed after lockfile changes. Targeted source guard and diff checks passed.
- Remaining backend production audit findings: 8 moderate. App: unpatched
  braces/node-forge root advisories and moderate findings; not a zero-risk claim.
  Native preview was built from earlier 46a7ad3, before tooling lockfile follow-up.
  It is not a production candidate for this updated dependency source.

### October 7 dependency follow-up

- Source fix: 46a7ad33d13f51157843113a3cf8af873636815e; GitHub CI
  https://github.com/imehdiamiri/partybot-anti/actions/runs/37581577251 passed
  TypeScript and 324 app tests, then failed both production dependency gates.
  Hosting publication correctly did not run.
- EAS accepted Android preview build 13cf32fb-802a-4d1e-9549-0fccd22fefd6,
  version/runtime 1.2.0, from 46a7ad3; status IN_PROGRESS at inspection.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/13cf32fb-802a-4d1e-9549-0fccd22fefd6
  Submission/queueing is not proof of a successful APK or device acceptance.
- Updated only compatible transitive lockfile entries: backend proxy-addr 2.0.8,
  express 4.22.3, body-parser 1.20.8, qs 6.16.0; app compression 1.8.2,
  shell-quote 1.12.0 and source-map-js 1.2.2. No SDK downgrade/forced major update.
  Backend production audit now passes its high/critical gate (8 moderate remain).
- Expo production audit still fails: upstream braces and node-forge advisories
  have no patched versions as of October 7. 23 high and 12 moderate package
  findings include propagated dependency reports, not 35 independent root flaws.
  https://github.com/advisories/GHSA-vfj7-8cjw-p6xm
  https://github.com/advisories/GHSA-86w9-cpqp-85rv
  No audit exclusion, threshold weakening or unsupported vendor patch was added.
  Web/EAS OTA publishing remains blocked by the existing exact-commit CI gate.
- Owner input requested for Apple login and Android/web Whitney distribution
  rights/removal. These inputs are still pending. No policy attestation submitted.

## 2026-10-07 — Android ads build repair and placement review

- Starting checkpoint: `checkpoint/2026-10-07-release-readiness` at 60bb10f.
  Source tag: `release/2026-10-07-ads-build-fix` (publication receipt follows).
- Inspected actual failed EAS build 33cbf3ca-8f9f-409f-b427-aa438a86cf20.
  AdMob Gradle evaluation accessed a missing googleMobileAdsJson property.
  Selected the classic Android backend using the supported Expo plugin option;
  no vendored dependency patch or production guard bypass.
- Removed banners from Games/Tools navigation grids and final scoreboards.
  Placement is now below game instructions, separated from play controls.
  Native test-mode, Expo Go and certified web-consent guards are preserved.
- Local TypeScript, 8 consent regressions and the new Android prebuild regression
  passed. Actual plugin introspection confirms RNGMA_ANDROID_BACKEND=classic,
  AdMob application ID and delayed measurement. Source guard and diff check pass.
  An initial isolated regression fixture lacked projectRoot; corrected and passed.
- New native configuration requires a new compatible binary; no OTA is sent to
  existing native installations. CI/deploy and Android build outcomes pending.
  No backend deployment, store submission or load benchmark in this batch.
- AdSense rechecked October 7: account still rejected with a generic program-policy
  notice. No resubmission/attestation made while content rights remain unresolved.
  Apple session expired; owner sign-in requested. See RELEASE_READINESS.md.

## 2026-10-01 — Bounded, transactional room cleanup

- Checkpoint: `checkpoint/2026-10-01-before-room-sweeper` at 130d6e7.
  Completion tag: `release/2026-10-01-room-sweeper`.
- Replaced full-tree room scan and unconditional batch deletion with key-ordered
  pages (100 rooms, at most 5 pages/run), durable server-only progress and a
  per-room transaction that rechecks expiration before deletion.
- Added ordinary emulator regressions for activity resuming after the query and
  pagination/wraparound; retained all TTL tests. No load benchmarks.
- Syntax and whitespace checks passed. GitHub run 36884025697 passed on
  8e2704b7bb7ab6fd22f51123144cbc049dcb9003: 78 backend tests, app tests,
  TypeScript and production dependency gates. Web export/deploy correctly skipped.
  https://github.com/imehdiamiri/partybot-anti/actions/runs/36884025697.
- `firebase deploy --only functions:sweepStaleRooms --project partyplay-8
  --non-interactive` received successful update confirmation in us-central1.
  The production cleanup job was not manually triggered for testing.
- First CI run exposed empty SDK transaction-cache handling: returning undefined
  aborted valid expiry deletions. The callback now validates the cached value
  against the server and counts only committed actual expiry deletions. Existing
  TTL and new pagination regressions are retained and passed in the final CI run.
- No client schema/runtime change; no Hosting or EAS publication intended.
  Page limits bound room count, not individual room bytes; backlog expiry may
  span multiple scheduled runs. Existing database rules deny client metrics writes.

## 2026-10-01 — Independent deployment boundaries

- Starting checkpoint: `checkpoint/2026-10-01-before-runtime-isolation` at ea493e6.
  Batch tag: `release/2026-10-01-runtime-isolation`.
- Reviewed the actual managed runtimes and documented ownership, dependency
  manifests, persistent state, independent release targets and recovery in CI_CD.md.
  No Docker/Redis/Kubernetes runtime or persistent local server was introduced.
- Added conservative before/after change classification to CI. Backend/rules-only
  pushes keep regression gates but skip the static web build and Hosting deploy.
  Mixed/configuration/unknown changes still build web; manual runs remain available.
- Local checks: 3 deployment-scope regressions PASS; workflow YAML parse PASS;
  git diff --check PASS. Final code revision 2be3ad601f3dc0dedefc36a1cf73ef6d6963fde4
  passed GitHub run 36881485792: scope, app and backend checks, web export,
  Hosting deployment and live revision verification. Receipt:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/36881485792.
- Run 36880869310 passed scope routing and 323 app tests, but production audits
  caught gRPC advisories in both dependency trees. Patched backend gRPC 1.14.4
  to 1.14.5 and narrowly overrode Firestore's Node gRPC dependency to 1.13.6
  (upstream patched same-major release; Firebase itself is not downgraded).
  App install audit now has moderate findings only. This dependency change is
  not sent OTA to existing native binaries; cloud backend packages remain unchanged
  until a separately scoped function release. High/critical production audit
  gates now pass; moderate advisories remain. No claim of zero vulnerabilities.
- Scaling limits documented: room sweeper full-tree read and activity/delete race,
  host-client game coordination, unverified cloud quotas/scaling settings/backups.
  No 100/1,000-user load test or new backend deployment authorization was added.
- Mobile runtime and update IDs unchanged. No EAS release or backend
  function/rules deployment in this batch. Web URL remains https://partybot.games.

## 2026-09-30 — GitHub Actions activation

- Batch completion tag: `release/2026-09-30-ci-cd`. Final receipt/documentation
  commit does not change app source and intentionally does not retrigger CI.
- Mobile workflow 36700078616 successfully published Expo Go SDK 57 through
  the robot credential: group `542ceade-24de-4439-bfe5-f2d1ab183409`, Android
  `01a0f1c8-b050-752f-90f1-b998a5a52262`, iOS
  `01a0f1c8-b050-7f1b-aab4-24659b9d1d7e`, runtime `exposdk:57.0.0`.
  https://github.com/imehdiamiri/partybot-anti/actions/runs/36700078616.
  Expo Go native login/purchases remain unavailable; no native runtime crossover.
- Run 36698583497 passed app TypeScript and all 323 app tests, but caught
  vulnerable brace-expansion patches in the clean lockfile and a stale-cache
  invite completion race. Updated only brace-expansion patch versions; lockfile
  production audit now has zero high/critical findings (17 moderate remain).
  Completion now validates stale cache against the server and checks the exact
  receipt; added a deterministic emulator regression. Run 36699633501 passed:
  323 app tests, 76 backend/authorization tests, TypeScript, dependency gates,
  one-off web export, OIDC Hosting deployment and live revision verification.
- Verified source: d893d88e997751228141dbbaade8d2bdec7b2812. GitHub run:
  https://github.com/imehdiamiri/partybot-anti/actions/runs/36699633501.
  Live URL: https://partybot.games. The separate scoped command
  `firebase deploy --only functions:redeemInvite --project partyplay-8 --non-interactive`
  also received Firebase's successful update confirmation for us-central1.
- Owner approved the Expo Developer robot partybot-github-ci, whose access
  covers the account's projects. Its dedicated token is stored only as the
  mobile-preview environment secret EXPO_TOKEN; no plaintext token in source.
- Native inspect-only run 36700109899 authenticated successfully and refused
  incompatible OTA. Latest finished preview binaries: Android 1.1.0, build
  d5f6f57b-a73a-4ec2-861e-04911080adb3; iOS 1.0.0, build
  c32e47c5-92dc-4a57-8430-7f2fca5fe8f3. Current appVersion is 1.2.0, so new
  compatible binaries are required. No native OTA/build/store submission made.
- Initial run 36697698070 exposed fresh-checkout TypeScript errors for the web-only
  touchAction property and an intermittent concurrent invite retry failure. Web
  gesture CSS is now platform-scoped and typed explicitly. Invite transactions
  disable speculative local events so concurrent Admin SDK reads cannot see a
  temporary null inviter while server transaction retries resolve. The existing
  concurrency regression is retained; no failing tests were removed. Local
  TypeScript check PASS; next GitHub run verifies the backend change.
- Owner subsequently approved the exact Hosting IAM setup. Google confirmed the
  service account, restricted Workload Identity provider and scoped roles; GitHub
  WEB_DEPLOY_ENABLED is now true. No private service-account key was generated.
- Checkpoint: `checkpoint/2026-09-30-before-ci` at b73ae1a. Added main/PR CI,
  source guard, TypeScript/app tests, high/critical dependency audit, isolated
  Firebase authorization tests, one-off web export/artifact and Hosting-only
  deployment. No load/100/1,000-client benchmark is called or scheduled.
- Added manual mobile update workflow with exact-commit CI check, distinct
  SDK 57 Expo Go vs native preview runtime checks, and fail-closed native build
  compatibility. No automatic native build/store submission or AI step.
- GitHub confirmed Actions enabled, public web configuration variable installed,
  and web-production/mobile-preview environments restricted to main.
- Initial IAM approval block was resolved by the owner's explicit approval;
  the actual CI OIDC authentication and Hosting deployment both passed.
- Workflow YAML parse and JS syntax checks PASS. No native binary or store
  submission is produced by these workflows. See CI_CD.md for operating limits.

## 2026-09-30 — Bounded concurrency and security benchmark

- Baseline/checkpoint: `1699b17e6c69277fb41f0431cdd843c980f5a2e9`,
  `checkpoint/2026-09-30-before-benchmark`. Batch tag:
  `audit/2026-09-30-concurrency-benchmark`.
- Added repeatable emulator-only 100/1,000-client workloads, adversarial payload
  probes, and a finite 22-request read-only Hosting probe. Report and reviewed JSON:
  `docs/benchmarks/2026-09-30.md`, `docs/benchmarks/2026-09-30-results.json`.
- Final 30-second scenarios: 1,050 / 10,500 operation groups, zero workload errors,
  100/100 and 1,000/1,000 final state recipients. Guest action p95 45 / 166 ms;
  three-action host drain p95 108 / 559 ms. Local emulators, not production or
  physical-device capacity certification. Initial emulator INTERNAL_ERROR is
  disclosed; an earlier batched-drain run is not substituted for final metrics.
- Checks: `firebase-tools emulators:exec --only database,firestore --config
  firebase.security.json --project demo-partybot-benchmark "node
  functions/benchmark-suite.cjs"` completed both final load scenarios and probes;
  initial Jest config discovery failed. Fixed runner and ran `--checks-only`
  against those isolated emulators: 75 backend/rules tests PASS. Expo `npm test`:
  45 suites / 323 tests PASS. Script syntax and diff checks PASS.
- `node scripts/benchmark-live.cjs`: 22/22 HTTP 200; homepage warm median 91.5 ms,
  p95 246.1 ms; first fetch 1,630 ms. Main JS 10.57 MB decoded / 1.48 MB Brotli.
  Read-only Google API checks confirmed billing enabled and 12 ACTIVE functions,
  each max 20 instances, concurrency 80, min 0. No cloud settings changed.
- `npm audit --omit=dev`: zero high/critical; backend 15 moderate, Expo 49 moderate.
  Confirmed local payload limit bypasses, missing reviewed App Check enforcement,
  broad room listeners/scans and absent browser hardening headers are documented
  follow-ups. Previous legacy key revocation remains unverified. No claim that
  all security issues are fixed or that 1,000 production users are certified.
- All test-created Java emulator processes were identified and stopped after
  checks. No permanent server, live test users, billable load campaign, app changes
  or cloud deployments. Existing live URL https://partybot.games unchanged;
  mobile build/update IDs unchanged, native runtime 1.2.0 / Expo Go SDK 57 unchanged.
- Commit/tag are pushed normally to the existing origin after review; no history
  rewriting or private raw logs/credentials are included in this batch.

## 2026-09-29 — GitHub synchronization verified

- User approved one-time atomic force-with-lease history repair. GitHub accepted
  all guarded ref updates (exit 0). Main reached
  d8a965b774201fdd7e2f06ea7e4f63b2c44acb02; all 112 local tags matched remote
  object IDs with zero mismatches. A fresh shallow clone directly from GitHub
  returned identical HEAD. Public repository:
  https://github.com/imehdiamiri/partybot-anti
- Source audit/repair tag: release/2026-09-29-github-sync. Final receipt tag:
  release/2026-09-29-github-sync-verified. Earlier published cloud build/update
  receipts are unchanged; this batch did not redeploy Firebase or EAS.
- Current source tree was preserved byte-for-byte through sanitization. Ignored
  credentials and private original-history bundle remain local. Empty env
  templates and MAC_SETUP.md cover fresh Mac/Windows continuation.
- The historical upload incident remains documented above. Rewriting refs does
  not revoke exposed credentials or guarantee removal from caches/clones.
  Revoke/rotate the two legacy RevenueCat private keys; request GitHub sensitive
  data/cache cleanup if required. Original unsafe history must not be re-pushed.
- Future completed batches are authorized to push normally to this origin;
  use checked command outcomes, fetch before editing on another machine, and
  never repeat a forced history change without explicit owner approval.
- Verification: diff check PASS, 3,364 outgoing text blobs scanned clean for
  targeted secret patterns before push, remote ref comparison PASS, fresh clone
  PASS. No application code changes in this batch, so prior 323-test result was
  not unnecessarily rerun. No credentials or token values are in these receipts.

## 2026-09-29 — GitHub history sanitization incident / repair pending

- Sanitization in an isolated clone completed: 108 outgoing commits processed,
  111 recovery tags retained, final source tree exactly identical. Re-scan of
  3,364 outgoing text blobs and filenames found no targeted private-key patterns,
  credential files or files above GitHub's 100 MiB limit. Complete original
  history is preserved in ignored .backups/pre-github-sanitize-2026-09-29.bundle.
- Execution incident: Python text-mode stdin emitted CRLF to git update-ref,
  causing the ref transaction to fail. The surrounding PowerShell invocation
  did not stop on that native-command failure and ran its following push.
  Remote main was observed at unsanitized b6b303e; the original tags were also
  pushed. Treat the two legacy RevenueCat keys as exposed and revoke/rotate
  them in the provider. No secret values are recorded in this document.
- Stopped further publication, disclosed the incident to the owner and asked
  for a specific one-time exception to AGENTS.md's no-force-push rule. Repair
  requires atomic force-with-lease on affected refs, preserving concurrent-work
  protection. No approval is inferred from elapsed time.
- Owner explicitly approved the one-time force-with-lease replacement of main
  and affected tags on 2026-09-29. Repair receipt follows verification.
- Corrected local ref transaction to binary LF input; local main now uses the
  verified sanitized history. Future dependent commands must use checked return
  codes or separate invocations, never fall through into a push after failure.
- Original checkpoint b6b303e became 0a0ac8b after sanitization; old commit hashes
  in prior release notes refer to the private pre-sanitization backup. Named
  release tags remain available in the cleaned history. No cloud app redeploy
  or runtime change is part of this Git-only operation.

## 2026-09-29 — GitHub synchronization and cross-computer setup

- Owner explicitly authorized synchronizing the existing origin
  https://github.com/imehdiamiri/partybot-anti and keeping completed work current
  for Mac/Windows continuation. Repository metadata confirms it is public.
- Initial state: clean main at 3d05f5a, remote main 1bba36a; 107 local commits
  ahead, zero behind after fetch. Recovery checkpoint:
  checkpoint/2026-09-29-before-github-sync.
- Added MAC_SETUP.md and empty environment templates; strengthened ignored
  credential/signing patterns. Updated AGENTS.md with the owner's push authority
  and native runtime 1.2.0. No app behavior or cloud release changed.
- Pre-push scan of 3,357 outgoing text blobs found two private-key-shaped
  RevenueCat values in 27 historical generated web bundles. Current source is
  clean. Do not push the original unsanitized history/tags. Preserve a private
  local Git bundle and sanitize outgoing history in a separate local clone.
  Rotation/revocation of those legacy keys remains an account-owner action.
- Historical commit IDs referenced by older release entries may change during
  sanitization; release/checkpoint tag names remain the recovery interface.
  Remote synchronization confirmation is recorded in a follow-up receipt.

## 2026-09-29 — remove unused Spicy catalog records

- Owner requested removing Spicy. Checkpoint:
  `checkpoint/2026-09-29-before-spicy-removal` at `a0f0475`.
  Final source/receipt tag: `release/2026-09-29-remove-spicy`.
- Traced the actual catalog export and corrected the preceding source-only
  audit: Spicy records were already excluded by the ORIGINAL_CARDS filter,
  so they were not playable or present in built-in Favorites lookup. Removed
  all 422 unused records and the MLTSpicy enum/title from source, rather than
  merely renaming/hiding a title. The active 2,888-card catalog is unchanged.
  CONTENT_RIGHTS_REVIEW.md now records this distinction explicitly.
- TypeScript PASS; all 45 Jest suites / 323 tests PASS, including catalog count,
  translation coverage, favorite navigation, native consent and audio tests.
  Web export/sync PASS. Live bundle verified free of `mlt-spicy-26` and its
  removed strip-card prompt. No new dependency or native-runtime change.
- Firebase Hosting-only deployment confirmed complete for partyplay-8.
  https://partybot.games/ returns 200 and loads
  `entry-1e8a65da0c97d47426d1006743f93638.js` (also verified 200).
- Expo Go update confirmed on branch expo-go-sdk57, runtime exposdk:57.0.0:
  group `3e26450d-5038-4796-997d-1c94c9c51410`, Android
  `01a0edbb-ac28-719a-bf53-1743b5b4860e`, iOS
  `01a0edbb-ac28-7720-b5e1-cdc75b4e5600`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/3e26450d-5038-4796-997d-1c94c9c51410
- Native preview update confirmed on branch preview, runtime 1.2.0 only:
  group `74ffe2e9-cc7c-4b2f-a240-bf20bdd30502`, Android
  `01a0edbc-1388-777a-a8fa-7150cf616110`, iOS
  `01a0edbc-1388-7d45-a2ee-5270bc046286`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/74ffe2e9-cc7c-4b2f-a240-bf20bdd30502
  Verified preview channel maps to preview branch. Old native 1.1.x runtimes
  do not receive this incompatible SDK/runtime. Android build
  `33cbf3ca-8f9f-409f-b427-aa438a86cf20` remains IN_QUEUE at last check;
  apply the 1.2.0 preview update when testing that binary. iOS signing and store
  setup/production credentials remain outstanding as in RELEASE_READINESS.md.
- No Git remote push, backend deployment, live-ad interaction, persistent
  server or store submission. Credentials and local service logs remain ignored.

## 2026-09-29 — advertising integration and iOS music removal

- Recovery checkpoint: `checkpoint/2026-09-29-before-ads-integration` at
  `70e3dfe`. Batch source/receipt tag: `release/2026-09-29-ads-ios-music`.
- Added Google Mobile Ads 17.2.0, Android/iOS app IDs and config plugin; native
  appVersion/runtime bumped to 1.2.0. Kept Expo Go native-module guards and SDK57
  runtime separate. Production RevenueCat key guard remains intact.
- Consent-gated native banners below Games, Tools and results; UMP gather,
  cached-consent/error handling, privacy reopening/revocation, no-fill handling.
  Native NPA requests, PG maximum content rating; preview/dev use test units.
  No interstitial/rewarded ads, no ads during active gameplay/auth/onboarding.
- Activated AdSense web product in the existing approved publisher account;
  created display unit `1116184196`. Published native/web Google European
  consent messages with a first-screen Do not consent option. Web auto ads off;
  explicit banner requests wait for Google's settled TCF decision. Profile has
  revocation access. Updated privacy disclosures and added `/ads.txt`.
- AdSense service confirmed site ownership and `Getting ready / Review
  requested` for partybot.games. This is not final approval or an impression.
  AdMob apps still require store association/review. No live ads clicked.
- iOS excludes Whitney mode via a platform module with no recording import;
  old saved mode values fall back to Metronome. Setup, hints and catalog match.
  iOS Expo export succeeded; assetmap contains no `whitney_raw`. Android/web
  remain unchanged for that recording pending the owner's scope decision.
  Content/license/age-rating findings recorded in CONTENT_RIGHTS_REVIEW.md.
- Checks: TypeScript PASS; Jest 45 suites / 322 tests PASS; follow-up consent
  regression suite 8/8 PASS after privacy-start race protection; diff check PASS.
  Web export/sync and iOS export PASS. Installed-device ads are not yet tested.
- Firebase Hosting only: `npx firebase-tools deploy --only hosting --project
  partyplay-8 --non-interactive` confirmed release complete. Live
  https://partybot.games and https://partyplay-8.web.app. HTTP checks confirmed
  home/ads.txt 200, exact seller declaration, updated policy and AdSense meta.
  Published web entry: `entry-7cfcec88e137b7ad84de92ca049b801f.js`.
  Browser loaded logged-out onboarding without an ad/crash; authenticated ad
  impression not tested. No persistent local server or backend deployment.
- Expo Go: `APP_VARIANT=expo-go eas update --branch expo-go-sdk57 --environment
  preview` confirmed published runtime `exposdk:57.0.0`, group
  `9cf898f2-4c16-4692-b1c9-ecb5b628788b`; iOS update
  `01a0edb3-4d6d-7cd7-81c3-3c2fb2567c4f`, Android update
  `01a0edb3-4d6d-7730-bc84-dbfa26f3c37d`. Native ads unavailable in Expo Go.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/9cf898f2-4c16-4692-b1c9-ecb5b628788b
- Android preview build accepted by EAS with existing remote keystore, version
  1.2.0: `33cbf3ca-8f9f-409f-b427-aa438a86cf20`, latest checked `IN_QUEUE`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/33cbf3ca-8f9f-409f-b427-aa438a86cf20
  No completed APK, production build or store submission claimed. New iOS
  signing/app-record setup and production RevenueCat/store credentials remain
  blocked on genuine account input. AdSense approval and real-device checks
  remain outstanding; details in RELEASE_READINESS.md.
- Evidence screenshots in ignored `.security/ads-integration/`; CLI logs in
  ignored `expo/.expo/`. No credentials added, no remote Git push. Releases used
  the reviewed dirty working tree based on 70e3dfe, finalized by this batch tag.

## 2026-09-29 — store readiness audit and AdMob account preparation

- Recovery checkpoint: `checkpoint/2026-09-29-release-admob-audit` at `0db35b2`.
  Batch source/receipt tag: `release/2026-09-29-admob-readiness`.
- Audited EAS latest 12 builds and production environment names, AdMob,
  AdSense, Google Play, RevenueCat and App Store Connect after owner login.
  Detailed evidence and remaining work are in `RELEASE_READINESS.md`.
- NOT store-ready: no app records in either store; Apple Bundle ID picker empty;
  Paid Apps Agreement New/legal entity update and EU trader status outstanding;
  RevenueCat has no real store provider and production public SDK keys absent.
  Latest iOS build is a simulator binary, latest Android build an old preview
  APK. No new build, TestFlight upload, store submission or mobile OTA performed.
- Existing AdMob account is approved and payment profile complete. Created
  PartyBot Android (`~6209477204`) and iOS (`~1614877640`) under public publisher
  `9376144248169220`, plus Results Banner units Android `/8982231772` and
  iOS `/3746216966`. Service explicitly confirmed both creations. Both apps
  require review/store association; no real ad serving claimed.
- There is still no ads SDK, placement or web tag in the app. Consent messages,
  policy/disclosure changes, native integration and device tests remain work.
  AdSense active product is AdMob only; web monetization is not enabled.
- Published the exact account-provided `app-ads.txt` declaration, kept an Expo
  public source and added explicit copy handling to `sync-web-build.js`.
  `APP_VARIANT=expo-go npx expo export --platform web` and web sync PASS.
  Export regenerated bundle references despite no application source changes;
  saved a local generated patch/assets and restored only verified generated
  outputs to the published source. An initial broad restore was rejected by
  automatic review; a file-by-file verified, backed-up restore was approved.
  Preserved exact immutable JS bytes rather than Windows checkout CRLF output.
- Checks: TypeScript PASS; Jest 44 suites / 315 tests PASS; `node --check
  sync-web-build.js` PASS; seller-declaration equality PASS; production config
  guard correctly rejects missing RevenueCat keys. Physical devices, purchases,
  ad impressions and store-specific testing are not verified by these checks.
- Firebase Hosting only: `npx --yes firebase-tools deploy --only hosting
  --project partyplay-8 --non-interactive` confirmed final release complete.
  https://partybot.games/app-ads.txt and
  https://partyplay-8.web.app/app-ads.txt each return 200, text/plain and the exact
  verified declaration. Google's app-ads.txt crawl/approval remains pending and
  requires store association. Main app JS remains byte-identical to the previous
  live release: SHA-256
  `0190355187192734ab478f364800a8705eee5c8648442a84c034e654d711fb2b`.
- Native appVersion runtime 1.1.1 and Expo Go SDK57 runtime unchanged. Adding
  an ads native module later requires a compatible new binary/runtime. No
  backend deploy, persistent server or Git remote push. Browser proof and
  sanitized-audit source logs remain ignored under `.security/` / `.expo/`.
- Remaining owner inputs: accurate Apple legal/trader declarations and paid
  agreement acceptance if using IAP, store credential/signing authorization
  where requested, device testing, and distribution rights evidence for the
  restored Whitney recording. No legal declarations were submitted in this batch.

## 2026-09-28 — touchable onboarding/auth fields and web Google sign-in

- Recovery checkpoint: checkpoint/2026-09-28-before-auth-input-fix at c159c4e.
  Source tag: release/2026-09-28-auth-inputs.
- Reproduced loss of name-input focus using a real emulated touch (previous
  programmatic page.type tests force focus and missed it). Removed page-wide
  keyboard-dismiss press responders from onboarding and authentication.
  Name entry no longer floats/fades or auto-focuses while changing slides;
  decorative glow ignores touches. Explicit positioned input styling keeps
  the white name above the glass background with a distinct dark input surface.
  Auth decorative background ignores touches; inputs have a 48 px minimum and
  scroll containers preserve button/input taps with the keyboard active.
- Web now shows Continue with Google and uses Firebase signInWithPopup.
  Closing/canceling or blocking the popup releases busy state; blocked popups
  show recovery guidance. Native/Expo Go module guards remain unchanged.
  Web auth persistence initializes separately from the popup resolver, which
  is supplied only when Google is selected, avoiding proactive iframe loading.
- Read production Google provider configuration: already enabled with OAuth
  client configured. Added only partybot.games to authorizedDomains via scoped
  Identity Toolkit updateConfig; existing authorized domains preserved and
  service returned HTTP 200. No provider keys, accounts or rules modified.
- Checks: `npm run typecheck` PASS; Jest 44 suites / 315 tests PASS, including
  Google success, cancellation and popup-blocked cleanup. Static web export
  and hosting sync PASS. `verify-auth-touch.cjs` PASS at 320x568 and 390x844:
  touch focus/re-focus, visible name, editable email/password and Google button.
  Existing desktop onboarding/signup/session restoration test PASS with mocked
  Firebase responses. Mobile successful-signup mock fixture timed out; mobile
  touch checks and real-service negative credential checks were used separately.
- Real-service browser verification: nonexistent email login returned normal
  invalid-credential feedback; malformed-email signup returned invalid-email
  without creating an account. Google popup reached accounts.google.com sign-in
  and closing it restored the form. Account consent/completion and physical
  Safari/iOS/Android keyboard behavior not tested; no real test account created.
- Follow-up: web ScrollView does not emit native momentum-end callbacks.
  Settled-page state now also synchronizes from onScroll, so swiping to the
  name slide activates its form/copy instead of leaving it inactive. Direct
  carousel scrolling plus touch/re-focus checks PASS at 320 and 390 widths.
- Initial Hosting release confirmed; initial Expo group
  d929a9da-ab0d-4422-b9d1-d22ab6b04e87 confirmed before the carousel follow-up.
  The following final release supersedes it.
- Existing Expo channel/builds inspected. Target is expo-go-sdk57/preview,
  runtime exposdk:57.0.0 only; no dependency/runtime change or native binary OTA.
  No Git push or persistent server.
- Final source: eaa402656819a0d839c24370552f0aba4fefef2b (base fix f010211).
  Firebase Hosting confirmed release complete; https://partybot.games and
  https://partyplay-8.web.app updated. /, /tools, /onboarding and /auth return 200.
  Live entry-567f13abfef82b4186ad1206051ec9bc.js matches local bytes, SHA-256
  0190355187192734ab478f364800a8705eee5c8648442a84c034e654d711fb2b.
  Live-site touch submission also PASS for invalid login, malformed signup,
  opening Google and restoring the form after popup close; no account created.
- EAS confirmed Published on expo-go-sdk57, exposdk:57.0.0, android+ios:
  group 729eb96f-3d26-4ae6-b4f4-e4f5dcceec40;
  Android 01a0e8e3-33b3-7299-819c-da35739b1bf7;
  iOS 01a0e8e3-33b3-735a-8823-833bb17be15c.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/729eb96f-3d26-4ae6-b4f4-e4f5dcceec40
- Verified local Git backup: .backups/playbot-2026-09-28-194027-716.bundle
  (94,179,523 bytes), including 7554c79 and release tags. SHA-256:
  78a7c5193fef971761d4df4e0670184f3a08f8b0f8bc2f1d6ac5843db0a3183f.
- No unresolved release blockers. Native physical keyboard behavior and real
  Google account consent remain unverified. Expo Go retains email login only;
  web Google does not enable unsupported native Google modules in Expo Go.
  Reverting Git alone does not undo Hosting/EAS or authorized-domain changes.


## 2026-09-28 — Persian content, account onboarding, voice peaks and square tools

- Recovery checkpoint: checkpoint/2026-09-28-before-persian-onboarding at 16005d7.
  Source tag: release/2026-09-28-persian-onboarding-tools.
- AI reviewed all 2,888 built-in Persian cards against their English text:
  rewrote 2,216 standalone cards and reviewed 112 relationship scenarios with
  six question lenses (672 cards), refining five scenarios. 2,230 final card
  strings differ from the prior release. Corrections are persisted by English
  source so regeneration preserves the review. Reviewed 1,350 Imposter words;
  corrected 40 Persian meanings. Structural comparison confirms all other
  language values, card IDs and English content remain unchanged.
- First use now shows onboarding on web and native, then requires Firebase
  registration/sign-in. Protected routes prevent direct-link bypass. Existing
  registered accounts restore; anonymous/local guests cannot unlock features.
  Onboarding adapts to viewport changes and keeps its CTA below the copy.
- Production auth probe exposed PASSWORD_LOGIN_DISABLED. Applied the scoped
  Identity Toolkit projects.updateConfig mask signIn.email.enabled and
  signIn.email.passwordRequired to partyplay-8, both true. Service confirmed;
  a subsequent nonexistent-user login returns normal credential rejection.
  No real test account was created. No Functions/database rules deployed.
- Reverse Singing uses linked-channel offline look-ahead gain limiting with
  0.89 peak ceiling, 5 ms anticipation and 50 ms release instead of sample
  saturation. Quiet speech remains amplified; sustained loud waves retain
  their shape. Browser capture disables automatic gain/noise/echo processing.
- Shared Tools cards show only illustration and title, with aspectRatio:1
  across web/iOS/Android. Removed rendered descriptions and centered content.
- Checks: TypeScript PASS; Jest 44 suites / 312 tests PASS. Audio tests cover
  quiet speech, transients, sustained loud-signal distortion, silence and
  linked stereo. Static Expo web export and sync PASS. Intercepted Chromium
  verification PASS: first-use onboarding and tools at 320/390/768/1280 widths,
  protected deep links, Firebase signup request and restored login. Browser
  signup responses mocked. Actual Firebase credential endpoint probed separately.
- Physical iOS/Android/Safari not tested. Expo Go preview requires SDK 57;
  native custom binaries use a separate runtime and are not targeted by this
  Expo Go release. No native dependency changes, no Git push, no persistent server.
- Source commit: 9669dba; Hosting auth deep-link follow-up: b71136f.
  Protected auth routes are omitted by static export; explicit /auth and
  /auth/** Hosting rewrites serve app.html so refresh/direct links resolve.
- Firebase Hosting confirmed both deployments complete using
  `npx --yes firebase-tools deploy --only hosting --project partyplay-8 --non-interactive`.
  Live https://partybot.games and https://partyplay-8.web.app updated.
  /, /tools, /onboarding and /auth return HTTP 200; live bundle equals local:
  entry-09f950847e0f7e1a20035ff08d873f21.js SHA-256
  f5b518abb86b6643ec8e90a46e87d6875398f91fc601903e173e235853e6a1a1.
- EAS confirmed Published using APP_VARIANT=expo-go, branch expo-go-sdk57,
  environment preview, platform all; runtime exposdk:57.0.0.
  Group: 4c2116be-a66e-45f3-987a-9051ebfbce3b.
  Android: 01a0e8bb-d258-767d-8159-f565ff446f7b.
  iOS: 01a0e8bb-d258-72af-9084-940362d3f9bd.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/4c2116be-a66e-45f3-987a-9051ebfbce3b
  Existing channels/builds inspected before publishing; no native runtime update.
- Verified local Git bundle: .backups/playbot-2026-09-28-185803-595.bundle
  (92,204,855 bytes), includes cb20704 and release tags. SHA-256:
  1e71cea86a1ae39830c32f3c84b962186b3012199b403760aaaa2fadf5a0609f.
- No unresolved release blockers. Real-device microphone listening and native
  device UI checks remain unverified. Git rollback alone does not roll back
  Hosting/EAS or the separately enabled Firebase email/password provider.


## 2026-09-28 — prevent accidental touch zoom in the web app

- Recovery checkpoint: checkpoint/2026-09-28-before-web-touch at 44216ab.
  Source tag: release/2026-09-28-web-touch.
- Added a static Expo HTML document with one fixed-scale viewport and root
  touch-action pan-x pan-y: single-finger panning remains available, pinch and
  double-tap browser zoom are excluded. Inputs have a 16 px minimum font to
  avoid Safari focus zoom. Existing slider touch-action:none remains intact.
- Web shell installs non-passive cancellation for Safari gesturestart/change,
  multi-touch touchmove, dblclick and Ctrl-wheel trackpad pinch. It does not
  cancel ordinary clicks, one-finger touchmove or ordinary wheel scrolling;
  listeners are removed on unmount. Browser/OS accessibility overrides and
  explicit browser menu zoom are outside page control.
- Guess the Seconds steppers expose accessible names and stable test IDs.
- Validation: TypeScript PASS; Jest 44 suites / 307 tests PASS, including event
  cancellation, normal input preservation and cleanup. Static web export and
  hosting sync PASS. Mobile Chromium emulation at widths 320/393/430: six rapid
  taps each on +/- produced all expected values; two-finger pinch kept scale=1,
  no horizontal overflow, exactly one viewport, synthetic Safari gesture event
  canceled. Tools still scrolls with one finger. Color/Sound Match touch,
  keyboard, submission and no-scroll layout PASS at 320x487, 393x771, 430x851,
  768x943 after the global policy. Physical Safari not tested.
- Web-only release: no native runtime or dependency changes; native shell never
  installs these DOM handlers. No EAS update needed for this browser-only fix.
  No Git remote push or persistent server.
- Source: ddc7b8abf53302c5e06ae36f6cd00918a1675e03.
  Firebase confirmed release complete with `npx --yes firebase-tools deploy
  --only hosting --project partyplay-8 --non-interactive`.
  https://partybot.games and https://partyplay-8.web.app updated. Live Guess the
  Seconds HTML includes viewport/gesture CSS; four routes and bundle bytes match
  local output. entry-77b6645d379a058493eddfa44d2e16a8.js SHA-256:
  7c6b805a0677cfc299334f38d6c826edf2d421bdbee1d6a27c585b42a7933730.
- Verified local backup .backups/playbot-2026-09-28-001115-206.bundle
  (91,825,455 bytes), SHA-256
  c93dd6f8abdf211cce3b550245e5a47df6ef2d1059df02a1dfc266bda8a9eeb6.
  No unresolved release blockers; physical Safari remains unverified.

## 2026-09-28 — first-use guides and direct solo starts

- Recovery checkpoint: checkpoint/2026-09-27-before-start-flow at ae11cea.
  Source tag: release/2026-09-28-start-flow.
- Shared session context auto-advances handoffs exactly once when the session
  contains one player. Multiple players on one device still see handoffs;
  final-result summaries and game-specific rule/target screens are retained.
- Game guides persist acknowledgement per game and account UID in AsyncStorage.
  Guests use local-device/browser history. Subsequent sessions and Play Again
  bypass the guide; Pass & Guess uses the same gate. Storage reads gate mounting
  so clocks cannot start behind a first-use guide. Failed persistence retains
  in-memory acknowledgement and never blocks play. History is local, not synced
  across devices; clearing app/browser storage resets it.
- Web detail page now has a large blue Play Now action for the single-device mode
  (solo or friends). Native mode cards retain choices with 56 px blue play circles
  and 28 px white play icons. Setup Start unlocks web audio synchronously with the
  gesture before solo auto-start; native behavior is unchanged.
- Validation: TypeScript PASS; Jest 43 suites / 306 tests PASS, including stored
  guide reload, account/game isolation, storage failure, replay and solo/final
  handoff behavior. One-off Expo web export and hosting sync PASS.
  Compact match layout/touch/keyboard checks PASS at 320x487, 393x771,
  430x851 and 768x943 with persistent guides.
  Browser verify-start-flow.cjs PASS for prominent Play, first guide, reload
  persistence, solo bypass and multiplayer handoff. Screenshot inspected.
- Existing EAS channel and recent builds inspected. No native/config/dependency
  changes. Expo Go SDK57 remains separate from native binary runtimes. Physical
  iOS/Android visual testing unavailable; no Git push or persistent server.
- Source commit: 38f1abb8fac4bf8fb5ffde6f63986077fbc8ced2.
- Firebase Hosting confirmed release complete using `npx --yes firebase-tools
  deploy --only hosting --project partyplay-8 --non-interactive`.
  https://partybot.games and https://partyplay-8.web.app updated. Four live game
  routes and JavaScript bytes verified against local hosting output:
  entry-b7a0d289125279c20bd38dc5ced30fa7.js, SHA-256
  2fd89a078e0a92dd4c0f2d613d1533eefe3dc7acf279071b12904ad35d84173a.
- EAS confirmed Published with APP_VARIANT=expo-go, branch expo-go-sdk57,
  environment preview, platforms all, runtime exposdk:57.0.0.
  Group 59f177c7-af44-44f3-abd2-1f7eaae39dd5;
  Android 01a0e4ad-d202-7290-a709-29643be1ea67;
  iOS 01a0e4ad-d202-77d9-aa2e-5bff28ab60a6.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/59f177c7-af44-44f3-abd2-1f7eaae39dd5
- Verified .backups/playbot-2026-09-28-000047-098.bundle (91,714,285 bytes),
  SHA-256 b6955ba610143455409b81cbf37f2bf0f467d64c0c2944da6e3da42ef365fa58.
  No unresolved publication blockers; physical device checks and local-only
  guide-history scope remain the limitations noted above.

## 2026-09-27 — shared match game control design

- Recovery checkpoint: checkpoint/2026-09-27-before-game-design at 67aca34.
  Source tag: release/2026-09-27-game-design.
- Rebuilt Color Match and Sound Match matching screens with independent preview,
  controls and primary-action surfaces. Content follows its natural height rather
  than pushing Submit to the screen bottom. Color preview is 88x64 on regular
  phones; compact screens use 52x44. Sound frequency now uses a horizontal slider.
- Shared GameDesign tokens and GameControls components standardize surfaces,
  borders, typography, 44 px slider interaction areas and 48/52 px primary actions.
  Shared activity banner and existing GAME_UI button radius use the same tokens.
  Game-specific board visuals remain intact. Compact rows adapt to available
  height; accessible enlarged text retains the ScrollView escape hatch.
- Stable touch ownership, accessibility values/actions and web keyboard arrows,
  Home/End supported. Sound +/- 1 Hz and preview remain separate controls.
- Validation: npm run typecheck PASS; Jest 43 suites / 302 tests PASS; one-off
  APP_VARIANT=expo-go Expo web export and node sync-web-build.js PASS.
  verify-compact-matches.cjs PASS at 320x487, 393x771, 430x851 and 768x943:
  no scroll needed for Submit, touch drags change values without moving the
  page or exiting, keyboard fine tuning, preview, +/- and submission work.
  Phone screenshots inspected. Physical iOS/Android appearance not directly
  tested; native update uses the shared React Native implementation.
- Existing Expo preview channel/builds inspected. No native dependency/config
  changes. Expo Go SDK57 preview stays separate from installed native runtimes.
  Publication receipts and verified local backup recorded below after completion.
  No Git remote push.
- Initial design publication: Firebase confirmed release complete; live bundle
  entry-5a23a6a47860c3cca1a93435da9fc080.js matches local SHA-256
  86aa754f8a289e25e652f257f68a9c38eaf1d9d08fe03126263270c93c24206a.
  EAS group e39939b2-6bd5-4797-ba06-8029932e5b25 published for SDK57:
  Android 01a0e2c8-2ce8-7e56-aa83-38e153027d43,
  iOS 01a0e2c8-2ce8-7abc-b3f6-4776d03d03c2. EAS marked a298c06 dirty
  because the user's larger-preview follow-up began after native bundle export.
  This initial update is superseded by the clean follow-up below.
- Verified bundle .backups/playbot-2026-09-27-150919-656.bundle (94,856,624 bytes),
  SHA-256 83596afeb8d76ce1c4765194c9397b47935fa6a118115362345e243d99f1f31f.

### Larger color preview follow-up

- User requested a large color area after reviewing the redesign. Replaced the
  small side swatch with a full-width 144 px preview (72 px on compact screens).
  Separate control and action cards retained. Primary blue deepened for 5.29:1
  white-text contrast. Recovery: checkpoint/2026-09-27-before-large-preview;
  source tag: release/2026-09-27-large-color-preview.
- Follow-up validation: TypeScript and web export PASS. Four viewport touch,
  keyboard, preview-size and no-scroll checks rerun PASS; enlarged phone
  screenshot inspected. No behavior/native dependency changes.
- Final source: 32eb2c8eb54c39a2e190992568ad79650e96af08.
  Firebase Hosting confirmed release complete at https://partybot.games and
  https://partyplay-8.web.app. Four live game routes and bundle bytes verified:
  entry-c9ffdd9ded49c3a1f071ebf6acc1e90b.js, SHA-256
  34fcfea051653a999ac5a72a80ca1fbf2f4cd38e259e05cdbc1053c8d7231570.
- EAS confirmed Published with clean source commit, APP_VARIANT=expo-go,
  branch expo-go-sdk57, environment preview, runtime exposdk:57.0.0, both platforms.
  Group c3e19ef2-d417-4af6-bd2e-42a09e3e6f89;
  Android 01a0e2cc-774a-7895-83ad-227ed3b3fe7b;
  iOS 01a0e2cc-774a-7d10-a000-19863834ff30.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/c3e19ef2-d417-4af6-bd2e-42a09e3e6f89
- Verified local bundle .backups/playbot-2026-09-27-151507-138.bundle
  (92,746,965 bytes), SHA-256
  82d92f23f1b0e7fc82a2d557f35a68aa6d7008fd6a1ca92a6d15dd3f2302f5ce.
- The broader browser smoke harness initially read Tools before hydration;
  added an explicit card wait and updated Sound drag direction to horizontal.
  Rerun PASS at 320x568, 393x852, 430x932 and 768x1024 for Tools, Tap in Order,
  Reaction Time, sliders and Exit cancel/confirm. No unresolved release blockers;
  physical-device visual review remains the compatibility caveat above.

## 2026-09-26 — pitch-preserving turtle replay and match control spacing

- Recovery: checkpoint/2026-09-26-before-pitch-spacing at 018a999.
  Source tag: release/2026-09-26-pitch-spacing.
- Replaced sample-clock halving with shared waveform-similarity overlap-add:
  original-rate windows are aligned/crossfaded into exactly twice the frames.
  Native PCM WAV and web AudioBuffer use the same stretcher, then play at 1x.
  Sample rate/pitch remain unchanged. Stereo channels share alignment. Native
  cache filename versioned to avoid replaying older octave-lowered files.
  Web cache invalidates on replacement/Retry. Existing stop/exit guards retained.
- Color Match preview capped at 240x120, slider rows separated by 10 px, with
  at least 20 px before Submit. Sound tuning controls have 24 px before Submit.
  Full-page layout and 44+ px touch targets retained without scrolling.
- Validation: TypeScript PASS; Jest 43 suites / 302 tests PASS. Signal tests at
  110/220/440/880 Hz verify double duration and original pitch rather than its
  lower octave; native WAV sample rate/duration, stereo phase, silence, replay,
  cancellation and Retry covered. Web export PASS.
- Browser: touch controls, measured spacing and visible Submit PASS at 320x487,
  393x771, 430x851, 768x943. Screenshot inspected. Synthetic microphone test:
  original/reverse/slow/natural completion/mimic/result/Stop/Retry PASS. A 60-second
  synthesized clip stretched to 120 seconds in 246 ms on this desktop (not a
  mobile performance claim). No direct physical iOS/Android listening test.
- Existing Expo channel/builds checked; Expo Go SDK57 runtime remains separate
  from installed binaries. No dependency/native config changes; no Git push.
- Source: 70fae23c6c173611d5042ad5fe67e5d902b877d5.
- Firebase Hosting confirmed release complete with `npx --yes firebase-tools
  deploy --only hosting --project partyplay-8 --non-interactive`.
  https://partybot.games and https://partyplay-8.web.app updated; four live game
  routes reference entry-be9d7e8b8aaa54db4f702f7d2577dccd.js. Live/local SHA-256:
  a20e1915805edcf6e3b3424db59a1b75e9ee317bb1eef4d54780a81c15e1186a.
- EAS confirmed Published via APP_VARIANT=expo-go, branch expo-go-sdk57,
  environment preview, platform all, runtime exposdk:57.0.0.
  Group c1fdea73-9cf4-4531-863a-1b04bbfa09cf;
  Android 01a0dafd-d2c1-735b-a754-ac71551e65a6;
  iOS 01a0dafd-d2c1-7cca-ad80-a878d3f7481b.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/c1fdea73-9cf4-4531-863a-1b04bbfa09cf
- Verified complete-history backup:
  .backups/playbot-2026-09-26-025151-466.bundle (94,842,599 bytes), SHA-256
  d8afe156cf7d5685bf0cfda15ac0707b0f612106c840ce56ec7b2e5a704b3bbb.
  Includes source and before/after tags; this later receipt is in local Git.
  Ignored credentials/uncommitted files remain excluded. Git diff whitespace
  and credential/path scans PASS. No publication blockers. Expo Go native Google
  login/purchases remain unavailable; no native binary or backend deployed.


## 2026-09-24 — winding Memory Path, reliable slow replay and compact matching

- Recovery: checkpoint/2026-09-24-before-game-fixes at abe26c3.
  Source tag: release/2026-09-24-game-fixes.
- Memory Path uses bounded randomized backtracking, unique orthogonal cells,
  a maximum two-move straight run and minimum 55% turns (rounded down). Paths
  may touch earlier cells without revisiting them; this removes the old long-
  corridor bias. Full-length fallback handles degenerate/custom grid input.
- Reverse Singing native half-speed replay now writes a cached PCM WAV with
  half the sample clock and unchanged samples/gain. This bypasses native pitch
  correction/time stretching and doubles full-take duration, matching web's
  lower-pitch half-speed behavior. Retry/record/exit cancellation guards cover
  pending preparation. Added an explicit Stop playback control and turtle label.
- Color/Sound Match tuning phase uses available flex layout, no ScrollView.
  Removed lab/studio banners, stepper and redundant explanations. Color swatch
  takes remaining space; sound track measures its actual container. Compact
  round indicator, 44+ px touch targets and visible 48 px Submit remain.
- Validation: TypeScript PASS; Jest 43 suites / 298 tests PASS, including seeded
  winding/length/uniqueness tests through setup maximum lengths, PCM preservation
  and doubled duration, native action flow and Retry during slow preparation.
  Web export PASS. Browser touch checks at 320x487, 393x771, 430x851, 768x943
  (81 px reserved for device chrome): all sliders/Submit fit without scrolling;
  drag, preview, fine tune and submit PASS. Smallest screenshots inspected.
- Existing Expo channel/builds inspected: SDK57 Expo Go branch matches runtime
  exposdk:57.0.0; no native dependency or config change. Native binary runtime is
  separate. Physical iOS/Android playback/appearance not directly tested here.
- Real-browser synthetic microphone test PASS: original, reverse, half-speed
  continues beyond normal duration and ends naturally, mimic, Result, Stop, Retry.
- Source commit: cba2c72251432946dfb82d5590a74543bb8990a5. No remote Git push.
- Firebase Hosting command `npx --yes firebase-tools deploy --only hosting
  --project partyplay-8 --non-interactive` confirmed release complete.
  https://partybot.games and https://partyplay-8.web.app updated. Four live game
  setup routes return current bundle entry-54a66568d2bf70eb64c5c501e5e73323.js;
  live/local SHA-256 matches:
  370ef74e61c27cf43785cb7bc61644093bc115686f3c5c4d4ee8d6cf50a24f4d.
- scripts/backup-local.ps1 created .backups/playbot-2026-09-24-142950-948.bundle
  (94,465,456 bytes); git bundle verify PASS, complete history. SHA-256:
  1857bc03ac04de54df87d1c11fdc794a78ca697823a04a8db6df4e70930e44f8.
  Includes source commit and before/after tags; subsequent release receipt stays
  in local Git. Ignored credentials/uncommitted files are excluded.
- EAS confirmed Published via APP_VARIANT=expo-go, branch expo-go-sdk57,
  environment preview, platform all; runtime exposdk:57.0.0.
  Group: 2ae6d205-41cb-4b8e-9319-1ab6263dd94e.
  Android: 01a0d32f-82ca-78e3-b556-e2be46b111e4.
  iOS: 01a0d32f-82ca-7a76-aebf-97220c4007e2.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/2ae6d205-41cb-4b8e-9319-1ab6263dd94e
  EAS source marker has an asterisk only because this release receipt was being
  written during upload; application source remained unchanged after source commit.
  Expo Go preview retains native-login/purchase limitations; no native build or
  backend deployment. No publication blockers. Credential and whitespace scans PASS.


## 2026-09-22 — restore Whitney Houston challenge and local recovery

- Recovery: checkpoint/2026-09-22-before-whitney-restore at 60862d2.
  Source tag: release/2026-09-22-whitney-restored.
- Restored original 12-second Whitney recording byte-for-byte from 083708f^,
  SHA-256 96d64b877cf3658ef0cbf95db82c2c89d51d26a172ba2e74e5abea6060d6669d.
  Restored Whitney Houston mode labels in setup, tutorial and session. Catalog
  description identifies Whitney Houston Drum Challenge; compact game header
  remains Drum Challenge to fit phones and also serve the Metronome mode.
- Aligned scoring to the original recording's first drum attack at 9.860 seconds
  (previous 9.700-second target preceded it by 160 ms). Asset RMS regression
  verifies the quiet pre-attack and audible attack. Exit cleanup is preserved.
- Added scripts/backup-local.ps1 and LOCAL_RECOVERY.md. Dated Git bundles include
  committed history, branches/tags and SHA-256 checksum; .backups excluded from
  Git and EAS uploads. Ignored credentials and uncommitted work are not included.
- Validation: TypeScript PASS; Jest 41 suites / 290 tests PASS; web export PASS.
  Browser restoration/exit check and publication confirmations recorded below.
  Physical iOS/Android listening not available. No native dependency/config change.
  Existing SDK57 Expo Go channel and latest builds inspected this session; only
  compatible Expo Go preview and Hosting will be published. No remote Git push.
- Source commit: 5838068e6de38bb8836f7d9cbeb14667b4d86d7d.
- Browser PASS: original 12-second recording decodes/plays, confirmed Exit stops
  its active buffer; prior handoff/language/tool checks also pass.
- Firebase Hosting deploy confirmed complete for partyplay-8. Live
  https://partybot.games/game/drum_challenge/setup returns Whitney Houston mode.
  Live original WAV hash matches the restored source. Web bundle SHA-256:
  004eb78244c629ac1a90c5f4c59d2922ba6addbddff7b048ae7efd22967b4c86.
- Offline backup: .backups/playbot-2026-09-22-161713-658.bundle, 92,305,570 bytes;
  git bundle verify confirms complete history, no prerequisites. SHA-256:
  9b7663a2466f5258433229f33455f752c7a02b5720791b9e10e074ac81b2eb3f.
  Includes source commit and both recovery/release tags; this subsequent release
  receipt is in local Git. Backup is local to this disk, not off-machine storage.
- EAS confirmed Published using APP_VARIANT=expo-go, branch expo-go-sdk57,
  environment preview, platform all, runtime exposdk:57.0.0.
  Group d7f06d06-940f-48da-83e9-76ae93a54a7b;
  Android 01a0c945-2c2a-7540-9739-5886e9a0ab50;
  iOS 01a0c945-2c2a-7c06-a18e-34c469498d65.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/d7f06d06-940f-48da-83e9-76ae93a54a7b
  Native installed binaries remain on their separate runtime; Expo Go native
  Google login/purchases remain unavailable. No publication blockers.
- Staged credential/path scan and diff whitespace checks PASS.


## 2026-09-22 — soft tool sounds and one-row Imposter translations

- Recovery: checkpoint/2026-09-22-before-tools-sound-refresh at af461ba.
  Source tag: release/2026-09-22-soft-tools-language-row.
- Replaced all 12 tool WAVs with different CC0 source clips. Soft filtering,
  bounded RMS/peak and lower playback gains reduce harshness. Bottle, dice,
  coin and cards play once per motion; wheel detents are capped at 180 ms and
  fade with progress. No bottle loop or rapid repeated motion samples.
  Sources and reproducible processing are recorded in tools/SOURCES.md.
- Imposter language controls share five equal-width cells without wrapping.
  Measured container width scales gaps, flags and labels; accessible labels and
  minimum 48 px touch height retained. Translation privacy unchanged.
- Validation: TypeScript PASS; Jest 41 suites / 290 tests PASS; web export PASS.
  Browser: all five languages in one row and working translation at 320, 393,
  768 px; full-page handoff regressions and real bottle/dice/wheel WAV playback
  PASS. Small-screen screenshot inspected. No physical iOS/Android listening
  session available; subjective sound quality still needs the owner's phone.
- Existing Expo channel/builds inspected: expo-go-sdk57 points at SDK 57 runtime.
  No native dependency/config changes; publish only Expo Go preview and Hosting.
  Installed native runtime 1.1.1 is separate. Git remote push remains withheld.
- Source commit: 7fcae1183df93624f19c7da7a30950d0016564ae.
- Firebase `npx --yes firebase-tools deploy --only hosting --project partyplay-8
  --non-interactive` confirmed release complete. Live URLs https://partybot.games
  and https://partyplay-8.web.app. Three live routes return HTTP 200 with bundle
  entry-48b2ee909a7b6b2e634027b059951cfd.js; SHA-256
  6144a4894506a1953be1d15aeeb823a1a70db2ea0b033e4d7e90e6142c7dc5f5.
  Live JS and all 12 WAV files match local hashes.
- EAS `APP_VARIANT=expo-go npx eas-cli update --branch expo-go-sdk57
  --environment preview --platform all --non-interactive` confirmed Published;
  runtime exposdk:57.0.0, iOS and Android, 12 new assets uploaded.
  Group: 1b778779-6421-4fcb-b178-7a1915f65ed4.
  Android: 01a0c937-c3f1-79b0-b3e1-f5ad33c61b03.
  iOS: 01a0c937-c3f1-7801-bab8-fc43cc5cebd5.
  Dashboard: https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/1b778779-6421-4fcb-b178-7a1915f65ed4
- Expo Go native login/purchases remain unavailable by design; email login/games
  preview supported. No backend or native binary deployment. Credential scan and
  diff whitespace check PASS. No publication blockers.


## 2026-09-22 — louder singing, recorded tool Foley and full-page handoff

- Recovery: `checkpoint/2026-09-22-before-audio-handoff` at `d4654cf`;
  initial tree clean. Source tag: `release/2026-09-22-audio-handoff`.
- Reverse Singing now measures active 20 ms windows instead of peak-normalizing.
  Robust speech RMS sets fixed linked-channel gain, up to 64x, targeting 0.28 RMS.
  A smooth limiter above 0.75 caps boosted transients below 0.98. A single handling
  bump no longer holds down the entire take. Silence/already-loud audio is retained;
  original and reversed files use the same processing locally. Native playback
  already explicitly leaves recording mode and selects the speaker route.
- All 12 tool cues replaced by edited CC0 recordings: glass bottle on hardwood,
  roulette, dice shake/throw, metal coin, card shuffle/deal for teams, mechanical
  timer tick/bell for hourglass. No musical completion jingle. Sources, licenses,
  input hashes and reproducible edit script are in assets/sounds/tools/SOURCES.md.
  Browser and native now load the identical bundled WAVs. Bottle friction loops
  only during motion, slows/fades with the animation and stops on exit/mute.
  Async web loads cannot play after navigation or cancellation.
- Shared Next Player view fills the available session page, without an inset card;
  large centered player/illustration and a bottom Ready button, scrollable on small
  screens. Imposter removes its handoff side gutter. Header keeps Exit accessible;
  compact Skip text avoids wrapping while its full accessibility label is retained.
- Validation: TypeScript PASS; Jest 41 suites / 286 tests PASS, including quiet
  singing with a loud transient, native/web PCM agreement, recorded WAV checks and
  late-load/loop cleanup. Web export PASS (91 routes). Browser checks: full-width/
  height handoff in Color Match and Imposter at 320x568, 393x852 and 768x1024;
  actual recorded bottle/dice/wheel buffer playback PASS. Screenshots inspected.
  Final `git diff --check` and private-credential scan PASS.
- Source: `506715b062a7101636fd6369b4a6739e71dc26a7`. EAS confirmed Published via
  `APP_VARIANT=expo-go npx eas-cli update --branch expo-go-sdk57 --environment
  preview --platform all --non-interactive` with the release message; runtime
  `exposdk:57.0.0`, Android and iOS. Group `67c9b78a-7c9f-4c8e-a45a-e42873efa9b0`;
  iOS `01a0c914-50ff-76fd-9033-3c66975ad40c`;
  Android `01a0c914-50ff-7b52-8cdb-8d6ca8d9383e`. 12 new assets uploaded.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/67c9b78a-7c9f-4c8e-a45a-e42873efa9b0
- Hosting confirmed Deploy complete after one-off Expo web export,
  `node sync-web-build.js`, and `npx --yes firebase-tools deploy --only hosting
  --project partyplay-8 --non-interactive`. Live https://partybot.games and
  https://partyplay-8.web.app. /tools, /game/reverse_singing/setup and
  /game/imposter/setup return HTTPS 200 with the current entry bundle.
  `entry-3bcc53da0b00d35dfb0467f9a4b60e78.js` live SHA-256 equals local:
  `d81f63cc3ce69b4c36f6ddbd58175a24b96d5292dc52a05d1f2287fa548e7894`.
  All 12 live recorded tool WAVs also match local SHA-256, ruling out stale assets.
  Final tag: `checkpoint/2026-09-22-audio-handoff-published`.
- Existing Expo Go channel inspected: expo-go-sdk57 / exposdk:57.0.0; recent iOS
  build history inspected. Native dependencies/config unchanged. Publish only
  matching Expo Go preview plus Firebase Hosting partyplay-8; no native binary,
  backend deployment, production OTA or Git push.
- Limits: hardware loudness and native screen appearance are not certified by
  browser/mocked tests. Newly captured takes receive the new loudness processing.
  Expo Go native Google sign-in and real purchases remain unavailable. Rollback
  requires republishing the checkpoint separately to Hosting and Expo Go.

## 2026-09-21 — device layout, gesture ownership and recording loudness

- Recovery: `checkpoint/2026-09-21-before-device-fixes` at `83d5b80`;
  initial worktree clean. Source tag: `release/2026-09-21-device-fixes`.
- Disable native swipe-back globally and consume Android Back during games;
  web session removal is guarded. Explicit Exit retains confirmation.
  Color/Sound Match sliders own the touch until release, use stable page deltas,
  and suspend parent scrolling. Match phases reset their scroll position.
- Tap in Order uses explicit rows and integer cell sizes, preserving 6x6 on iOS.
  Tools cards have bounded, font-aware heights instead of unconstrained flex growth.
  Reaction Time instructions are centered/inset. Imposter translations follow the
  secret word within its card; handoff art retains only the between-hands arrow.
- Native audio cleanup pauses before player removal. Drum Challenge disposes late
  preloads and pending attempts on Exit. Sound Match rejects stale tone loads.
- Reverse Singing normalizes captured PCM on native and decoded samples on web
  before creating original/reversed WAVs. Shared peak gain up to 16x (~24 dB),
  0.92 peak target; already loud audio and near silence remain unchanged. Stereo
  balance, sample rate, duration and reverse order are preserved. No new native module.
- Checks: TypeScript PASS; Jest 40 suites / 283 tests PASS; native Drum lifecycle
  tests separately PASS after correcting the test platform to iOS; diff check PASS.
  Web export PASS (91 routes). Static browser checks across 78 route/viewport
  combinations and Memory Grid 6x6 at three sizes PASS. Touch regression checks
  cover Tools, Tap in Order, Reaction Time, Color/Sound sliders and confirmed Exit
  at 320x568, 393x852, 430x932 and 768x1024. No persistent development server.
- EAS channels/builds inspected: Expo Go branch/channel `expo-go-sdk57` uses
  `exposdk:57.0.0`; latest native iOS simulator is 1.1.1, Android binary 1.1.0.
  Publish only Expo Go with APP_VARIANT=expo-go and environment preview, plus
  Firebase Hosting project partyplay-8.
- Source commit: `e26f364e24149dbe6f7aa7a2370d312578ee1995`.
  EAS confirmed Published for both platforms via `APP_VARIANT=expo-go npx eas-cli
  update --branch expo-go-sdk57 --environment preview --platform all --non-interactive`
  with the release message. Update group: `ef23acce-69e2-4f81-a61b-4dd06e723e0a`;
  iOS: `01a0c5c1-fdfe-75ef-8e88-d33b39216afb`;
  Android: `01a0c5c1-fdfe-799e-a63a-b9b34a8c58cf`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/ef23acce-69e2-4f81-a61b-4dd06e723e0a
- Final web export and `node sync-web-build.js` PASS. Firebase confirmed Deploy
  complete via `npx --yes firebase-tools deploy --only hosting --project partyplay-8
  --non-interactive`. Live: https://partybot.games and https://partyplay-8.web.app.
  HTTPS 200 and current bundle verified on /tools, /game/tap_in_order/setup and
  /game/reverse_singing/setup. Live bundle `entry-7e820ce5cb0926711e1c8f9c9e66691b.js`
  matches local SHA-256 `fe101ce9e8a191e349ce29afb46d59c9679cd0ffb44638c06dba16e60bfcaec8`.
  Final record tag: `checkpoint/2026-09-21-device-fixes-published`.
- Limits: browser emulation and mocked native audio tests do not certify real
  iOS/Android hardware appearance, gesture behavior or microphone/speaker loudness.
  Expo Go native Google login and purchases remain unavailable. No native build,
  production OTA, backend deploy or Git push. Rollback needs separate republishing.

## 2026-09-20 — mobile layout and tools refinement

- Recovery: `checkpoint/2026-09-20-before-mobile-layout` at `e7ee756`;
  starting worktree clean. Source tag: `release/2026-09-20-mobile-layout`.
- Floating tabs and game sessions respect Android/iOS bottom and lateral safe
  areas. Session header uses balanced action slots and a two-line title.
- Tools use adaptive two/three-column cards with descriptions and shared glass
  styling. Glass honors iOS Reduce Transparency. Tool headers have no separator;
  dice, coin, hourglass and bottle can scroll on short screens. Compact dice,
  coin and timer art keeps controls reachable. Wheel includes bottom safe area.
- Memory Grid measures its actual arena, preserves the configured column count
  and fits 6x6 boards on narrow phones in both single-device/multiplayer layouts.
  Color Trap targets stay inside the measured arena; its ready screen scrolls.
- Checks: `npm run typecheck` PASS; Jest `--runInBand --silent`: 37 suites,
  273 tests PASS; `git diff --check` PASS. `APP_VARIANT=expo-go npx expo export
  --platform web` PASS (91 routes). Headless request-intercepted static-export
  checks: 78 route/viewport combinations PASS (all 16 game setup screens,
  main screens, six tools; 320x568, 390x844, 768x1024). Memory Grid 6x6 gameplay
  separately PASS at all three sizes; screenshots inspected. No local server.
- Existing EAS channels/builds inspected. Expo Go channel/branch `expo-go-sdk57`
  uses `exposdk:57.0.0`; preview's latest iOS simulator is 1.1.1, Android binary
  is 1.1.0. Publish this batch only to the separate Expo Go branch with preview
  environment. No native dependencies/config changed; native module guards kept.
- Source: `a810dcc52c7983c7cfc40701e9c5f413b9ea8dc9`. EAS confirmed
  `Published!` for branch `expo-go-sdk57`, runtime `exposdk:57.0.0`, iOS and
  Android, using `APP_VARIANT=expo-go npx eas-cli update --branch expo-go-sdk57
  --environment preview --platform all --non-interactive` (with release message).
  Native Hermes exports and asset upload PASS. Group:
  `7fa61780-9a95-4b7e-9499-c68d83e08f7c`; iOS:
  `01a0bea4-c8d8-701f-b16f-207d836d586f`; Android:
  `01a0bea4-c8d8-7a59-abb5-1a5596855b15`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/7fa61780-9a95-4b7e-9499-c68d83e08f7c
  Final tag: `checkpoint/2026-09-20-mobile-layout-published`.
  No Hosting/backend deployment, native binary, production OTA or Git push.
  Rollback requires republishing the recovery source to the same Expo Go branch;
  a Git revert alone does not roll back EAS.
- Limits: browser checks are not physical-device iOS/Android visual QA. Native
  blur, Dynamic Type, keyboard and device gesture bars still need device review.
  Styling follows available Apple materials guidance, not an iOS 28 SDK claim.
  Expo Go does not support the project's native Google login or real purchases.

## 2026-09-08 — recover interrupted invite rewards

- Recovery: `checkpoint/2026-09-08-before-invite-recovery` at `5fe3130`.
- `redeemInvite` uses per-user receipt transactions: invitee credit/reservation,
  inviter credit/statistics/deduplication, then completion. Same-code retries
  resume the saved binding without duplicating either credit. Public code changes
  do not redirect a pending reward. Missing inviters are not recreated.
- Legacy claims without receipt evidence are rejected instead of recredited.
  Retries are caller initiated and retain the five-per-hour limit; deleted-account
  and ambiguous historical payouts require support review. No reconciliation job.
- Four baseline failures reproduced the previous broken retry behavior. Final
  isolated RTDB/backend + Firestore tests: 75/75 PASS, including lost acknowledgement
  before/after both payout stages, concurrent retries, receipt permissions and
  corrupt-record rejection. `git diff --check` PASS.
- Only `redeemInvite` needs deployment. Client change is a comment correction;
  no mobile bundle/native config, rules or Hosting change is needed. No Git push.
- Source: `1e4b038`. Firebase confirmed a successful update of
  `redeemInvite(us-central1)` on Node 22 and overall deployment completion using
  `firebase deploy --project partyplay-8 --only functions:redeemInvite`.
  Verified checkpoint: `checkpoint/2026-09-08-invite-recovery-published`.
  Isolated test emulators were stopped after verification. Rolling back to the
  pre-recovery function would block retries of pending receipts until this
  implementation is republished; Git revert alone does not roll back Firebase.

## 2026-09-08 — server input and purchase validation

- Recovery: `checkpoint/2026-09-08-before-server-validation` at `6b42b6b`.
- Hardened `redeemInvite` code/registry validation, `recordHostMigration` current
  host/member authorization, and `syncRevenueCat` schema/entitlement validation.
  Valid subscription grace periods remain usable; historical product keys and
  incomplete responses do not grant lifetime access. Unknown inherited object
  names are not star products. No client/native configuration change.
- Baseline: seven new regression failures; fixed suite: 63/63 PASS (61 backend
  and RTDB, 2 Firestore), including all callable auth boundaries and concurrent
  daily reward claims. `git diff --check` PASS. Verified isolated test processes
  stopped; no persistent app server started.
- Scope/limits: SECURITY_AUDIT.md. App Check, multi-account abuse, real StoreKit
  testing, cross-account receipt handling and retry-safe multi-user invite credits
  remain open. No Git push, mobile update or App Store submission in this batch.
- Source commit: `8b856fe`. Initial deployment stopped while listing cloud
  functions; a subsequent diagnostic read confirmed successful IAM and Functions
  API responses (HTTP 200). Retried only the same three affected targets.
- Firebase confirmed successful updates for `recordHostMigration(us-central1)`,
  `redeemInvite(us-central1)` and `syncRevenueCat(us-central1)` and overall deploy
  completion. No other functions, rules, Hosting content or native runtime changed.
  Verified checkpoint: `checkpoint/2026-09-08-server-validation-published`.

## 2026-09-08 — security hardening

- Recovery: `checkpoint/2026-09-08-before-security-hardening` at `0a98015`.
- Closed RTDB destructive account/financial-marker deletion, private profile
  reads, forged friendship acceptance, event overwrites and backend target-path
  injection. Profile sync merges only profile fields; friends use scoped reads
  and atomic request-linked acceptance. Firestore preserves server fields.
- Admin source verifies same-origin/recent login and current admin claims.
  Static Hosting does not deploy this Next server; no admin-server deployment claim.
- Compatible dependency updates: backend production 11 moderate / full tree 14
  moderate; admin 8 moderate. Both zero critical/high. Node runtime updated to 22.
- Tests: eight new regressions reproduced old failures; fixed RTDB/backend 37 PASS;
  Firestore 2 PASS; app 36 suites/263 PASS; app/admin TypeScript PASS; Next build
  PASS. Isolated Firestore emulator stopped after testing; the pre-existing RTDB
  test emulator was reused and left under its original owner's control.
- Final reproducible isolated run using `firebase.security.json`: 39/39 tests
  PASS across RTDB/backend and Firestore; CLI confirmed both emulators stopped.
  Web-only Expo export and sync PASS.
- Firebase confirmed deletion of retired `generateCard(us-central1)` to complete
  the authorized AI removal. Deployment and update confirmations follow below.
- Source commit: `52a5488`. Firebase confirmed Hosting, RTDB rules, Firestore rules
  and each of the twelve explicitly selected existing functions deployed. Final
  inventory shows all twelve on nodejs22 and no generateCard endpoint.
  Live site https://partybot.games and its standard Apple association endpoint
  return HTTP 200; unauthenticated RTDB users read and blockUser call return 401.
- Expo confirmed preview update group `d1e0336b-f24a-4a7e-a8ca-8a6842572320`,
  runtime 1.1.1, iOS `01a0802b-6c7b-7561-bf62-302154947ccc` and Android
  `01a0802b-6c7b-766c-866e-90577e90030e`, source `52a5488`:
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/d1e0336b-f24a-4a7e-a8ca-8a6842572320
  No update was sent to incompatible runtime 1.1.0 or the production channel.
- Expo confirmed the separate Expo Go SDK57 update group
  `0e0ffd69-7b7c-4661-84f5-48ab57bd750f`, runtime `exposdk:57.0.0`, iOS
  `01a0802e-0317-7310-8001-4c8aaca180e7`, Android
  `01a0802e-0317-7da7-85d8-c5735f61c91f`:
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/0e0ffd69-7b7c-4661-84f5-48ab57bd750f
  Application source is `52a5488`; only IOS_AUDIT.md and this release record were
  modified while publishing (EAS marked the worktree dirty). Native module guards
  remain intact. Final verification tag: `checkpoint/2026-09-08-security-published`.
- Remaining risks and compatibility: SECURITY_AUDIT.md. No penetration-test,
  DDoS-resilience, App Check enforcement, clean-lint or App Store approval claim.
  No Git push; no signed TestFlight submission.

## 2026-09-08 — iOS source cleanup and release audit

- Recovery: `checkpoint/2026-09-08-before-ios-cleanup`; verified source tag:
  `checkpoint/2026-09-08-ios-cleanup-verified`. Owner explicitly approved deleting
  the six historical coordination documents and correcting legacy tool names in
  workflow instructions after automatic review initially rejected the broad cleanup.
  Existing workflow/publishing safeguards and Git history were preserved.
- Removed obsolete editor/generation metadata, unused source components/helpers,
  broken maintenance scripts, unused native Picker/WebView and stale generated
  build metadata. Updated developer docs to actual SDK57/Firebase architecture.
- Repaired conditional Hook ordering, absent-SDK purchase/restore handling,
  restore feedback, subscription-deletion notice, native link routing and Apple
  domain association. Corrected legal pages' outdated features/data descriptions.
- Scoped backend fix: deleteAccount now recursively removes the Firestore subtree
  and propagates data-deletion failures before removing authentication.
- Replaced unverified commercial audio with a locally generated original Music
  Drop cue, retaining 9700ms timing and existing saved mode IDs.
- Native dependency removal requires runtime/version 1.1.1 and new binaries.
  No incompatible OTA is sent to 1.1.0 or Expo Go. Added an iOS simulator build
  profile for native compilation checks without Apple signing credentials.
- Checks: TypeScript PASS; app Jest 36 suites/263 tests PASS; backend emulator
  tests 26 PASS; Expo Doctor 21/21 PASS; iOS/Android/web exports PASS;
  git diff --check PASS. Web-only export synced to website/public.
- Compatible dependency fixes: critical/high npm findings reduced to zero;
  17 moderate findings remain. Source ESLint: 101 errors/256 warnings remain,
  principally React Compiler patterns; no clean-lint or App Store approval claim.
- Full findings and unresolved signing, purchases, store metadata, rights and
  physical-device checks: IOS_AUDIT.md. Outcomes of deployments/build requests
  are recorded below only after service confirmation. No Git push.
- Source cleanup commit: `083708f`. Firebase confirmed deployment of Hosting and
  only `deleteAccount(us-central1)`; https://partybot.games/privacy returns the
  corrected Firebase description and no retired studio claim.
- First iOS simulator build `0ab4c8ef-405a-4a9d-b86a-92973a10337f` FAILED during
  CocoaPods installation: AppCheckCore requires module maps from GoogleUtilities
  and RecaptchaInterop. Added SDK-compatible expo-build-properties with targeted
  modular_headers for those two pods; introspection verifies apple.extraPods.
  Windows prebuild does not generate iOS projects; cloud compilation is required.
- Live association check found Firebase's automatic empty response took priority
  over the rewrite at /.well-known/apple-app-site-association. Added a static file
  at that exact path and allowed it through Hosting's ignore rules. Root association
  already returned the correct app ID. Final endpoint verification follows below.
- Native configuration/static association fix: `a969b1d`. Firebase confirmed the
  subsequent Hosting-only release at https://partybot.games. The exact standard
  endpoint https://partybot.games/.well-known/apple-app-site-association returned
  HTTP 200, application/json and app ID `9R9TPVS9UL.com.partybot` after deployment.
  Apple device-side association caching is not certified by this HTTP check.
- Post-plugin Expo Doctor: 21/21 PASS. RevenueCat's third-party bundled SDK retains
  internal legacy sandbox identifiers; application-owned references are removed.
- EAS confirmed FINISHED for iOS simulator build
  `a8fb65ac-1aa5-4750-8243-038b7e31306e`, source `a969b1d`, runtime/version 1.1.1:
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/a8fb65ac-1aa5-4750-8243-038b7e31306e
  Native compilation now passes. No signed device build, TestFlight submission,
  OTA update or simulator playthrough was performed. Apple authentication,
  App Store Connect terms, purchase setup and physical-device checks remain open.
- Firebase deployment warned that the existing Node.js 20 functions runtime is
  deprecated and scheduled for decommissioning on October 30, 2026. Runtime
  migration remains a separate backend validation/release requirement.

## 2026-09-08 — iOS TestFlight preparation

- Recovery tag: `checkpoint/2026-09-08-before-ios-setup`; prepared source tag:
  `checkpoint/2026-09-08-ios-testflight-prepared`.
- Verified Apple Developer membership for DIGIGET LTD, team `9R9TPVS9UL`, with
  renewal September 8, 2027. Set that Apple team in Expo config.
- Added a store-distribution `testflight` profile with a physical-device binary,
  auto-increment and preview environment/channel. Production credential guards
  remain intact. The profile intentionally does not certify purchases.
- EAS history: existing iOS builds are old SDK54 simulator artifacts, not a signed
  SDK57 physical-device build. No old artifact was submitted or updated.
- Checks: TypeScript PASS; profile/team assertions PASS; Expo config introspection
  PASS (Apple Sign-In and Google URL scheme present, native appVersion runtime);
  iOS export PASS to ignored `.expo/ios-readiness-export`; targeted Jest PASS,
  3 suites / 8 tests. Firebase plist bundle/project match current app config.
- Signing command `eas credentials:configure-build --platform ios --profile testflight`
  reached the Apple password prompt for the account holder. Canceled without
  entering/storing a password; the owner must authenticate directly in a terminal.
- App Store Connect Apps page is blocked by its first-use Terms of Service.
  Requested explicit owner approval before acceptance; no terms were accepted.
- RevenueCat App Store provider remains incomplete and requests an in-app purchase
  key/issuer. No signing keys, service secrets or local environment files committed.
- Detailed continuation and outstanding device/store checks: `IOS_RELEASE.md`.
  No new iOS build ID, TestFlight submission, OTA, Firebase deployment or Git push.
  Account confirmation is not App Review approval. Existing lint blockers remain.

## 2026-09-07 — Installed Android audit build and final display fixes

- Resource collision fix: `7b7461a`. UI recovery tag:
  `checkpoint/2026-09-07-before-android-ui-fix`. Final UI source is recorded by
  tag `checkpoint/2026-09-07-android-ui-verified`.
- Set light status-bar icons consistently on dark screens, verified on the
  installed Hourglass screen. Removed the single-line constraint that clipped
  onboarding subtitles. These are compatible JavaScript changes for runtime 1.1.0.
- Final checks: `npm run typecheck` PASS; `npx jest --runInBand --silent` PASS
  (34 suites, 252 tests); `git diff --check` PASS. Baseline lint failures above remain.
- Native `:app:assembleRelease -PreactNativeArchitectures=x86_64` PASS; final
  incremental build completed in 2m08s, 952 tasks. Cache and temporary files now
  reside at `D:\pb-gradle-20260907`; preserved/recreated generated CMake caches
  after Windows Ninja rejected the earlier long cache path.
- Installed `expo/android/app/build/outputs/apk/release/app-release.apk` with
  `adb install -r`: Success. SHA256:
  `96EE82ED7FC55F871AE1F3C5EE5CA7663A614625EF88256504C7864A11C338FA`.
  Local debug signing, embedded release JS, version 1.1.0/code 1, x86_64 only;
  this APK is for emulator validation, not ARM phone distribution.
- Original Pixel_7 retained. Its data partition lacked install space. Created
  Pixel_7_PlayBot_Audit at `D:\pb-avd-20260907`, Android 17 / 16KB pages,
  12GB data, SwiftShader, 4GB RAM. At 2GB RAM Android lowmemorykiller terminated
  foreground processes including the app; 2GB-device compatibility is unresolved.
  The new emulator remains open with the app; no persistent Metro server.
- Native smoke checks: onboarding and guest catalog; Memory Grid setup, tile
  flips/move counter and confirmed exit; tools grid; bottle/hourglass images;
  30-second countdown; restart to catalog with Wi-Fi/mobile data disabled after
  onboarding. Restored network afterwards. No crash-buffer entries in the 4GB run.
  These checks do not certify every game, first-install offline behavior, real
  Google login, microphone, purchases, multi-phone play or physical ARM hardware.
- Replacement cloud preview build (source `7b7461a`):
  `d5f6f57b-a73a-4ec2-861e-04911080adb3`, last confirmed IN_QUEUE.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/d5f6f57b-a73a-4ec2-861e-04911080adb3
  No cloud build success is claimed. No Firebase deployment or Git push.
- EAS confirmed final Android preview OTA, runtime 1.1.0, source `bc4dbec`:
  group `2a7a66de-0d1e-46ce-88c5-0fd0ee6232ae`, Android update
  `01a07c6d-d1d2-7bba-bd5c-b6fb0837f328`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/2a7a66de-0d1e-46ce-88c5-0fd0ee6232ae
  Neither runtime 1.0.1 nor Expo Go was targeted. Onboarding deep-link attempts
  returned to the catalog, so the final subtitle change lacks a fresh visual
  recheck. Final Android screenshot confirms readable status icons and bottom
  navigation; host-window foreground activation was blocked by Windows access
  denial at the end of the session. The emulator process remains running.

## 2026-09-07 — Android emulator and native audit

- Recovery checkpoint: `50083d4`, tag `checkpoint/2026-09-07-android-audit`.
  Preserved the existing production credential guard and its tests after reviewing
  the diff; no local credentials or generated native files were committed.
- Started Pixel_7 with a cold boot after its saved snapshot failed with WHPX.
  ADB reports boot complete, Android 17, x86_64, 16384-byte pages. The emulator is
  left open at the owner's request. No Metro/Expo development server was started.
- Existing local APK/native project is stale (version 1.0.0); it is not evidence
  of SDK57 compatibility. EAS history confirms the SDK57 production build was
  canceled and the completed preview binary is SDK54/runtime 1.0.1.
- Requested SDK57 Android preview APK with existing EAS signing credentials:
  `13856da0-981b-421f-ae91-4f7eddd6be12`, version/runtime 1.1.0, versionCode 2.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/13856da0-981b-421f-ae91-4f7eddd6be12
  Status at this entry: IN_QUEUE, not installed or certified.
- Corrected Android purchase screens to reference Google Play instead of Apple ID.
  Purchase detail now shows an unavailable offer instead of an indefinite loading
  spinner when no request is running. Moved package selection before the web return
  to preserve unconditional hook ordering.
- Checks: `npm run typecheck` PASS; `npx jest --runInBand --silent` PASS,
  34 suites / 251 tests; `npx expo-doctor` PASS, 21/21; `git diff --check` PASS.
  `expo config --type introspect` confirms native appVersion runtime and removal
  of both external storage permissions. `npm run lint` FAIL: baseline 229 errors,
  258 warnings. Includes React Compiler diagnostics, platform-conditional hooks,
  missing Jest globals and an AudioStream namespace false positive (the installed
  SDK declares the native AudioStream member). Lint is not certified clean.
- Outstanding: install/playthrough of the new binary after EAS completes;
  native login, microphone, background/resume, offline restart and purchases.
  Production remains blocked by unverified public RevenueCat SDK configuration;
  preview safely strips those unverified keys and cannot certify real purchases.
  No Play Store submission, Firebase deployment or remote Git push in this batch.
  Publication and installation outcomes are recorded below only after confirmation.
- Source fix commit: `117c9b62fc4a6880d5dda7d7705a4a06aa1d1490`, tag
  `checkpoint/2026-09-07-android-purchase-fix`. EAS confirmed Android-only update
  on preview/runtime 1.1.0: group `c25639f3-db65-4daa-9ac0-fd7dff4cd8f4`,
  update `01a07c40-2978-737b-bc20-05d67adb5a45`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/c25639f3-db65-4daa-9ac0-fd7dff4cd8f4
  Old runtime 1.0.1 and Expo Go are not targeted.
- Owner's screenshot exposed an AVD display-layout issue: Pixel_7 had an extra
  2160x3840 display configured, pushing the phone down inside the host window.
  Backed up its config.ini, removed display 1 using `adb emu multidisplay del 1`,
  and removed the persisted `hw.display1.*` settings. ADB now lists only the
  1080x2400 built-in display. Windows Computer Use screenshot verifies the entire
  phone fits normally, including its bottom gesture bar, with no extra black area.
- Prepared local native release build for emulator testing using SDK57 prebuild,
  JDK17 and Gradle9.3.1, x86_64 only, with embedded JavaScript and local debug
  signing. Old generated native project preserved in ignored
  `expo/.expo/android-audit-backup-20260907`. This is separate from cloud signing.
- Local build exhausted C: and corrupted Gradle's class-analysis cache. Moved the
  newly created Gradle9.3.1 cache/distribution to ignored
  `expo/.expo/android-audit-gradle` on D:, preserved the corrupt cache as a backup,
  and redirected this build's GRADLE_USER_HOME/TEMP/TMP there. C: recovered about
  6GB free. Existing credentials and unrelated user files were retained.
- Real Android resource merging then failed because bottle.png/bottle.webp and
  hourglass.png/hourglass.webp map to identical drawable resource IDs. Renamed
  gameplay WebP assets to bottle-scene.webp and hourglass-scene.webp and updated
  their imports, preserving their bytes. Added a regression check for collisions
  among tool images actually referenced by application components/routes.
  Existing unused source images are not treated as bundled resources.
- Recovery tag before resource repair:
  `checkpoint/2026-09-07-before-android-resource-fix`. The queued cloud build
  `13856da0-981b-421f-ae91-4f7eddd6be12` was canceled with EAS confirmation because
  its source contains this reproducible native build failure. It is not a release.

## 2026-09-07 — Clearer relationship discussions and Persian copy review

- Before tag: `checkpoint/discussion-copy-before-2026-09-07`.
- Replaced six vague/generated discussion lenses across all 672 relationship cards
  with direct questions tied to the presented situation: concrete compromise,
  fair versus excessive expectations, clear communication before a decision,
  shared boundaries, missing context before judgment, and consequences if the
  conflict remains unchanged. Removed the ambiguous "open a useful conversation"
  wording called out by the owner.
- Re-authored each replacement question in fa/tr/de/fr/ar rather than passing it
  through the local translation model. Preserved the reviewed Persian copy for all
  112 new relationship scenarios. A full-catalog scan and deterministic sample
  review found and corrected additional broken Persian phrases (download/archive
  artifacts, untranslated English, and mistranslated props/actions). The correction
  bank now contains 224 reviewed source units. Other legacy machine-assisted text
  remains marked as translation preview and may still require editorial review.
- Catalog remains exactly 2888 cards; IDs and saved/favorite compatibility remain
  unchanged. TypeScript passed; 32 Jest suites / 244 tests passed. Offline Chromium
  at 320/390/430/1280px confirmed exact language lookup, Next/Previous and drag
  navigation, exhausted-deck return, >=44px controls, and no overflow, page errors,
  or external requests.
- Publication outcomes, source commit, final checkpoint, Firebase bundle and EAS
  update IDs are recorded after service confirmation below.
- Source commit: `d4d9b90c5c1526f0b3fcc9587d7bc39dc07e459b`.
  Firebase Hosting `partyplay-8` confirmed 334-file release. Live
  https://partybot.games uses `entry-2bd52b59854ed9143aad0859bf4560cf.js`;
  post-deploy Chromium repeated exact translation/navigation checks successfully.
- EAS confirmed SDK 57 Expo Go update for Android and iOS on `expo-go-sdk57`,
  runtime `exposdk:57.0.0`: group `b4097a68-9a89-426b-a57a-e3aec0a43d34`,
  Android `01a07bd0-d57d-7587-ab38-192658ec84c8`,
  iOS `01a07bd0-d57d-715e-aa2f-82cacc7c9716`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/b4097a68-9a89-426b-a57a-e3aec0a43d34
  Publication is confirmed; receipt on a physical device was not available.
- Final tag: `checkpoint/discussion-copy-reviewed-2026-09-07`. Full-history
  `playbot-discussion-copy-reviewed-2026-09-07.bundle` verified in the audit
  workspace. No remote Git push. Cloud rollback requires revert plus republish.

## 2026-09-07 — Bidirectional cards and bundled five-language preview

- Before tag: checkpoint/cards-navigation-languages-before-2026-09-07 at 131c8f3.
  Final checkpoint: checkpoint/cards-offline-2026-09-07 (after service confirmation).
- Built-in catalog: exactly 2888 cards; Talk 1609. Added 112 original adult
  relationship/social scenarios with six discussion questions each (672 cards).
  Existing card IDs retained. Random opener avoidance and saved/favorite state
  retained. Swipe left/Next advances; right/Previous returns to the same deck ID,
  including returning from the exhausted deck; first-card Previous is disabled.
- Five bundled translations for each built-in card: fa/tr/de/fr/ar. No runtime
  translation network request, cloud API, new dependency or billable service.
  Private custom prompts are not translated or uploaded. A previously loaded
  app is required; this does not introduce full offline website installation.
- Translation quality: local machine-assisted drafts, not fully proofread.
  All 112 new Persian scenarios and six questions were authored/reviewed, and
  sampled mistranslations corrected (136 source units with corrections). The UI
  explicitly labels translations as preview; remaining idioms may need editing.
  Provenance/reassembly: expo/src/content/CARD_TRANSLATIONS.md. Weights, model
  runtime, temporary caches and Python environment are outside the repository.
- Verification: TypeScript passed; 32 suites/242 tests passed, plus one added
  watermark hit-layer regression test passed (243 total). 91 web routes exported.
  Headless Chromium at 320/390/430/1280px: Next/Previous identity, all five exact
  language lookups through navigation, exhausted-deck return, touch targets >=44px,
  no horizontal overflow or JS errors. Offline test fixture blocked all external
  requests; observed external requests: 0. No physical iOS/Android device test.
  Fixed decorative watermark intercepting French/Arabic touches; added missing
  Previous and unselected-Favorite icon mappings. Long bilingual text scrolls
  inside the card without hiding navigation or language controls.
- Web build synchronized: entry-64dccf316c010df21e2100d5f8e364b9.js.
  Publication results recorded below after confirmation. No backend deployment.
  Expo Go remains isolated on expo-go-sdk57 / exposdk:57.0.0; old SDK54 native
  binaries are not OTA-compatible. No standalone build/signing changes.
- Publication confirmed: source commit 75d594b9fc7a2429d1c913ecae5bda30e69e9a93;
  Firebase Hosting partyplay-8 released 334 files successfully. Live site
  https://partybot.games references entry-64dccf316c010df21e2100d5f8e364b9.js.
  Live Chromium checks repeated all five exact translations and navigation with
  the network switched offline after page load, including left/right drags.
- EAS confirmed Android/iOS Expo Go update on expo-go-sdk57, exposdk:57.0.0:
  group 2b869351-adad-4cc5-8036-65a4b598d46d;
  Android 01a07bb4-56e1-779e-9066-dcade4c3de96;
  iOS 01a07bb4-56e1-71a2-88bc-0d7e7edf86b8.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/2b869351-adad-4cc5-8036-65a4b598d46d
  Publication is confirmed, physical-device receipt is not tested. EAS's separate
  web export was not synchronized over the verified Firebase build.
- Recovery: local final checkpoint and full-history bundle in the audit workspace
  (playbot-cards-offline-2026-09-07.bundle); no remote Git push. Revert and republish
  for cloud rollback, retaining newer local changes.

## 2026-09-07 — Transparent tool pictures and compact 3-by-2 mobile grid

- Source commits: b2897ce (artwork/drum), fe5bf38 (fluid widths), 8838667
  (final requested 3-by-2 grid, no visible subtitles, synced web output).
- Before tag: checkpoint/tool-images-mobile-before-2026-09-07.
  Final tag: checkpoint/tool-images-mobile-2026-09-07.
- Six built-in imagegen picture icons, locally cut out with explicit owner approval;
  true RGBA 256px assets under expo/assets/images/tools. Prompt set in its README.
  No API fallback or new native dependency. PNGs are vector-style, not SVGs.
- Tools: 68px images, 130px minimum card height, fixed three columns/two rows,
  percentage widths and natural height on native/web; removed subtitle text.
  Long titles wrap at narrow widths. Card-category heading can shrink/wrap.
- Catalog Drum Challenge now uses a dedicated monochrome SVG matching other
  game icons. The larger gameplay illustration is intentionally unchanged.
- Checks: TypeScript passed; Jest 30 suites/237 tests passed; 91 web routes exported.
  Live tool screenshots inspected at 320/360/390/430/768/1280px: all six images
  loaded, exactly 3x2 cards, no overlap or horizontal overflow. At 320/360px the
  Team Splitter title wraps and the second row grows to 148px for readability.
  Mobile browser smoke: home, Tools and all 16 game setup routes returned 200,
  no JS page errors or horizontal overflow. This is not a complete playthrough.
- Firebase Hosting partyplay-8 confirmed final deployment at https://partybot.games.
  Final web entry: entry-819c3a85b043b972d8f917d8e1d60fef.js.
- EAS confirmed final Expo Go publish for both platforms, runtime exposdk:57.0.0:
  group 017ec7b0-d770-4714-9ce9-982f428d8fa0;
  Android 01a07b84-8bae-7362-b3d0-ba737fd85f83;
  iOS 01a07b84-8bae-70a8-a3c1-53797da35a39.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/017ec7b0-d770-4714-9ce9-982f428d8fa0
  Earlier in-progress update attempts were interrupted to incorporate the owner's
  subsequent layout requests; the final confirmed group above is authoritative.
- Compatibility: native build history still contains SDK54 builds, not proof of
  SDK57 binary compatibility. Expo Go updates use exposdk:57.0.0 separately.
  No physical iOS/Android device test was available; signing/device input is
  still required for a new standalone iOS binary. Do not claim old installed
  SDK54 apps receive this OTA. Existing audio/native auth limitations still apply.
- Recovery: full-history bundle in the audit workspace, final checkpoint tag;
  use revert then republish (cloud releases do not roll back with Git alone).

## 2026-09-07 — Refined silver tool icons and longer Wheel

- Replaced colorful object illustrations with a consistent silver outline SVG
  family. Retained transparent canvases, large tool tiles and responsive columns.
- Wheel duration/audio lifecycle increased from 11000 to 13000ms with the same
  smooth quartic deceleration and angle-driven ticks. Removed only the center-hub
  rotation glyph; the Spin button remains. Pointer enlarged from 24x23 to 40x36,
  retaining exact center alignment and existing winner selection logic.
- TypeScript passed; 29 Jest suites / 230 tests passed. Web export (91 routes), sync
  and Firebase Hosting partyplay-8 deployment succeeded.
  Bundle: `entry-c3abed2ee141f63b6597d7fbbf01508a.js`.
- Live https://partybot.games/tools verified at 390 and 1280px: six icons, no
  horizontal overflow. Tools and Wheel screenshots visually inspected. Live wheel
  at 390px: pointer centered, no overflow, completed in 13174ms, winner Dare, no
  page errors. Native physical-device experience not tested.
- Before tag: `checkpoint/refined-tools-before-2026-09-07`; final tag:
  `checkpoint/refined-tools-2026-09-07`. Full-history backup in Codex audit workspace:
  `playbot-refined-tools-2026-09-07.bundle`. No remote Git push.
- Source commit: `1113e3071e68284b1f467bfa9f5cb994b0424be7`. Expo confirmed
  expo-go-sdk57 publication, runtime exposdk:57.0.0, group
  `0cc0bb61-d557-4fba-ad3c-aa63b877e01b`, Android
  `01a078ea-d07e-7cbb-97bb-5ef1127c6350`, iOS
  `01a078ea-d07e-7b62-a4bf-85ab2e57673a`.
- Prior card translation/673-card expansion remains outstanding and unchanged.

## 2026-09-07 — Automatically remember new local game friends

- Shared game Setup remembers active typed names only after successful session
  creation and duplicate validation. Blank names, Player N placeholders, the user's
  configured name, and existing local friends are excluded. No online friendship,
  invitation, backend write or contact upload is performed.
- Friends store hydrates before merging and persists through the existing local
  storage. Name comparison normalizes spacing/case/Unicode and Persian keyboard
  variants. Generated IDs remain independent of edits to names.
- Removed the 12-local-friend limit. All saved friends are reachable in the
  horizontally scrolling Quick Add list; already-selected names are excluded.
- Checks: TypeScript passed; full Jest suite 29 suites / 230 tests passed.
  Web export/sync passed and Firebase Hosting partyplay-8 confirmed deployment.
  Web bundle: `entry-a9ba9b6d3a5c1be1bec6b1fc87d33873.js`.
- Isolated headless Chrome on the live Reaction Time setup verified no save before
  Start, save after Start, presence in Friends after page reload, and presence in
  Quick Add after clearing the current player slot. No page errors. Test browser
  storage was isolated from the user's friends. Physical native phone not tested.
- Before checkpoint: `checkpoint/auto-friends-before-2026-09-07`.
  Final tag: `checkpoint/auto-friends-2026-09-07`. Offline full-history backup:
  `playbot-auto-friends-2026-09-07.bundle` in the Codex audit workspace.
- Source commit: `6e09429be0ca907d51f2c7464f19a943a77bfab2`.
  Expo confirmed publication to expo-go-sdk57, runtime exposdk:57.0.0:
  group `5b5f14ac-38fb-4700-8138-67a9109ed490`, Android
  `01a078ba-4186-7d54-8ab8-9b9e73cf1370`, iOS
  `01a078ba-4186-7e44-ae4c-4cb6fe23fdf6`.
- Previous outstanding card translations/673-card expansion unchanged. No Git
  remote push or persistent local server.

## 2026-09-07 — Larger tool tiles and standalone vector objects

- Replaced all six circular tool badges with transparent SVG object illustrations:
  one die, bottle, hourglass, coin, team split, and wheel. Uses existing SVG support;
  no new native dependency, image download, emoji or icon-font dependency.
- Tool illustrations are 84px (previous glyphs 22px). Enlarged tiles with 16px
  titles, two columns on narrow screens, three on wide screens, and a 900px
  maximum Tools page width. Preserved every tool route and behavior.
- Checks: TypeScript passed, 28 suites / 227 tests passed, web export (91 routes)
  and sync passed. Firebase partyplay-8 confirmed Hosting deployment complete.
  Bundle: `entry-767c0779d76e12fefdd9dd7b4b0d45d1.js`.
- Live https://partybot.games/tools checked in headless Chrome at 390 and 1280px:
  six SVGs, no horizontal overflow or page errors, tiles 172x183 and 280x183px.
  Both screenshots visually reviewed. Physical native device not tested.
- Source commit: `641c67033b94e43cefb2bd5d23cfc1d8b4a87470`.
- Expo confirmed Android/iOS publication on expo-go-sdk57, runtime exposdk:57.0.0:
  group `022cba20-d9ea-4408-9280-a73790754672`, Android
  `01a078b3-743e-7aa4-80e2-59cc2221becd`, iOS
  `01a078b3-743e-7495-b8e6-24a501d42932`.
- Before tag: `checkpoint/tools-icons-before-2026-09-07`; final tag:
  `checkpoint/tools-icons-2026-09-07`. Full-history backup in Codex audit workspace:
  `playbot-tools-icons-2026-09-07.bundle`.
- Prior outstanding card translations and 673-card expansion are unchanged.
  No remote Git push or persistent development server.

## 2026-09-07 — Cards motion and randomized opening (partial request)

- Recovery before editing: `checkpoint/cards-before-2026-09-07`.
- Fixed the stack/front coordinate mismatch: all cards share the same centered
  anchor, with stack offsets applied as transforms instead of absolute top.
  Added a 420ms eased transition, reduced-motion support, synchronous double-tap
  guard, cancellation on filter changes/unmount, and commit-time transform reset.
- Opening a category/filter now uses a persisted last-opener exclusion and a
  Fisher-Yates shuffle. Manual shuffle excludes the visible card. Saving a card
  outside Favorites no longer recreates the deck.
- Verification: TypeScript passed; 28 Jest suites / 227 tests passed; 91-route web
  export and sync passed. Firebase Hosting partyplay-8 confirmed release complete.
  Web bundle: `entry-3381b75b5f1aef5ff7594d812a6c5c17.js`.
  Live URL: https://partybot.games/cards/talk . Headless Chrome verified first card
  and Next change without page errors; in-app screenshot inspected during motion.
- Still outstanding: five-language card translations/controls and 673 additional
  cards (mostly Talk). The built-in total remains 2216, NOT 2889. No placeholder
  translations, external translation service, or filler duplicates were added.
- Source commit: `a86de86bcee27d2628c66267a8ed4c967a7755e2`.
- Expo confirmed publication to expo-go-sdk57, runtime exposdk:57.0.0:
  group `43bf5d44-fd0a-4c2c-bdab-305a1aae1961`, Android
  `01a078ac-ccf9-74c6-8b94-eb4e6eb80d11`, iOS
  `01a078ac-ccf9-7680-b216-826fa1e65750`.
- Final recovery tag: `checkpoint/cards-motion-2026-09-07`; full-history offline
  backup: `playbot-cards-motion-2026-09-07.bundle` in the Codex audit workspace.
- No Git remote push and no persistent local server. Device playback/animation
  experience has not been verified on a physical phone.

## 2026-09-07 — Turn summaries, setup difficulty and event sound refresh

- Source commit: `3d436dd6791639bc561dec4c83396ad09f42f721`.
- EAS confirmed Android/iOS publication on expo-go-sdk57, runtime exposdk:57.0.0:
  group `451ec208-9eac-438c-8897-f6e506c3dac2`, Android
  `01a078a1-4608-790e-9953-bff90aef056a`, iOS `01a078a1-4608-701a-916a-d7f14ec7c969`.
  Device receipt remains unverified. No custom-binary channel was changed.
- Final checkpoint: `checkpoint/turn-sound-release-2026-09-07`.
  Offline Git bundle: audit workspace `playbot-turn-sound-2026-09-07.bundle`.

- Recovery baseline: `checkpoint/results-handoff-2026-09-07` (80ad4ec).
- Shared player-complete screen now retains the prior player's named result ABOVE
  the animated next-player handoff. Applied to Memory Grid/Path, Tap in Order,
  Reaction Time, Eyesight, Drum and Color Trap. Games with existing detailed
  comparison/result steps retain those instead of replacing them with generic data.
- Color Trap summary includes score, hits, misses and forbidden taps; final player
  also gets a persistent personal summary before final rankings.
- Eyesight difficulty lives in Setup, persists in gameConfig, defaults safely to
  Medium, and enters the shared instruction gate before ready. Replay keeps level.
- Reaction Time explicitly says to tap the screen when it turns green.
- Truth or Dare display name corrected; bottle reduced and name ring moved outward.
- Wheel lasts 11 seconds with quartic ease-out and synchronized motion ticks.
- Bottle tick is now original synthesized glass-friction Foley, not a ringing beep.
- Rebuilt 14 short game-event WAVs; same PCM synthesis runs on web. Fixed web
  AudioManager no-op, added quiet flip/match/error cues to Memory Grid and event
  feedback to Color Trap, memory/tapping/reaction/social games. Common effects
  respect mute, throttle rapid duplicates, and stop when browser is hidden.
  Core Sound Match tones, reverse recordings and Drum musical timing unchanged.
- Checks: tsc passed; Jest 27 suites / 223 tests passed; 91-route export and sync
  passed. Firebase Hosting-only publish confirmed, https://partybot.games.
  Final bundle: entry-0d721a91c06ae3398a7d46b8cd5b317e.js (zero-score correction).
- Live Eyesight smoke confirms Hard selected in Setup survives instruction gate,
  with no in-session difficulty chooser. Color Trap's completed turn at 390x844
  shows named result with hits/misses/mistakes above next-player handoff; no
  captured console errors. Zero-point completed scores are no longer mislabeled
  as skipped by the common result adapter. Physical-device audio not yet heard.
- No new native dependencies, no Metro/LAN server, no remote Git push.

## 2026-09-07 — Animated handoff, unified results and drum feedback

- Recovery baseline: `checkpoint/before-results-handoff-2026-09-06`.
- Home Drum Challenge cards now render a code-native drum SVG on web/iOS/Android.
- Shared handoff: large green player name, animated phone moving between vector
  hands (reduced-motion safe), header-only Skip this player with current-player
  confirmation. Separate handoff registration avoids parent phase effects clearing it.
- Unified both ranked-results components into a neutral/mint scoreboard with a
  geometric podium, no crown emojis, explicit skipped/empty states and preserved
  caller ordering, metrics, sharing and replay. Reverse Singing's non-ranked audio
  comparison remains distinct. Existing game-specific scoring rules are unchanged.
- Fixed Whitney web taps calling only the native sound reference; accepted web
  taps now play drum feedback. Added immediate duplicate-tap guard and clear hit
  instruction. Metronome feedback retained and covered alongside Whitney.
- Checks: TypeScript passed; Jest 26 suites / 208 tests passed; web export and
  sync succeeded. Firebase Hosting-only deployment to partyplay-8 confirmed.
  Live: https://partybot.games; bundle entry-8bacbe7d43cfa08812a9877a71b48748.js.
- Live 390x844 smoke: Imposter handoff fits, green name/animated hand graphic,
  header skip confirms correct name and advances; Guess the Seconds reaches new
  final scoreboard; home drum SVG present. No captured console errors. Temporary
  tab closed and viewport restored. Physical-device audio not independently heard.
- Expo Go SDK57 published successfully: group `7f312057-a0c0-4ae7-815f-4d08707339ed`,
  Android `01a07891-2837-7603-88a2-57f5e48fa653`, iOS `01a07891-2837-79fe-9505-733cae1114c9`.
  Source commit `b59c1157adcec222030f840f41297b607ce81951`; runtime exposdk:57.0.0.
  Physical receipt not verified. Next requested batch starts from this checkpoint.
- No persistent local server; no remote Git push (destination confirmation pending).

## 2026-09-06 — Handoff redesign, stable player banner and symbol audit

- Replaced the platform-dependent drum emoji with a fixed-viewBox SVG drum. Shared handoffs now use a responsive centered card, phone-transfer SVG, readable instruction, prominent player name and accessible-sized Ready/Skip actions. Existing callbacks and private reveal boundaries preserved.
- Removed the unnecessary shield/question-mark decoration above the Imposter secret word.
- Guess the Seconds registers its ready gameplay phase in the standard active-player banner. No duplicate name beside Round before Start; handoff screens in other games remain banner-free.
- Completed missing Material glyph mappings for symbol literals and configured icons, including Rounds/repeat, miss/cancel, metronome, target, search and checkmark. Legitimate question marks for hidden cards/help remain intentional. Added source coverage checks and retained actual-glyph validation.
- Validation: TypeScript clean; 204 tests pass. Final expanded icon scan passes. Web export and Firebase Hosting succeeded; bundle entry-564da6e86a554ff7e21e43237795306f.js.
- Live mobile-width (390x844) checks: shared handoff fits, Imposter reveal has no extra icon, drum vector retains proportions, miss shows a red cross, Rounds shows repeat, Guess the Seconds banner stays in place before/after Start. No browser errors. Physical iOS/Android devices not tested.
- Pre-change checkpoint: checkpoint/before-handoff-icons-2026-09-06. No remote Git push; no persistent local server.
- Expo Go SDK57 published to expo-go-sdk57 for Android/iOS: group f5248468-ebe6-4ccd-9602-c4fdf62a7162; source deb5477bdd425a6986fd83f0ea01d5a64de578bb.
- Final tag: checkpoint/handoff-icons-release-2026-09-06. Offline full-history bundle: playbot-handoff-icons-2026-09-06.bundle in the Codex audit workspace.


## 2026-09-06 — Setup guide timing and metronome challenge

- Guess the Seconds now uses the shared pre-game guide immediately after Setup. Its timer Start starts the timer directly; the session does not mount beneath the initial guide.
- Active-player banner has a neutral background and muted label; only the player name and pulsing dot remain green.
- Metronome: four audible bars, four silent bars, then one tap on the next downbeat. Listening-phase taps are ignored; synchronous completion prevents double submission. Signed timing errors replace the incorrect average label and old first-silent-bar target. No visual beat countdown during silence.
- Presets: 4/4 (quarter=120), 3/4 (quarter=100), 6/8 (dotted quarter=80, 3+3), 8/8 (eighth=240, 3+3+2). Old unsupported presets fall back to 4/4; trials always use four bars per stage.
- Validation: TypeScript clean; 203 tests passed in 25 suites, including four-meter timing, accents, early/late signs, premature/double taps, and timer cleanup. Web export succeeded.
- Firebase Hosting deployed to partyplay-8, bundle entry-d9c04c9b9a81b49f00377bf16b127d87.js. Live UI verified Setup → guide → idle timer → direct Start; neutral banner; 6/8 guide/handoff/listening/silence/late result and timeout result. No browser errors. Physical-device audio latency and actual speaker output were not certified.
- Rollback baseline: checkpoint/before-metronome-flow-2026-09-06. No remote Git push or persistent development server.
- Expo Go SDK57 published for Android/iOS on expo-go-sdk57: group a2cd075a-2a6b-4b21-9395-5f21d216cc10; source 85efaa92e83d292b10f9d5b8607270ab6591a426.
- Final tag: checkpoint/metronome-flow-release-2026-09-06. Full-history offline backup: playbot-metronome-flow-2026-09-06.bundle in the Codex audit workspace.


## 2026-09-06 — Restore handoff names and offline Imposter meanings

- Restored the large player name on shared handoff screens. The activity banner now stays hidden during ready, countdown, handoff and result phases; active gameplay uses a larger green pulsing name. Guess the Seconds displays the actual name when ready instead of "Your turn". Result cards retain explicit ownership where needed.
- Added five offline word-meaning dictionaries (Persian, Turkish, Spanish, German, French) and SVG flag/language controls for Imposter. Original English remains visible. Translation UI only mounts after a non-imposter's role reveal and resets between players. Cricket is disambiguated by category.
- The plain app background release remains included. No native dependency or runtime changes.
- Validation: 190 existing/UI tests across 23 suites plus four translation tests passed (194 total). Coverage asserts all 1,350 unique words have all five meanings (6,750 translations); includes language switching/reset, RTL, category disambiguation, and hidden translation UI for the imposter. Translations are authored gameplay meanings, not professionally certified terminology or an official localized film-title registry.
- Source `fe28f74`; TypeScript/web export passed. Firebase Hosting succeeded; web entry `entry-dc2bf12d1c984db830966b805149e236.js`. Live Imposter checked at desktop and 390x844: handoff name restored with no top banner, active name green/enlarged, five language controls work, Persian readable, English preserved, translations clear on handoff and are absent for the imposter. Physical native devices not tested.
- Live Drum Challenge ready screen shows the large player name with no banner. Guess the Seconds ready card names Player 1; running phase names them only in the active banner. No browser errors observed. Exhaustive manual playthrough of all 16 games was not repeated.
- Expo Go SDK57 published to `expo-go-sdk57`: group `940dc4d3-bc1b-4c38-bc6b-6c1df7045cf1`, Android `01a07843-7f36-7382-a15a-f3cbba68afb9`, iOS `01a07843-7f36-71ff-8e2c-1f9ba1642e72`.
- Release tag `checkpoint/handoff-translations-release-2026-09-06`; offline bundle `playbot-handoff-translations-2026-09-06.bundle` in the Codex audit workspace. No remote push; no persistent local server.


## 2026-09-06 — Remove decorative app backdrop

- Replaced the shared AppBackgroundView artwork with a plain #08080F surface for both legacy variants. Removed colored circles, sheen, vignette, gradients, and unnecessary viewport subscriptions. All existing screen consumers inherit the change; game artwork and control colors remain unchanged.
- Three regression tests passed (default, explicit default, simple), TypeScript passed, web export passed. Original circle color definitions no longer occur in app source.
- Recovery tag before change: `checkpoint/pre-flat-background-2026-09-06`.
- Published Firebase Hosting (`partyplay-8`), web entry `entry-3439b58d66c520bb044659dd1ce450ac.js`; live setup and home visually confirmed without decorative circles. Expo Go SDK57 group `bffb9938-4553-4cb0-b3a2-59ebf1bd533d`, Android `01a0782e-0f1d-7f86-b676-5bbaf0e2ec64`, iOS `01a0782e-0f1d-7b8a-8589-ed6c1453e5fb`. Physical mobile not tested.


## 2026-09-06 — Single current-player identity

- Removed redundant current-player headings across game sessions and shared ready/handoff views when the activity banner identifies the same player. Preserved roster, voting, and scoreboard identities.
- Current-player banner name uses weight 800 and a gentle opacity pulse; reduced-motion preference is respected. Recording cards retain clear Original/Mimic role labels.
- Validation: 181 tests passed across 22 suites; TypeScript and web export passed. Live Memory Path ready/active/skip-to-player-2 and Memory Grid ready/active showed one current-player label. Computed name weight 800 and changing opacity verified; no browser errors recorded. Physical-device testing and exhaustive manual testing of all game phases were not performed.
- Source commit: `33bb98d`. Firebase Hosting published to `partyplay-8`; web entry `entry-af0baacf42d48d92b325bfd1469dcd14.js`. Pre-change tag: `checkpoint/pre-player-labels-2026-09-06`.
- Expo Go: branch `expo-go-sdk57`, runtime `exposdk:57.0.0`, group `fddfb99c-b545-43e9-9895-e0e70f8c6f4c`; Android `01a07815-5e9d-7339-87b7-7cc292bbc618`, iOS `01a07815-5e9d-7809-ba94-44c2714b0a8d`.
- Release checkpoint: `checkpoint/player-labels-release-2026-09-06`; offline bundle `playbot-player-labels-2026-09-06.bundle` in the Codex audit workspace. No Git remote push or persistent local server.


## 2026-09-06 — Mode-specific guides and shared turn language

- Ten mode-specific guides across Pass & Guess (Classic Q&A / Who Said It),
  Imposter (Discussion / Clue), Memory Path (Time Race / Turn Based),
  Drum Challenge (Music Drop / Metronome), Draw & Rush (Prompt / Free Draw).
  Setup config selects the guide; Pass & Guess passes its in-session selected mode.
  Guides gate the game start, so clocks do not start underneath the guide.
- All 16 game sessions register actual turn ownership in a shared activity context,
  independent of Skip availability. Header shows UP NEXT, NOW PLAYING, VOTING,
  DISCUSSING or TURN RESULT; final standings/configuration hide the indicator.
  Group phases show Everyone, not a misleading individual. No role is exposed.
- Slow green dot pulse only during active phases; reduced-motion preference disables
  pulsing. Names remain static/readable. Header stays width-bounded at 720px.
- Standardized 14 primary action styles to shared 56px minimum height / 16px radius,
  and shared handoff/guide appearance. Game-specific play surfaces retain their
  specialized size/shape (drum pad, reaction area, recording buttons, drawing tools).
- Studio player names use the shared header instead of repeating the same name.
  Color mobile preview balanced to keep controls usable; Sound has a taller tuner,
  explicit Play and three-second deliberate previews.
- Checks: TypeScript and 176 tests / 22 suites pass. Web/live and final update IDs
  recorded below after completion. Not every game phase has been manually exercised
  on physical iOS/Android hardware.
- Source checkpoints: `93209cf` (shared UI/guides), `2aafaf7` (handoff correction).
- Final Firebase Hosting export/deploy succeeded; live bundle:
  `entry-0e3e45795d812f003bdc23813ca52fc6.js`.
- Live checks: both Pass & Guess mode guides show different correct instructions;
  Metronome setup selects its own guide. Active player advances from Player 1 to
  Player 2, and final handoff shows UP NEXT before Ready (not NOW PLAYING).
  Color adjustment and Submit produce a result with the TURN RESULT indicator.
  Sound Match checked at 390x844 and 1440x900: bounded layout, taller tuner,
  visible Play and Submit; no browser error logs during this smoke test.
- Remaining accessibility caveat: React Native Web does not expose the numeric
  slider aria-value fields in the rendered DOM; the named +/- buttons and spoken
  frequency Play label are available. Screen-reader slider gestures are unverified.
- Final backup tag: `checkpoint/shared-game-ui-release-2026-09-06`.
  Offline bundle in audit workspace: `playbot-shared-game-ui-2026-09-06.bundle`.
- Final Expo Go publish confirmed: branch `expo-go-sdk57`, runtime `exposdk:57.0.0`,
  update group `f8fcd618-848d-4ea8-b526-e05d37933833`.
  Android `01a0778e-b3b5-78c5-b0b6-bd599dbea08d`,
  iOS `01a0778e-b3b5-75cd-bac5-a3f10807414b`.

## 2026-09-06 — Expanded Color Lab / Sound Studio controls

- Checkpoint before edits: `checkpoint/pre-sound-layout-2026-09-06`.
- Shared studio is top-aligned, bounded at 720px; no large empty area above play.
- Sound tuner grows with viewport height (220–620px track), wider track and touch
  controls, explicit 56px Play tone button below Hz, larger target Play control.
- Explicit target/guess/result playback now lasts 3 seconds; short slider previews
  remain short. Existing score/turn logic is unchanged.
- Color preview grows with viewport height (160–360px); target preview at least
  260px. Thicker color tracks, larger thumbs and parameter values; white Submit retained.
- TypeScript and web export passed; 156 tests / 20 suites passed.
- Firebase Hosting published; mobile-sized live Sound Match checks passed for
  target Play, +1Hz, new Play tone, Submit and result. Physical audio-device
  listening is not verified by browser UI checks.
- Initial Expo Go update group: `7bd0a599-5b88-4856-bfac-d6ebde5dfb64`, runtime
  `exposdk:57.0.0`; superseded by the combined mode-guide / activity-header release.

## 2026-09-06 — Reliable shared Exit / Skip controls

- Pre-change tag: `checkpoint/pre-session-controls-2026-09-06`.
- Session header for all games uses an in-app confirmation modal instead of
  browser `window.confirm` or native-only alerts. Cancel does not invoke actions;
  async confirmation is guarded against duplicate taps and exposes retry errors.
- Pending Skip is invalidated when the registered turn handler changes, so an
  expiring turn cannot accidentally skip the next player. Exit remains available
  even in games/phases where Skip is intentionally not registered.
- Added missing `forward.fill` -> `fast-forward` Material icon mapping, larger
  44px header touch targets, and restored white Color Match Submit Match button.
- Legacy floating Skip uses the same confirmation component. Tool Back and profile
  Back/Done routes were inspected; they already have navigation fallbacks.
- Checks: 156 tests / 20 suites passed, TypeScript passed, web export passed.
  This is shared-control coverage, not a claim to have exercised every app action,
  destructive account action or all game/timing combinations on real devices.
- Source commit: `754f0c69454ef1963b8ab36cc9318c7692480200`.
- Firebase Hosting deployment succeeded; live partybot.games loads
  `entry-44d1c9e5c0cb30e8562431fc1c3526df.js`.
- Live checks: Color Match Skip cancel preserves Player 1; confirmed Skip advances
  to Player 2; skipping the last player shows both skipped entries with no winner.
  Exit cancel preserves results, confirmed Exit returns home. Memory Grid Skip
  advances to Player 2 and Exit returns home. Profile Done returns home.
  Skip fast-forward icon is visible; no browser error logs in this smoke test.
- Expo Go published for iOS/Android on `expo-go-sdk57`, runtime `exposdk:57.0.0`.
  Update group: `cdb1d544-f7ea-4aee-bb53-61e989b0b330`.
  Android: `01a0776b-960d-722c-81c1-0448da43ea3f`.
  iOS: `01a0776b-960d-75d4-9206-b95e1499fd0e`.
  Physical-device validation remains unperformed.
- Release checkpoint: `checkpoint/session-controls-release-2026-09-06`.
  Offline backup: audit workspace `playbot-session-controls-2026-09-06.bundle`.


## 2026-09-06 — Game-flow repairs / Match Studio / Drum web playback

- Pre-change checkpoint: `checkpoint/pre-flow-fixes-2026-09-06`.
- Color Trap now captures explicit turn identity/color; Imposter includes the last
  vote with one shared outcome calculator (ties explicitly let the imposter escape).
- Drum next-player startup is separated from the old callback; web Whitney mode
  now actually plays its bundled track via Web Audio instead of running silently.
  Playback failure returns a retry message without recording a missed attempt.
- Memory Path pending timers are cancelled on Skip/start/unmount and finishing
  disables Skip. Memory Grid mismatch timers are cancelled and final move count
  is retained. Tap in Order retains its final correct count.
- Finalized names are validated; Guess the Seconds results use player IDs.
  Color/Sound Match retain explicit skipped status; Sound Match transitions guard
  duplicate input during asynchronous sound teardown.
- Color Lab and Sound Studio add bounded, scroll-safe panels, visible three-step
  progress, clearer comparison swatches and readable frequency controls.
- Checks: 153 tests / 19 suites passed; TypeScript passed; 91-route web export
  succeeded. Includes actual component regressions for Color Trap, final Imposter
  vote and six Drum automatic attempts across two players, plus explicit tie tests.
- Source commits: `01316874de28811513548a933eed9975acef5287` and UI polish
  `8fec54e0d6f71652bdf1e74a960deab2433743a5`.
- Firebase Hosting confirmed both deployments to `partyplay-8`; final live web
  entry is `entry-93902bcc36544a300c7ba421c632f6be.js`, site https://partybot.games.
- Live browser at 390x844: Color Match mix/result inspected; Sound Match
  listen/tune/result inspected, 440->441 Hz control and submit exercised. Corrected
  a flex-basis collapse found during this verification and republished. No captured
  console errors (existing web native-driver fallback warning remains).
- Drum live web: Start Listening, successful decoded-playback-dependent tap,
  258ms result and Next Attempt observed. Physical speaker output was not measured.
- Final Expo Go branch `expo-go-sdk57`, runtime `exposdk:57.0.0`, published for both
  platforms. Group `a9e24fc0-e5a2-4b27-a653-17ac153e13df` supersedes the initial
  group `ab681bea-c77b-4e6e-ae4a-f8540ece5de9`.
  Android `01a0774b-7a27-7bc3-915f-8ba73e82ab26`;
  iOS `01a0774b-7a27-7e69-91c5-17656e53d81c`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/a9e24fc0-e5a2-4b27-a653-17ac153e13df
- Native custom runtime remains isolated; actual phone receipt/audio and complete
  desktop/device matrices are not certified. No persistent local server was used.
- Final rollback tag: `checkpoint/game-flow-studios-release-2026-09-06`.
  Git bundle backup: Codex audit workspace `playbot-flow-studios-2026-09-06.bundle`.
- Remaining audit follow-up: Truth & Dare visual angle alignment and broader
  physical-device/race testing; these checks do not prove every game permutation.


## 2026-09-06 — Stable home refresh / 16 new game heroes

- Source: `263045fcd6512dd1c93d7c8b9caffed8e71d8647`.
- Pre-change tag: `checkpoint/before-hero-refresh-2026-09-06`.
- Web CSS grid replaces hydration-sensitive measured card widths; icon placeholders
  reserve space. Reproduced 172px -> 279px bug is fixed on production: 279.99px
  before/after navigation at desktop width, 165.73px before/after at 390px mobile.
- All 16 game hero WebPs replaced, 1672x941 each, 748,784 bytes combined, built-in
  image generation. Natural-ratio SSR frames retain rounded, borderless images.
  Exact prompts/paths: `docs/hero-prompts-2026-09-06.json`; gallery and QA report:
  `docs/hero-gallery-2026-09-06.html`, `docs/HERO_REFRESH_2026-09-06.md`.
- Typecheck passed; 149 tests / 18 suites passed; 91 routes exported. Production
  mobile/tablet/desktop checks passed; no console errors in tested flows. All 16
  hero URLs returned HTTP 200 and matching SHA-256 hashes.
- Firebase Hosting deployment succeeded to `partyplay-8`: https://partybot.games
  uses `entry-8ad1933042a76d63df291fba54c2afde.js`. Generated web output/assets were
  replaced; previous versions remain recoverable through Git. No local server.
- Expo Go SDK57 update succeeded, preview environment, branch `expo-go-sdk57`,
  runtime `exposdk:57.0.0`, group `a7175aa9-b997-4eae-8a13-b2c844eb4b55`.
  Android: `01a076a7-6142-78d5-b37b-5035c019542a`;
  iOS: `01a076a7-6142-70bb-8b13-5ad0abfad520`. 16 new assets uploaded.
- Physical-device receipt is not claimed. Existing test-renderer deprecation and
  Expo dynamic-import warning remain; no native dependency/runtime changed.
- Recovery tag: `checkpoint/hero-refresh-2026-09-06`. Local backup bundle:
  `C:/Users/Mehdi/Documents/Codex/2026-08-14/playbot-legacy workspace-ios-android-audit/playbot-hero-refresh-2026-09-06.bundle`.
  Git remote push remains pending explicit destination confirmation; cloud rollback
  requires republishing a recovered version, not just reverting Git.

## 2026-09-06 — Eye Sight feedback / all-game start guides

- Source: `5a5b89a42145642a470208dee587ec706ab5b0f0`.
- Pre-change recovery: `checkpoint/before-eyesight-intros-2026-09-06`.
- Eye Sight numbers now use readable medium-weight monospace without glow.
  Feedback includes attempts, correct/wrong counts, original number, positional
  red/green answer digits with crosses/checks, and round history. First-round
  failures are no longer incorrectly classified as skipped.
- All 16 games have three short action steps and a vector icon. The former
  once-ever asynchronous overlay is no longer used. Game mounting is gated;
  Eye Sight, Pass & Guess and Guess the Seconds defer guides until their internal
  settings have been selected. Shared scoreboard replay callbacks are gated too.
- `npm run typecheck`: passed. `npm test -- --runInBand`: 147 tests / 17 suites
  passed. One-off web export: 91 routes. No persistent development server.
- Firebase Hosting deployment to `partyplay-8`: succeeded; https://partybot.games
  returned HTTP 200 referencing `entry-3cd2e74c25de8e1e9a0b10aad52cef54.js`.
  Generated web output replaced from the export; tracked previous versions remain
  recoverable in Git. Handwritten assets/legal pages preserved.
- Live browser: 390x844 Eye Sight difficulty -> guide -> ready -> countdown ->
  input -> feedback verified. Actual target 523 / answer 123 marked only digit 1
  red and 2/3 green. Feedback and guide fit mobile. Desktop numeric content stayed
  bounded (468px inner text at 1440px viewport). Memory Grid, Guess the Seconds,
  and Pass & Guess guide sequencing verified on production; no console errors.
- Expo Go SDK57 publication succeeded, branch `expo-go-sdk57`, environment preview,
  runtime `exposdk:57.0.0`, group `3fd8d0c6-1811-409b-885d-4b2da1188f68`.
  Android `01a0767e-f1a3-7074-b73c-0aa342f674d2`;
  iOS `01a0767e-f1a3-78a3-a575-d7810737f5c0`.
- No physical-device receipt or two-device room gameplay certification. Existing
  test-renderer deprecation and optional dynamic-import build warnings persist.
  No native dependencies/config, backend targets or account settings changed.
- Final recovery tag: `checkpoint/eyesight-guides-2026-09-06`; full Git bundle:
  `playbot-eyesight-guides-2026-09-06.bundle` in the Codex audit workspace.
  Remote Git push remains pending destination confirmation.

## 2026-09-06 — Reverse Singing large controls / independent playback

- Recovery: `checkpoint/before-reverse-playback-fix` at `ce24ca4`.
- Restored all original record/play/reverse/result/share controls to 100px height,
  with 100px circular secondary controls, larger icons and 15px button labels.
  Compact inline player headings remain. Retry is a separate adjacent button in
  the source recording row; it remains usable when source Record is locked.
  Source status now says Saved, not a misleading whole-card Locked.
- Only source Record remains persistently locked after capture. Existing audio
  remains playable during reversal of the mimic. Playback is briefly blocked
  while the microphone is live or a capture/reset operation is starting.
- Web playback now retains each take's decoded PCM buffer and plays it through
  Web Audio, resuming from the Play gesture. Starting the mimic cannot replace
  the source buffer. Repeated playback replaces its source node; Retry/unmount
  cancels pending resume/decode and clears cached buffers and recording URLs.
  Removed silent HTMLAudioElement failure handling; errors now appear inline.
- Native playback uses a ref-owned player with generation guards instead of a
  state-owned cleanup effect. Explicit speaker routing is restored on playback.
  Removed an unnecessary 400ms delay after the WAV writer has already completed.
- Verification: TypeScript passed; 143 tests / 16 suites passed, including actual
  component button flows with synthetic/mocked audio: record → reverse/slow play
  → mimic → Result → replay → Retry → new source; native WAV reversal byte order;
  pending playback cancellation; visible errors; source playback during processing.
  These do not certify physical microphone/speaker behavior on a user's device.
- Added react-test-renderer 19.2.3 as a development-only dependency for interaction
  regressions; no native/runtime dependency changed. Its deprecation warning is
  expected in the test runner and is not a production app error.
- Source commit: `cf4edcb`. Firebase Hosting deployment succeeded for partyplay-8;
  live setup returns HTTP 200 and bundle `entry-956e714b4b2c91899d3200c015c4dee1.js`.
  Live 390×844 screenshot and DOM measurement: all eight original action controls
  are 100px tall; initial two-player screen fits without vertical scrolling.
  No console errors on the inspected route. Temporary browser viewport was reset.
- Expo Go SDK57 group: `26e20494-cac2-48d8-8708-46dc6c3895aa`;
  Android `01a07453-6e62-7c01-8336-262c2bd66013`,
  iOS `01a07453-6e62-712f-bb95-b29a57ee05a1`.
  Both manifests verified HTTP 200, runtime `exposdk:57.0.0`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/26e20494-cac2-48d8-8708-46dc6c3895aa
- Recovery tag: `checkpoint/reverse-playback-fixed-2026-09-06`; full-history
  backup `playbot-reverse-playback-2026-09-06.bundle` in the Codex audit workspace.
  No remote Git push, backend deployment or persistent local server.

## 2026-09-06 — Owner-requested Firebase / EAS republish

- Clean checkout at `913cd3a`; no source changes pending. Current live web and
  both Expo manifests matched the verified 2026-09-05 content release.
- Republished the unchanged checked-in web output with Firebase Hosting only:
  `firebase-tools deploy --only hosting --project partyplay-8 --non-interactive`.
  Service confirmed release complete. https://partybot.games returns HTTP 200,
  bundle `entry-942f76d7368d7e9aa7369cafee14065e.js`.
- Republished verified EAS group `b8f162c8-86d3-43f8-87a0-adfd6fc7a491` to the
  same `expo-go-sdk57` branch on both platforms, without rebuilding identical code.
  New group: `5ab3d875-f482-4355-aa1c-59ffef6207d7`.
  iOS: `01a0743c-a1a5-7669-a765-720a29e299cd`.
  Android: `01a0743c-a1a5-76a6-8da6-aa905894b60d`.
  Both channel manifests independently verified HTTP 200 and these new IDs,
  runtime `exposdk:57.0.0`. No custom-binary or production channel was changed.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/5ab3d875-f482-4355-aa1c-59ffef6207d7
- Existing source backup `playbot-content-tools-reverse-2026-09-05.bundle` remains
  valid; deployment-record checkpoint `checkpoint/republished-2026-09-06`.
  No app code changed, no repeated test suite, no persistent local server.

## 2026-09-05 — Ready-to-use content expansion / Imposter replay variety

- Recovery: `checkpoint/before-content-expansion` at `7034910`.
- Added 1,200 individually authored offline cards; 2,216 visible cards total.
  Act 109 → 229; Talk 437 → 937; Challenges 92 → 212; Penalty 79 → 169;
  Couple 91 → 211; Most Likely To 208 → 458. Favorites is a saved collection,
  not a generated category. Existing IDs, favorites and custom cards are preserved.
- New content spans creative acting, small adventures, practical creativity,
  friendly discussions, harmless fictional penalties and thoughtful couple play.
  All additions are non-spicy. No remote generation, backend or new dependency.
  Pack IDs and published line order are append-only to keep saved IDs stable.
- Card decks now use Fisher–Yates rather than biased random-sort shuffling.
- Imposter previously defaulted to just 15 words. The default now spans all
  1,350 unique string entries across 11 topics. Added an optional topic picker.
  Topic counts and labels derive from the same source as the session word pool.
- Uniform random selection among least-used words prevents repeats within a
  topic cycle. Global per-word history also respects themed rounds when switching
  to All topics. Counts survive normal app restarts via local AsyncStorage.
  Immediate repetition at a cycle boundary is avoided. Pending draws serialize;
  role reveal waits for initialization. No secret word is shown in setup.
- Corrupt/unavailable storage falls back to session-memory history. History is
  local, not synchronized between devices or independently running browser tabs.
  Clearing app/site data resets it. No changes to multiplayer/backends.
- Checks: TypeScript passed; 136 tests / 13 suites passed; 91 routes exported.
  Tests cover counts, IDs, new-text duplicates, filters, old favorites, whole-bank
  coverage, restarts, concurrent draws, topic changes and blocked/corrupt storage.
  Web bundle: `entry-942f76d7368d7e9aa7369cafee14065e.js`.
- Source release: `4682580`. Firebase Hosting deployment succeeded on partyplay-8;
  https://partybot.games/cards/talk returns HTTP 200 with the expected new bundle.
  Live browser checks: Talk shows 937 cards including new prompts; All topics shows
  1,350 words, Animals shows 140; setup → local round → private word reveal works.
  No console errors in the checked flows. Wheel spin completed with a result.
- Expo Go SDK57 update published successfully on both platforms:
  group `b8f162c8-86d3-43f8-87a0-adfd6fc7a491`,
  Android `01a072d2-99cd-749f-9830-5155574250ef`,
  iOS `01a072d2-99cd-700e-ba36-6227a713c04a`.
  Branch/channel `expo-go-sdk57`, runtime `exposdk:57.0.0`, environment preview.
  This update also includes the preceding tool/audio/Reverse Singing changes.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/b8f162c8-86d3-43f8-87a0-adfd6fc7a491
- Final recovery tag: `checkpoint/content-tools-reverse-published`.
  Full-history bundle: `playbot-content-tools-reverse-2026-09-05.bundle` in the
  Codex audit workspace (outside the app repository). Remote Git push remains
  intentionally pending destination confirmation. No persistent local server.

## 2026-09-05 — Tool effects / Wheel redesign / Reverse Singing handoff

- Recovery: `checkpoint/before-how-it-works` at `34516d9`.
- Fixed invalid `rgba(...)22` instruction badge colors. All game detail steps now
  have valid translucent backgrounds, white numerals and non-shrinking badges.
- Wheel: violet/teal segments, readable rounded labels, compact pointer and hub,
  decorative detents, new title/result treatment and bounded responsive layout.
  Pointer-based winner selection is unchanged. Motion now eases out over 6.2s.
- Added 12 original generated tool effects (six attack/tick + six completion sounds).
  Wheel, bottle and coin ticks follow actual animation angle changes; dice tumbles
  and ticks slow together, team shuffle has paper-like ticks, hourglass has gentle
  final countdown ticks and a bounded three-note alarm. No repeating global loop.
- Web Audio unlocks from the initiating gesture and uses locally synthesized PCM;
  native Expo audio uses equivalent bundled WAVs and a small player pool. No new
  native dependency. Sound toggle, blur/unmount and background stop active voices;
  pending native seeks cannot resurrect sound after mute/disposal. Deferred tool
  callbacks are screen-owned and cleaned up on leaving. No persistent local server.
- Reverse Singing: source recording locks until Retry; player two must wait for
  a successfully reversed source. Record buttons name the responsible player.
  Retry stops playback, revokes web URLs and clears both original/reversed takes
  and durations. Handler guards block overlapping capture and processing.
- Compact player headings put name/instruction on one line; 54px controls replace
  100px controls. Removed the nonfunctional history placeholder, retaining current
  take playback/share. Scroll fallback remains for accessibility and small heights.
- Checks: TypeScript passed; 128 tests in 12 suites passed; 91 web routes exported.
  Firebase Hosting deployment completed successfully for partyplay-8.
  Expo Go SDK57 group: `10602fbb-086c-4b13-967f-3968c2f0c0f3` (both platforms).
  Android: `01a072bd-543e-76b7-b7bb-cb72f245480e`;
  iOS: `01a072bd-543e-7b1f-b51f-3e4d8f270b88`.
  Live 390×844 check: step numerals 1–4 white and visible; Reverse Singing
  original/mimic controls fit without vertical scrolling; player two disabled
  until a source exists. No microphone recording was made during browser QA.
  Real-device microphone/audio-output quality remains a manual verification.
  Reference: https://docs.expo.dev/versions/latest/sdk/audio/.

## 2026-09-05 — Remove Team Mode, restore web icons, refresh bottom navigation

- Recovery: `checkpoint/before-team-nav-icons` at `1108107`.
- Removed Team Mode enum, labels, assignment/start screen and multiplayer branches.
  Old `/team-setup` bookmarks only redirect home. The independent Team Splitter
  randomization tool is retained; individual multi-phone gameplay is unchanged.
- Live diagnosis: glyphs requested font family `MaterialIcons`, while root font
  loading registered `material`. Replaced the private createIconSet workaround
  with the public MaterialIcons component; native iOS SF Symbols remain unchanged.
  Reference: https://docs.expo.dev/guides/icons/ (font preloading).
- Selected bottom tabs use a short accent line and matching icon/label color,
  without the circular selection background. Preserved touch targets, safe-area
  spacing, keyboard hiding and navigation behavior; added explicit spoken labels.
- TypeScript passed. Existing 107 tests passed; four additional mode/icon regression
  tests passed, including checking every mapped Material glyph exists.
- Web export succeeded: 91 routes, `entry-18b1f252a05920c6463078f616058eae.js`.
  Synced generated Hosting output, preserving legal pages and rewriting asset paths.
  This web release also incorporates the already-committed SDK 57 migration.
- Source release: `86778987827a3d2ceece41c4b744b93ecb065fad`.
- Firebase Hosting deployment succeeded (316 files); no backend targets deployed.
- First live pass confirmed icons and tab selection, but exposed a React hydration
  error: parent font loading could complete before nested boundaries hydrated their
  empty static icon placeholders. Added a stable server/first-hydration snapshot
  with useSyncExternalStore (native/client-only mounts render immediately).
  Reference: https://react.dev/reference/react/useSyncExternalStore#adding-support-for-server-rendering
- Re-exported and redeployed that focused correction. Final web bundle:
  `entry-551e550c0a8adb4aa68584bb90b7927a.js` at https://partybot.games.
  Live DOM confirmed this exact bundle and `material` font family. The corrected
  home load no longer reported the earlier React error. Mobile viewport 390x844
  had document width 390 (no horizontal overflow); desktop icons and Games/Tools/
  Friends selection were visually checked. Memory Grid setup and round start worked.
- Expo Go update succeeded from 8677898 for Android and iOS, branch/channel
  `expo-go-sdk57`, runtime `exposdk:57.0.0`, group
  `0e24a31a-7c57-4116-90ae-d770a063740d`:
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/0e24a31a-7c57-4116-90ae-d770a063740d
  Verified HTTP 200 manifests with IDs iOS `01a0723b-1a34-7082-ae62-9bfda6149304`
  and Android `01a0723b-1a34-7dc1-91ed-c0906c4a1ebc`.
  The subsequent web-only hydration correction is in Hosting; the published native
  preview already has all requested UI/mode changes and does not hydrate HTML.
- No persistent local server. Physical-device receipt/rendering remains unverified.
  Git remote push remains blocked pending explicit destination confirmation.
- Final checks: TypeScript passed; all 112 tests in nine suites passed. Direct
  `/team-setup` navigation was verified to return home; final browser error log
  was empty. A browser-control timeout prevented certifying the Memory Grid Exit
  interaction; navigation recovered afterward. Do not count this as a full game
  completion test. Temporary mobile viewport override was reset.
- Final recovery tag: `checkpoint/team-nav-icons-published`. Full Git history
  backup: `playbot-team-nav-icons-2026-09-05.bundle` in the Codex audit workspace.

## 2026-09-05 — SDK 57 / Expo Go compatibility (1.1.0)

- Recovery tag: `checkpoint/before-sdk57` (f79c466); existing 1.0.1 bundles preserved.
- Upgraded Expo to 57.0.20, React Native to 0.86.3, React to 19.2.3 and aligned SDK
  packages with Expo's bundled dependency map. Reviewed SDK 55/56/57 breaking changes.
- Replaced removed expo-av with expo-audio behind a tested game-audio boundary.
  Preserves playback completion, millisecond scoring, rate/pitch and cleanup.
  Reverse Singing captures actual PCM16 and writes WAV using the device sample rate;
  no compressed recording is mislabeled as WAV. Capture is bounded to 61 seconds.
- Prevented RevenueCat native loading in Expo Go. Existing Google Sign-In guard
  remains: use email/password there; real native purchases and Google login still
  require a custom build. Web behavior remains local-first.
- Migrated removed absoluteFillObject usages, widened symbol-name types, normalized
  unspecified themes, used Expo Router's own theme context, and updated Jest types.
- App/runtime version for future native binaries is 1.1.0; old 1.0.1 binaries must
  not receive these native-incompatible changes.
- app.config.js uses SDK-scoped runtime ONLY when APP_VARIANT=expo-go. Publish that
  preview to separate branch `expo-go-sdk57`, never the installed-app preview branch.
- Verification: TypeScript PASS; Expo Doctor 21/21 PASS; 52 tests across five focused
  game/audio/Expo Go/offline suites PASS. One-off iOS/Android/web export succeeded
  (91 web routes). Publishing re-exports after final npm deduplication.
- No persistent local server. Firebase live site has NOT been replaced for this
  mobile SDK upgrade. No SDK 57 custom native build or store submission requested.
- Device playback, microphone capture and opening the published update in Expo Go
  need physical-device verification; successful bundling is not that verification.
- npm reported 26 dependency advisories after dependency alignment; no broad
  `npm audit fix --force` was applied. These need a separate scoped security review.
- The older Android 1.0.1 build completed successfully:
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/248b4e41-f2a2-4301-a368-7e6bee8203d9
  It is NOT the SDK 57 / Expo Go preview.

### SDK 57 publication confirmation

- Source commit: `ebf1cc1fd93795106e8e5522b4422ff107d2125d`.
- EAS Update succeeded for both platforms; group `92298e91-9671-4659-8cb8-eae7ce1af720`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/92298e91-9671-4659-8cb8-eae7ce1af720
- Dedicated channel `expo-go-sdk57` points to branch `expo-go-sdk57`.
  Existing `preview` / `production` channels were not changed.
- Verified remote multipart manifest responses for BOTH platforms: HTTP 200,
  runtime `exposdk:57.0.0`, SDK `57.0.0`, non-empty launch assets and matching IDs:
  iOS `01a0721a-846c-7d00-af04-1eb633756579`,
  Android `01a0721a-846c-72f5-8c88-d4d26effaf80`.
- Expo Go link: `exp://u.expo.dev/b7949f49-aef7-4963-9d95-5eb35280136e?channel-name=expo-go-sdk57`.
  Use this new preview, not the old SDK 54 entry in Recent. Sign into the Expo
  project owner's account if Expo Go requests project access.
- Final export after dependency deduplication also succeeded for both native
  platforms and all 91 web routes. No physical Android device was connected;
  the temporary ADB daemon used to check was stopped afterward.

## 2026-09-05 — Codex takeover / 1.0.1

### Recovery checkpoint

- Before changes: `f636fafc33d9920b24666688a7edcaa2a188d84c`.
- Tag: `checkpoint/2026-09-05-before-codex`.
- Full Git bundle (verified):
  `C:/Users/Mehdi/Documents/Codex/2026-08-14/playbot-legacy workspace-ios-android-audit/playbot-checkpoint-2026-09-05.bundle`.
- Existing origin: `https://github.com/imehdiamiri/partybot-anti`; push was blocked by
  auto-review pending explicit destination confirmation. Local checkpoint is complete.
- This checkpoint preserves the accumulated previous work; it is not a claim that
  every historical change was tested. Ignored credentials are not in the Git bundle.

### Changes

- Archived the legacy workspace dispatch workflow; Codex now implements and releases.
- Removed unused AI toolkit and notifications dependencies. Retained the previously
  transitive `lucide-react-native@1.14.0` as a direct dependency used by Eye Sight.
- Declared Puppeteer as a dev dependency so existing browser checks survive npm install.
- Blocked Android external storage permissions; kept audio/network/haptics.
- Removed the unused iOS push entitlement through notifications package removal.
- Updated centralized privacy/terms links to clean URLs; removed duplicate cleanUrls config.
- Registered Firebase iOS app `1:1003126250476:ios:f23fe8802be78409fa7ec9`
  for `com.partybot`. Downloaded the official service file to the ignored local path
  and referenced it in app.json. Introspection now includes the real Google URL scheme.
- Set app/package/runtime version to 1.0.1 and preview builds to the preview channel.
- Created Expo preview channel pointing to its existing preview branch. Uploaded only
  the ten EXPO_PUBLIC client settings from local .env to the preview EAS environment.
- Added EAS upload ignore files: exclude .env and signing/server secrets, include only
  the required Firebase client service files for native prebuild.

### Verification

- Typecheck PASS; environment guard PASS; 45 game/auth tests PASS.
- Expo doctor PASS (18/18 after cleanup and again after the final dependency changes).
- Native introspection PASS: Google iOS scheme present, no aps-environment entitlement,
  both external-storage permissions marked tools:node=remove for manifest merging.
- Initial removal changed no retained package versions; one necessary direct dependency
  and one browser dev dependency were then explicitly added.
- Web export PASS: 91 routes, bundle `entry-a77aa41a7ccbf5b7750ac3c8706bb6f3.js`.
- Live `test-task50-release-integrity.js --base-url https://partybot.games` PASS:
  mobile 390x844 and desktop 1440x900, offline Memory Grid interaction, tool headers,
  Bottle image transparency/session, Sound Match/cards/profile primary paths,
  eight direct-entry/hard-refresh routes and browser back/forward. No recorded
  first-party errors, HTTP errors or forbidden dynamic requests. This is targeted
  release verification, not proof that every game and every device is bug-free.

### Published releases

- Prepared source commit: `9cf33e3a420c0c8ab261cc35852780e2af188ed4`.
- Tag: `release/1.0.1-prepublish`.
- Firebase Hosting deployment completed successfully (316 files) using
  `firebase deploy --only hosting --project partyplay-8 --non-interactive`.
- Live URLs: https://partybot.games and https://partyplay-8.web.app.
  Browser verification confirmed the exact exported bundle above. No database rules
  or Cloud Functions were deployed.
- EAS Update published successfully to preview (Android and iOS), runtime `1.0.1`:
  group `0b373b79-4c59-4a35-ad34-f7d4ddc8bcbe`.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/0b373b79-4c59-4a35-ad34-f7d4ddc8bcbe
- Android preview build submitted: `248b4e41-f2a2-4301-a368-7e6bee8203d9`,
  version 1.0.1 / versionCode 1. EAS generated a new cloud-managed Android keystore.
  Build status at this entry: IN_PROGRESS; not yet certified as installable.
- iOS preview build did not start: EAS has no suitable physical-device internal
  distribution credentials. Needs owner-assisted Apple Developer authentication,
  signing/provisioning and device registration before retrying. No App Store or
  Play Store submission was performed.

### Final legal-link correction

- Live HTTPS checks exposed a certificate-name mismatch on www.partybot.games.
  Centralized legal/marketing URLs now use the working apex domain. DNS and
  certificates were not modified; www TLS needs separate investigation.
- Source commit: `69f4878ac648edf8e9eb4dd5bcf0ca4e6cdafed6`.
- Re-exported 91 web routes and successfully redeployed Firebase Hosting.
  Final live bundle: `entry-7a2512ae5fe9987e07daebb79b9e2103.js`.
- Verified live /profile references that exact bundle; both corrected legal URLs
  appear in it and return HTTPS 200 with the actual Privacy Policy / Terms titles.
  The earlier full browser smoke preceded this URL-only change.
- Superseding EAS preview update (Android/iOS, same compatible runtime 1.0.1):
  `4304af4d-5702-49f6-a23e-4c432325f40e`, published successfully.
  https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/4304af4d-5702-49f6-a23e-4c432325f40e
- The Android binary was submitted from 9cf33e3; the URL correction is delivered
  through this same-runtime OTA. Real-device installation/OTA receipt is not yet
  verified. Publishing an update does not prove a device has downloaded it.

### Mobile compatibility

The existing EAS build history uses old bundle/package identifiers; iOS builds are
simulator builds. No existing build proves physical-device compatibility with 1.0.1.
The new preview update requires a matching new native build. Do not present an update
URL as proof of Expo Go compatibility or successful installation on a real phone.

### Remaining configuration

- iOS physical-device signing/provisioning for com.partybot is blocked as described
  above. Android credentials were generated by EAS; retain them for future updates.
- Apple Team ID and Play signing SHA-256 fingerprints are still needed before publishing
  correct Universal Links/App Links association files. No placeholders were generated.
- RevenueCat product/entitlement dashboard setup and real-device auth/audio/purchase
  checks are not certified by typecheck, export or native introspection.

### Account hygiene

The Firebase CLI login-list JSON unexpectedly included authentication fields in tool
output. They were not added to project files, commits or releases. Future identity
checks must select only non-sensitive fields before emitting output. The owner should
revoke/re-authenticate that CLI session after this release; this is separate from
application Firebase client API keys, which are public configuration.
