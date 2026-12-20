# Offline card translations

`translationBank.ts` bundles Persian (fa), Turkish (tr), German (de), French
(fr), and Arabic (ar) for all 4,008 built-in cards, keyed by stable card ID.
The first 2,888 come from `cardTranslations.json`. The next 1,000 pair
ten situations with ten prompts in each of ten themed packs. Each row in
`conversationPacks.json` uses en/fa/tr/de/fr/ar order. Never reorder the rows.
The 44 standalone questions in `discussionPrompts.json` and 76 in
`couplePrompts.json` use the same language order. Talk adds 844 including
Psychology and Relationships, Act and Challenges add 100 each, and Couple adds 76.
The deck looks ahead up to 16 cards to space similar prompts when possible.
English remains visible. Selecting a language performs a synchronous local lookup.
No translation endpoint, API key, paid service, network request, or model is used
by the app. Custom user-written cards are not sent anywhere and do not receive
automatic translations. An initially downloaded web app is still required;
offline translation does not guarantee that a never-loaded website opens offline.

## Build provenance and review

Initial legacy drafts were generated locally with M2M100-418M (MIT), using CTranslate2
INT8 on the development computer. Model weights and the Python environment are
not shipped or committed. Model: https://huggingface.co/facebook/m2m100_418M
Converted weights: https://huggingface.co/gn64/M2M100_418M_CTranslate2

These are machine-assisted translations with sampled editorial corrections,
not a complete professional linguistic review. Idioms and culturally specific
prompts may need further editing. `cardTranslationCorrections.json` stores
reviewed source-unit replacements. The 112 relationship scenarios have six
discussion prompts each. In Persian, each fourth prompt is written for that
specific situation. Additional perspective questions use one-based overrides
in `relationshipPersian.ts` when a generic question assumes two opposing sides.
Keep each scene and its practical question on the same row in the original order.

To assemble cached local drafts and corrections, run from `expo`:

    node scripts/assemble-card-translations.cjs <local-cache-directory>

The cache directory must contain `translation-cache-fa.json` and equivalents for
tr/de/fr/ar, each mapping English source units to translated text. This assembly
step does not access the network. Tests enforce complete ID/language coverage.
