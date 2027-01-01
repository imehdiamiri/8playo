# 8Playo store publication

## January 1, 2027 mobile handoff

- [TestFlight](https://appstoreconnect.apple.com/apps/6825284815/testflight/ios) build 24 is active in 8Playo Internal QA. Use 1.4.0 (24) for hardware testing and the video. The earlier iOS layout in build 23 has been replaced. The [manual release draft](https://appstoreconnect.apple.com/apps/6825284815/distribution/ios/version/inflight) is PREPARE_FOR_SUBMISSION and still selects 19. The previous review remains unresolved. Contact, sign-in fields and notes for items 2-6 are present. No review attachment or video link was present.
- Follow the [device and evidence steps](#remaining-evidence-and-checks) below. Verify reviewer access, attach the recording, and switch the draft to the tested build before resubmitting. Advertising is now No in the Apple age rating declaration (16+), consistent with the ad-free iOS candidate. Reconfirm privacy, free pricing and territories in the console.
- All 12 en-US screenshots are COMPLETE. Verified source checksums and order against the [build 24 gallery](docs/store-assets/ios/1.4.0-build24/) on medium and large iPhone and 13-inch iPad. The two iPhone sizes have independent sets.
- [Play internal testing](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/tracks/4701728947947322522?tab=releases) is on 20. [Install from the existing track](https://play.google.com/apps/internaltest/4701728947947322522). Repeat the physical Android checks below before promoting. Public Play remains on build 19 with the December 31 update. It allows an Android banner on all 20 game guides after consent. This is not proof of live ad delivery. See [receipts](RELEASE_LOG.md).

## December 27, 2026 mobile handoff

Android [19](https://expo.dev/accounts/imehdiamiri/projects/expo-app/builds/0da3e62d-13bc-4659-94a2-742f6711e95b) is available to the existing
[internal testers](https://play.google.com/apps/internaltest/4701728947947322522).
The owner confirmed the physical Android checks. [Google Play](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing)
confirmed the production rollout of 19 (1.4.0) at 100% in the targeted countries.
The separate [phone gallery](docs/store-assets/android/build-19/) was submitted
for review on December 27. Check the public screenshots after approval.

Android is linked to Google Play in [AdMob](https://admob.google.com/v2/apps/6209477204/overview).
Verification succeeded on December 27. Ad serving is limited during readiness
review. Check for Ready and real requests and impressions before reporting
delivery. The banner slot is below the instructions for Guess the Seconds,
Memory Grid, Tap in Order and Reaction Time. Keep the existing app and unit.

For subsequent builds, test the signed Play version on a phone. Check an invite
through sign-in, logout and return, gameplay, microphone refusal and retry,
multi-touch, reporting and blocking, and deletion with a disposable account.
Check the email receipt. Never use the reviewer's account for deletion.

The [Expo Go preview](https://expo.dev/accounts/imehdiamiri/projects/expo-app/updates/d15e1679-b544-40f2-a7d1-22404f041e5e)
covers both platforms for UI checks. Native sign-in and app links require
the store builds. Apple build 19 predates these changes. Reopen App Store
Connect to verify the current draft and review message before resuming the
checklist below. Recheck free EAS capacity on January 1, 2027. The remote iOS
counter of 21 does not establish that build 21 exists. See [release log](RELEASE_LOG.md).

## December 20, 2026 — iOS 1.4.0 review preparation

The [November 29 rejection](https://appstoreconnect.apple.com/apps/6825284815/distribution/reviewsubmissions/details/dd1a7922-8d4b-44a3-b45b-7b773ba28082) remains unresolved under Guideline 2.1. The [draft](https://appstoreconnect.apple.com/apps/6825284815/distribution/ios/version/inflight) still selects 19. Review Notes now cover requests 2–6 without a stale build number or game count. Preserve them. Do not use the historical notes below as a replacement.

### Remaining evidence and checks

1. Use the actual new TestFlight candidate on a physical iPhone running the latest iOS. Test on iPad as well. Verify the reviewer account can sign in and access online features. Use two other consenting test accounts for moderation. Never delete or block the reviewer.
2. Enable Focus, hide notifications and record from before launch. Show onboarding, local play, a full Memory Grid round, registration with a disposable email, sign out and back in, and Friends > Online > Search by username. Show the second tester, flag, reason, Report & Block and blocked state. Show earned rewards and Profile > Delete Account with confirmation. Hide credentials. Check re-login fails for the deleted account. Separately verify Apple revocation, microphone denial/retry and a round of Finger Count on hardware.
3. Add the actual accessible recording or attachment reference at the start of Notes with device, OS, build and true timestamps for the above steps. Test access signed out. No paid flow exists. Do not claim evidence before checking the video.
4. The medium iPhone set was replaced and verified on December 20. Replace the 13-inch iPad set separately. The iPad simulator timed out at Data Migration after iPhone capture. Start that device before compiling on the next Mac and run iPad alone. Check any larger iPhone overrides in Media Manager. A simulator screenshot cannot replace the physical recording.
5. [App Privacy](https://appstoreconnect.apple.com/apps/6825284815/distribution/privacy) published for free iOS on December 20. Recheck if SDKs or monetization change. [Availability](https://appstoreconnect.apple.com/apps/6825284815/distribution/pricing) excludes China mainland (174 available). Resolve regional requirements before enabling it again. AI declaration Active, trader identified.
6. Select the tested build, confirm no consumables are attached, retain Free and Manual release, update the existing review and verify submission. Suggested reply only after evidence is attached:

> Thank you for reviewing 8Playo. We added a physical-device walkthrough to App Review Information covering launch, registration, sign-in, gameplay, reporting, blocking and account deletion. The Notes explain the audience, setup, services, regional behavior and content rights. Demo access is provided in Sign-In Information. All games and tools are free and there is no paid access flow in this submission.

## December 20, 2026 — current device test versions

- Google Play production 17 (1.4.0) was live at 100%. [Internal 18](https://play.google.com/apps/internaltest/4701728947947322522) was promoted to production at the owner's request. [Publishing overview](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing) showed Changes in review, quick checks running, managed publishing off. Await approval and verify public availability before announcing rollout.
- [TestFlight 19](https://appstoreconnect.apple.com/teams/30f14e2c-c26e-4a6c-86ea-725fec262de7/apps/6825284815/testflight/ios/68a98dd0-d0a1-4583-9bb4-df4a30e83dc3) has an updated online experience via iOS OTA group a081e3f9. Open online and relaunch. The embedded binary still has 16 games. The 1.4.0 draft remains Prepare for Submission. Use 00caf99 or later for the next IPA when free quota resets on January 1, 2027. Retest on iPhone and record evidence before review.

## December 18, 2026 — previous device test versions

- Android 1.4.0 (17) is [available for internal testing](https://play.google.com/apps/internaltest/4701728947947322522). The owner confirmed the device checks and requested submission. The [production change](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing) is in review. Play confirmed “1 change sent for review” for “17 (1.4.0) Start full rollout”. Managed publishing is off. Public availability is pending Google approval. Do not resubmit while under review.
- Apple 1.4.0 (19) remains a 16-game TestFlight build and a manual-release draft. Build number 20 was reserved but no IPA was created. The owner elected to wait for free Expo iOS quota on January 1, 2027. No paid upgrade. Match the Android 17 app source at `2497ebc` (same Expo tree as web `5ac08c8`), unless superseded by the owner. Check the next available build number and complete the real iPhone test and recording before App Review.

## December 16, 2026 — earlier device test versions

- iOS 1.4.0 (19) is assigned to 8Playo Internal QA in TestFlight and saved in [the distribution draft](https://appstoreconnect.apple.com/apps/6825284815/distribution/ios/version/inflight). Open online and relaunch for the `a0afe63` fixes. Keep manual release. Complete the physical-device and review evidence checklist below before submitting.
- Android 1.4.0 (11) is available to the designated internal tester on Google Play. The production track is inactive and closed testing is unchanged. Test the Play installation and include `a0afe63` or later in the next candidate. The embedded build contains the approved UI but predates the two navigation and step-count fixes.

## December 16, 2026 — store handoff for the illustrated library

- The approved home design is embedded in `ee0e052`. Build 18 needs to download and reopen to display it. Build 19 is the first iOS binary with all 16 covers, raised menu and the two studios at first launch. The later `a0afe63` session exit and step count fixes are JS-only.
- App Store Connect lists the free US base price, 175 selected regions, manual release, populated demo login fields and four screenshots each in the checked iPhone and iPad 13-inch sets. Recheck the screenshots against the candidate. Sign-in fields being populated does not verify credentials. Existing App Privacy disclosures include historical data uses. Verify against all versions in circulation before reducing them.
- China mainland: the declaration for runtime AI generation services is Active. There is no generative service in the client or backend. Artwork is packaged and audio processing is local. The separate Security Assessment question needs a determination on distribution of pre-rendered material and any applicable local filings. No assessment or filing documents were provided. See [Apple regional guidance](https://developer.apple.com/help/app-store-connect/manage-compliance-information/view-china-mainland-compliance-information). Do not extrapolate approval for a specific market from the pricing screen.
- [Play Console](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing) reported production access granted, no policy issues and no outstanding App content declarations. Submitted just two availability changes (177 countries/regions plus Rest of World). Play published them on December 16 and confirmed 178 targeted, production inactive. Payments verification remains pending. No live production binary. The existing closed Alpha 6 cohort remains unchanged. The owner-approved single tester was added to 8Playo Internal QA and that list was selected in [internal testing](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/tracks/internal-testing). Confirm fresh Play sign-in, sign-out and a second sign-in, local gameplay, permissions, reporting and deletion on a Play-installed test copy before rollout. No checkout or paid product launch.

## December 16, 2026 — free iOS review candidate

The previous submitted build is not this candidate. Keep the existing com.partybot identifier, free price and manual release. Do not attach any consumable. Use the production build with iOS runtime 1.4.0-free.1 and verify the processed binary in TestFlight.

### Before submitting

- Record the actual build on a physical iPhone on the latest iOS. Start recording before launch. Show onboarding, local play without registration, one full game, creating and signing back into a disposable account, the flag/report and block actions with a second consenting test account, Profile > Stars and permanent deletion. Keep credentials, personal notifications and unrelated users out of the video. Verify the deleted account no longer works. Do not delete the App Review login.
- Also test Sign in with Apple, cancellation and successful revocation on a disposable Apple-linked account, Google sign-in, microphone denial/retry, sharing, account switching, and iPad layouts. Check live server-side filtering and block enforcement in both directions. Ensure a designated moderator is monitoring reports, receiving support mail and acting promptly before opening the social service.
- Verify reviewer credentials in App Review Information, rating responses, 16+ terms, support link, price, store screenshots and App Privacy against the archive. Check linked account, friends, support reports, gameplay and diagnostics collection. Confirm no iOS ads, tracking requests or RevenueCat initialization. Do not remove disclosures still applicable to other distributed iOS versions. Review the media licenses and the final screenshot set before using rights statements.
- Replace the bracketed fields below with verified facts. Check video access in a signed-out browser. Add notes and the video in App Review Information and reply to the November 29 Guideline 2.1 request before submitting.

### Draft App Review notes

1. Physical iPhone demonstration — [review-accessible video URL], [device], [iOS version], 8Playo 1.4.0 build [number]. [Chapter times for launch, registration and login, gameplay, report and block, account deletion.]
2. 8Playo gives friends aged 16 and over a selection of quick party games and group tools on one phone. It also includes individual practice and optional online play.
3. On iPhone and iPad, choose Play locally without an account below the sign-in form, then Games, Color Match and Play Solo. Game Setup adds local players. Tools includes dice, a timer and cards. Sign in with the demo credentials in App Review Information to try online features. In Friends, open Online, find [second demo username], then use the flag to report or block. Profile includes Help & Safety and Delete Account. Use a disposable account for deletion. No sample files are required.
4. Firebase Authentication, Realtime Database and Cloud Functions support accounts, rooms, moderation and game state. Google and Apple provide optional sign-in. Expo and React Native provide the client runtime. Reverse Singing processes audio locally and users can choose to share their recording. All games and tools are free. Stars are earned rewards. There are no purchases, subscriptions or advertising in this iOS candidate. The four catalog products are not offered or submitted.
5. The game catalog and core features are the same across supported regions. Online features require connectivity and an account.
6. This is a casual game. The random selection tools do not accept wagers or provide cash prizes. [Confirm rights for all included art, fonts, sounds and other material, and attach evidence where relevant.]

## December 14, 2026 — free launch (supersedes the paid submission steps below)

- The publisher chose a free launch. Do not submit the four Stars products with this version. There are no paid modes, subscriptions or purchase buttons. Do not enable checkout again without working redemption, verified credits and clear user-facing descriptions. Keep existing balances and the store catalog intact.
- Use only the current free candidates, Android 9 and iOS 17 from `da278bf`, subject to device checks. Do not promote Alpha 6, draft 7, or iOS 14. Verify the actual installed version and make sure the Profile and Settings contain no checkout, restore or subscription actions. Check that old paywall and purchase-detail links return to the games list.
- Android: keep the Alpha group intact until Play decides production access. Choose a consenting internal tester. Do not enable sales for testing. [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) covers all distributed versions, including closed testing. Check what Alpha 6 collects before reducing any disclosures. Check Google login, logout and second login, all games, ads consent, reporting and account deletion using a disposable account. Check Play Console declarations against the free candidate and capture the validation results. Complete the account-wide trader declaration with the publisher. Do not release to production until access and testing are confirmed.
- Apple: [build 17](https://appstoreconnect.apple.com/apps/6825284815/testflight/ios/6de13b95-5d56-48cc-8a9a-e809b91e5da6) is attached to the internal QA group and selected in the manual-release draft. Install it on a current physical iPhone. Record from before launch through sign-up, login, a round of gameplay, flag and Report & Block with a second test account, Profile > Rewards and account deletion on a disposable account. Keep the reviewer account usable. Do not show real credentials. Attach the recording to Review Information, check the review notes, verify that no consumable is attached, and review the privacy declarations before submitting. No purchase screenshot is needed for an unsubmitted product.
- The saved review notes describe free access and the unsubmitted consumables. Do not reinstate the previous paid walkthrough. Check [App Privacy](https://developer.apple.com/app-store/app-privacy-details/) against actual collection, including analytics and advertising SDKs. Confirm the reviewer login works, attach evidence and respond to the November 29 information request before resubmission.

## December 14, 2026

### Before opening sales

- Resolve the promise in `expo/app/purchase-detail.tsx` that Stars buy party perks and tools. Current `expo/src/store/useEconomyStore.ts` and `functions/index.js` show balance updates for rewards and purchases but no corresponding spend operation. A credit-only smoke check does not demonstrate a usable purchase. Before a paid release, verify redemption on a device, including a relaunch, a duplicate request and insufficient balance. If sales are deferred, align the storefront, review notes and purchase entry points with that decision.
- Google Play still has the December 13 production access application under review. Internal draft 7 is saved, with no internal testers selected. Keep Alpha 6 intact. Confirm the intended Play account before enabling [license testing](https://developer.android.com/google/play/billing/test). Check sign-in and the full purchase flow on an installed test version. Only use a test payment method. No real transaction was performed.
- The primary payout method is set. The owner needs to confirm the test deposit. Separately, [Google trader status](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en) requires an account-wide declaration by February 1, 2027. Get the publisher's decision on the public details and compliance certification, then confirm individual app status as applicable. Terms URL for 8Playo is https://8playo.com/terms.
- Apple still lists the prior 1.4.0 submission as Rejected with one November 29 message. The current build selection (14) is not evidence of a second review. The four consumables are in Prepare for Submission. Follow the evidence checklist below using the actual candidate. If selling Stars, [submit the initial consumables with the app version](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/).

## December 13, 2026

### Store review and rollout

- Google Play confirmed receipt of the production access application at 22:26 Istanbul time. See the [Play dashboard](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/app-dashboard). Play Console [Policy status](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/policy-center) showed no issues and App content had no pending declarations. The existing closed Alpha is 1.4.0 (6) in 178 markets. Leave the cohort intact while Google reviews the application.
- Test Google sign-in from a Play-installed copy of `com.partybot` after updating the public Play signing fingerprints in Firebase. Check fresh sign-in, sign-out and a second sign-in. Recheck the production candidate via Play before rollout. Build 6 uses test ads. The [Play bundle library](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/bundle-explorer-selector) accepted production AAB 7 (1.4.0). It is inactive. When production access is granted and testing passes, select that existing bundle in a new release unless a later fix supersedes it. Confirm the Play account's trader declaration separately. The 8Playo merchant profile is set up. The four Stars packs have active Play purchase options and matching Android consumables in the default RevenueCat offering. A payout method and a license tester purchase check remain outstanding. No public Android release is confirmed.
- [Apple review](https://appstoreconnect.apple.com/apps/6825284815/distribution/reviewsubmissions/details/dd1a7922-8d4b-44a3-b45b-7b773ba28082) requested additional information under Guideline 2.1. Build 14 is selected in the [1.4.0 draft](https://appstoreconnect.apple.com/apps/6825284815/distribution/ios/version/inflight) and assigned to the existing internal TestFlight group. The draft remains on manual release.
- Paid Apps, both US tax forms, DSA and MRDP show Active. Account-holder verification for payment is still pending. Upload personal documents directly in App Store Connect. Keep them out of the repository.

### Evidence still needed for Apple

1. Install the current TestFlight build on a physical iPhone running the latest iOS. Use test accounts and keep the supplied review account available. Start the recording **before** launching 8Playo.
2. Record account creation, signing out and back in, gameplay and one multiplayer interaction. Use a consenting test account as the second player. Show the flag, choice of reason, Report & Block and the result.
3. Show Profile > Wallet > Star Packs. Save a clear screenshot showing all four packs with actual localized prices. Capture the purchase flow and verify a single wallet credit through a TestFlight sandbox transaction. Capture separate screenshots if needed to make each product clear.
4. Show Delete Account and confirmation on a disposable account. Keep personal information, passwords, notifications and real payment details out of the footage. Verify the full video plays and matches the submitted build.
5. Add the recording or an accessible link to App Review Information and attach the relevant screenshot to each of the four consumables. Confirm the review login works, select all four purchases alongside the version and resubmit for review. Check the resulting submission status.

## November 29, 2026

### Current store review status

| Store | Version and scope | Confirmed result |
| --- | --- | --- |
| Apple | iOS 1.4.0 (12) | Four screenshots in each of the three device galleries. Submitted one item. [Waiting for Review](https://appstoreconnect.apple.com/apps/6825284815/distribution/reviewsubmissions/details/dd1a7922-8d4b-44a3-b45b-7b773ba28082). |
| Google Play | Android 1.4.0 (5), closed Alpha, Türkiye | Changed the financial declaration to no financial features and resubmitted all 13 staged changes. [Changes in review](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/publishing). |

### Privacy evidence for 1.4.0

App Store Connect confirmed publication of the privacy label for app 6825284815.
The source of truth for SDK declarations was each embedded `PrivacyInfo.xcprivacy`
in the signed build 11 IPA, combined with how the app actually uses those SDKs.

| Data | Why the release handles it |
| --- | --- |
| Names, emails, account IDs | Firebase Auth and native sign-in provide player profiles. Username-only accounts use an internally generated email alias. Google Sign-In's signed manifest also declares phone number, other usage and other data for its own SDK. The app does not ask for a phone number. |
| Social graph | Firebase stores optional in-app friendships and blocks, keyed by UID. This does not require device address book permission. |
| Gameplay and moderation | Multiplayer rooms retain player names, scores and round state. The reportUser function retains the reporter UID and submitted context. Reverse Singing recordings are processed on-device. |
| Purchase history | RevenueCat is explicitly configured with the Firebase UID to validate purchases and provide entitlements, making this data account-linked. Payment card details do not pass through the app. |
| Crash logs | Observability writes sanitized stacks and timestamps to crashLogs under the signed-in UID. App crash reports are therefore linked even though the ads SDK separately declares unlinked crash analytics. |
| Coarse location, ad data, product interactions, device IDs, diagnostics and performance | Native banners request non-personalized ads after UMP eligibility checks. The shipped Google Mobile Ads manifest flags Device ID for tracking and includes advertising and measurement purposes. UMP separately declares service-related processing; the sign-in SDK uses coarse location for security. |

Android uses the [Google Mobile Ads SDK disclosure](https://developers.google.com/admob/android/privacy/play-data-disclosure)
for data collected and shared for ads, measurement and fraud prevention. Login, purchased
entitlements, friends, moderation and gameplay must also be declared separately. The
public account-deletion link is https://8playo.com/delete-account/. OS-initiated exports
of local audio should not be reported as automatic developer collection.

The downloadable [Google Play Data safety worksheet](docs/store-assets/android/1.4.0/google-play-data-safety.csv)
uses the official 763-response template, populated for this release. The template
predates the live console's account-creation questions. Google rejected a direct
import for that reason. The worksheet is an offline record. All answers were
entered and saved in the live console, including username/password, OAuth
and the deletion URL.
The production AAB includes AD_ID and RECORD_AUDIO but does not declare
READ_CONTACTS or ACCESS_FINE_LOCATION. Google Play's Advertising ID declaration
is distinct from Data safety. Neither the worksheet nor saving a draft submits
a declaration to the store.

### Earlier handoff before resubmission

- Apple media is ready at `docs/store-assets/ios/1.4.0`: `iphone` (1206 × 2622), `iphone-large` (1320 × 2868), and `ipad` (2064 × 2752). Each set includes the native Games list, Tools, Memory Grid and onboarding. Apple sign-in expired before these assets could be uploaded; verify the matching slots in Media Manager, select build 12, save and submit.

- **Latest Google decision:** Closed Alpha was rejected after submission under Play Console Requirements (developer account type). The enforcement email distinguishes the organization-account requirement from the Data safety declaration. The previous financial rewards checkbox needs correction or clarification: Stars are a closed-loop game consumable granted for daily use, referrals and purchases. They have no withdrawal or external transfer feature. Check the app category and financial declaration on the live issue, then send corrected changes for review; the last confirmed submission was rejected.

- Source and store binaries: `17cab3e`. Apple received 1.4.0 (11), processed it to Ready to Submit, and the saved version draft shows build 11. The publisher confirmed that DIGIGET produced and has distribution rights to the game covers and onboarding artwork. Tool sounds have documented CC0 sources. Saved the third-party-content rights response and free base download price.
- The initial Add for Review check on build 11 listed App Privacy, a 13-inch iPad screenshot and a medium Dynamic Island iPhone screenshot. App Privacy was subsequently published. The contact, age rating, price and rights checks cleared.
- Simulator verification revealed an Expo Handoff alert at launch. Production build 12 fixes it. [EAS confirmed upload to TestFlight](https://expo.dev/accounts/imehdiamiri/projects/expo-app/submissions/678807e2-3dd0-4d33-a7d8-1789ca44726b). The version draft last verified in App Store Connect still had build 11 selected.
- Play's IARC certificate was issued; the ratings include ESRB Teen and PEGI 12. Saved the target audiences 16–17 and 18+. The service minimum is 16. For online user interaction the [rating authority's guidance](https://support.google.com/googleplay/android-developer/answer/536) excludes multiplayer-only scoring and OS share sheets. Drawing and private written guesses are single-device modes.
- Play Console confirmed completion of Data safety, Advertising ID (advertising, analytics and fraud prevention), and Financial features (daily/referral Stars under rewards and points). No supporting financial documentation was requested. The publisher's 13 changes, including the English listing and closed Alpha release 5, reached **Changes in review**. Türkiye was selected for the closed track. Tester enrollment is still zero; production eligibility requires 12 opted-in testers for 14 days.

### Pre-publication privacy audit notes

| Data flow | Observed evidence | Reconciliation needed |
| --- | --- | --- |
| Accounts and purchases | Firebase accounts accept email and display names. RevenueCat receives the signed-in Firebase UID in `usePaywallStore.ts`. | Purchase history is associated with the account in this integration. Check linked status per category. |
| Friends, games and reports | `useFriendsStore.ts` persists in-app friend requests. `GameSyncService.ts` syncs player scores. The moderation callable accepts reports. | Distinguish the in-app social graph from phone contacts and game reports from customer-support correspondence. |
| Ads | The signed IPA's Google Mobile Ads manifest lists coarse location, device ID, ad data, product interaction, crashes, performance and other diagnostics. It flags device ID for tracking. The app requests non-personalized banners after UMP permits requests. | Reconcile actual collection, sharing, linkage and tracking with SDK documentation and consent settings. Non-personalized ads alone do not establish the answer for device IDs. |
| Sign-in SDK | The Google Sign-In privacy manifest also lists phone number, other data types and usage data. The app configures the web client ID and requests no extra Google scopes. | Determine which SDK declarations apply to the configured sign-in path before publishing either privacy form. |
| Recording | Reverse Singing processes recordings on device and offers optional user-initiated sharing. | Distinguish local processing and OS sharing from data transferred to the developer. |

The SDK evidence above comes from signed iOS build 10. Downloaded the final production IPA, verified its archive integrity and confirmed `com.partybot` build 11. All packaged privacy manifests matched build 10 byte-for-byte. Neither store privacy questionnaire was published as part of this handoff.

The Android reviewer signed into the native app, played a solo Memory Grid round, confirmed Exit and rolled dice in Tools. Five native phone screenshots were saved to the [Android gallery](docs/store-assets/android/1.4.0) and the Play listing. A locally signed APK from production AAB (4) launched into the catalog. On the 2 GB emulator Android terminated multiple processes during boot; relaunch after startup succeeded. End-to-end Play billing on a distributed build remains open.

## November 28, 2026

- Production iOS 1.4.0 (10) is processed and selected in the saved App Store draft. Both builds 9 and 10 show Ready to Submit in TestFlight. Beta information is saved.
- Both platform SDK keys are configured in the production build environment. For Android, the dedicated RevenueCat service account has access only to 8Playo in Play Console. Product and subscription catalog reads passed after enabling the Android Publisher API. Play still returns package not found on the purchase check for the matching `com.partybot` while the release is a draft. Retry on a distributed test build, create the approved store products and verify a test purchase before claiming billing works.

- App Store Connect record 6825284815 and the signed 1.4.0 (9) IPA both use bundle ID `com.partybot`. The two name fields inside the archive are `8Playo`. The TestFlight profile uses preview configuration for testing. EAS Submit delivered build 9 using the owner-approved team key with the Developer role. [TestFlight builds](https://appstoreconnect.apple.com/apps/6825284815/testflight/ios)
- The owner accepted Apple's internal-use API declaration. The submission key is assigned to this app in EAS. The separate In-App Purchase key was validated in RevenueCat for iOS. The public iOS SDK key is configured for EAS production. Android purchase-provider setup, store products and purchase testing remain open.
- Google Play record 4973138042191315995 exists for `com.partybot`. Store settings use Games / Casual, https://8playo.com and info@digiget.com. The English listing draft includes the approved icon and feature graphic. Privacy URL and ads declaration were saved. The Android AAB uses the isolated play-testing channel and test ads. [Play dashboard](https://play.google.com/console/u/0/developers/7431684229153622742/app/4973138042191315995/app-dashboard)
- The Google Play account requires 12 testers enrolled continuously for at least 14 days in a closed test before a production application. The owner has no tester group ready. Remaining public-launch work includes screenshots, accurate store privacy and audience disclosures, trader-status requirements, and production purchase checks. Test builds are separate from public review and production distribution.

## Confirmed preparation — October 21, 2026

- Stable native package/bundle ID: `com.partybot`; public name: 8Playo.
- Apple team DIGIGET LTD, `9R9TPVS9UL`. Account confirms the October 14 Program
  License Agreement was accepted October 21. Stale Connect warning cleared on
  reload. This release task did not accept that agreement.
- Registered the previously absent explicit App ID, description 8Playo, with
  Associated Domains and Sign in with Apple matching existing entitlements.
- Created App Store Connect app **6825284815**, SKU `8playo-ios`, iOS, English
  (U.S.). Version 1.3.0 is **Prepare for Submission**, manual release selected.
  Saved promotional text, description, keywords, copyright, website URLs,
  subtitle "Party Games with Friends", Games / Casual category and privacy URL.
  https://appstoreconnect.apple.com/apps/6825284815/distribution
- Google Play form prepared: 8Playo, `com.partybot` (available), Game, Free,
  English (U.S.). Owner approval requested for Developer Program Policies,
  Play App Signing Terms of Service and US export compliance before Create.
- RevenueCat `da5545b5` has no real provider. iOS form prepared; Save rejects
  missing In-App Purchase P8 / key ID / issuer. Owner subsequently approved
  generating its dedicated Apple IAP key and uploading it only to this project.
  Apple confirms **8Playo RevenueCat** Active / Downloaded October 21. Owner
  confirmed the P8 is in Downloads; exact-file metadata verified without reading
  its contents. Automated file chooser timed out; Chromium upload guidance
  requires Allow access to file URLs or owner selection of the file. No key
  contents entered code/chat/Git; no provider creation claimed yet.
- EAS: Android preview APK `09edb25b-c6aa-4872-b579-6cccdf7ec618` FINISHED,
  1.3.0 / 2. Latest finished iOS `a8fb65ac-1aa5-4750-8243-038b7e31306e` is
  simulator-only, 1.1.1 / 3. Neither is a current store release artifact.
- `credentials:configure-build --platform ios --profile testflight` reached the
  Apple password prompt. Owner enters credentials/2FA directly; browser login
  is separate. No signing completion or new build is claimed.

## Public listing values

| Field | Value |
| --- | --- |
| App name | 8Playo |
| Subtitle | Party Games with Friends |
| Google short description | Party games, quick challenges, and tools for your next get-together. |
| Developer website | https://8playo.com |
| Support | https://8playo.com/support/ |
| Privacy | https://8playo.com/privacy |
| External account deletion | https://8playo.com/delete-account/ |
| Support email | info@digiget.com |
| Category / language | Games / Casual; English (U.S.) |

Support/deletion pages are live: CI/Hosting 39585694057 succeeded from ea23df9;
both paths returned HTTP 200 and were checked in the browser. Updated the iOS
support URL to the dedicated live page and saved. Keep the developer website
on 8playo.com for AdMob app-ads.txt discovery.

## Remaining sequence

1. Verify build 12 has processed, select it in the Apple version draft, and
   upload native screenshot sets to their matching iPhone and iPad slots.
   Check the final App Review validation, including any applicable trader information.
2. After Google's closed release is approved, enroll the tester group, complete
   the closed test and apply for production access.
3. Retry the Google purchase validation on a distributed test build. Configure
   approved products, prices and entitlements, then test purchase and restore.
4. Capture screenshots from actual versions and verify audio, login/deletion,
   small-screen controls, consent/ads and purchases on iPhone/Android devices.
5. Submit the completed store versions and confirm public availability.
   Then connect verified supported store URLs to the existing AdMob IDs and
   verify app-ads.txt/app readiness. A draft Apple ID is not a published listing.

## References

- https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://support.google.com/admob/answer/10564477
