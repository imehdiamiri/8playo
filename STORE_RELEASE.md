# 8Playo store publication

## November 29, 2026

- Latest confirmations: saved five Android phone screenshots to the English listing (dashboard then showed 6/11), and saved private Google reviewer access after checking the game catalog. Apple review contact and sign-in persisted after reload; App Information shows 16+. The calculated 13+ was overridden at the publisher's request. Updated public eligibility to 16. The IARC terms were accepted and the Google questionnaire was started.
- Android production AAB 1.4.0 (4) installed as a locally signed universal APK and reached the catalog. On the 2 GB emulator, global low-memory killing occurred during boot; relaunch after startup succeeded. Physical device and Play-signed billing checks remain outstanding. Signed iOS build 10 supports phone and tablet. App Privacy and both required Apple screenshot families remain outstanding.

- App Store Connect's Add for Review validation on the saved 1.4.0 draft reported five missing items: age-rating answers, review contact information, App Privacy answers from an Admin, a 13-inch iPad screenshot and a medium Dynamic Island iPhone screenshot. Review access credentials should also be saved for this sign-in-required app. The current terms set a minimum age of 17; answer the store questionnaires using the actual decks, social features, ads and purchases.
- Google Play showed 5 of 11 setup tasks complete. Outstanding: sign-in details, content rating, target audience, Data safety, financial features and store listing. The console reported zero opted-in closed testers. The Google purchase validation retry still reported package not found, with both catalog-read checks passing.
- Created separate ordinary Apple and Google reviewer identities through Firebase Authentication and verified both with password sign-in. The Google reviewer signed into native Android 1.4.0 (3), entered Memory Grid via Play Solo, flipped a card, confirmed Exit, opened Tools and rolled three dice. Reviewer credentials are encrypted for the current Windows user in ignored local storage. Transfer each login only into its corresponding private store-review form. The forms have not been verified as saved.
- Five native Android screenshots, 1080 × 1920, are ready in [the Android gallery](docs/store-assets/android/1.4.0). They are not iOS screenshots. The previous 2 GB Android emulator launch termination and physical-device purchase tests remain open.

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

1. Complete audience/content ratings, content rights, Data Safety / App Privacy,
   review access and contact details, and the required trader-status information.
2. Finish Play app setup, enroll the closed-test group and run the required test.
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
