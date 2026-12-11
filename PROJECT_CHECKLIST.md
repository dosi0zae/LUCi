# Trip Chain Implementation Checklist

This project is implemented one phase at a time. A phase must be initialized, reviewed, and verified before the next phase begins.

## Phase Gate Rules

- Do not generate the whole product at once.
- Keep each phase scoped to the MVP order from the product brief.
- After each phase, review architecture, readability, scalability, and maintainability.
- Record verification commands and any known limitations before moving on.

## MVP Phases

- [x] 1. Initialize project
- [x] 2. Design system
- [x] 3. Global layout
- [x] 4. Fullscreen interactive map
- [x] 5. Marker system
- [x] 6. Place detail cards
- [x] 7. Trip Chain builder
- [x] 8. Trip publishing
- [x] 9. Trip detail page
- [x] 10. Explore feed
- [x] 11. User authentication
- [x] 12. User profiles
- [x] 13. Social features
- [x] 14. Ranking
- [x] 15. Database integration
- [x] 16. Admin dashboard
- [x] 17. Optimization
- [x] 18. Refactoring
- [x] 19. Documentation

## Phase Reviews

### Mobile Phase BS: Dining Stops in Courses + Natural-Language Course Editing (prototype, 성동구)

Status: In progress (works end to end for 성동구; nearby popup, auto meal slots and other districts are not built)

- [x] Three new place categories 식당 / 카페 / 술집 (`PlaceCategory`, `isDiningCategory`, tone colours, icons incl. a new `WineIcon`, four-language labels). They are **stops, not destinations**: `places` still holds only the 413 sights, so the course generator, Explore, "other places" lists and category sheets never pick a restaurant. `diningPlaces` (`dining-places.json`, written by `build-food-pool.mjs --stage export`) is merged into `getPlaceById`, so a course, a share link, a saved trip or a published trip can hold dining ids.
- [x] Exported data per dining stop: our own tag ids (closed 58-id vocabulary, Gemini, ≥ 2 supporting posts), a popularity band (high/mid), the `hot` search-trend label and the Kakao place URL. No ratings, no post text. 성동구: 540 places (식당 334, 카페 156, 술집 50), 529 tagged.
- [x] Dining stops have no photo (a stock photo would mislead), so every photo spot falls back to the category icon tile. The place sheet shows category, tags, "머무는 시간" and a "카카오맵에서 영업시간·메뉴 확인" link; no fake saved count, no fee/hours cells, no "nearby food" links.
- [x] Taste ranking ignores dining stops; share links resolve dining ids.
- [x] New box at the bottom of the course card (AI recommended courses and others): free-text edits like "카페 하나 더 추가해줘", "마지막 장소는 빼줘", plus three example chips. `POST /api/refine-course` sends Gemini the current stops and candidates (sights within 3 km, dining within 1.2 km, spread by distance and popularity, popularity given as bands not numbers); the answer is constrained to those ids, pinned stops always stay, more than 3 dining stops is rejected, one retry on 429/5xx. Rules in the prompt: food/café requests must come from the dining list (not "카페거리" sights), no two dining stops in a row, popularity is a hint not the decision.
- [x] Verified in the browser: "카페 하나 더" (first try picked the 서울숲카페거리 sight, prompt fixed), a free-text request for a quiet Korean lunch + a café (수북동 + 퍼먼트 added, 서울숲카페거리 removed), "매콤한 점심 + 베이커리 카페" (전자방 + 성수베이킹스튜디오), and "마지막 장소는 빼줘".
- [x] No count limit on dining stops (a food-only course is a valid course); only the 8-stop total remains (Kakao route links take 7). The AI call's own timeout is 30 s because Gemini was answering slowly / with 503 under load; `thinkingConfig` is rejected by this model (400), so it is not used.
- [x] The first course is built to match the wording: `/api/recommend` now reads `focus` (sights / dining / mixed) from the AI intent (phrase list `STRONG_FOOD_PATTERN` only when the AI read fails). `dining` → `buildDiningCourse` (`dining-course.ts`): anchor (named district / landmark / device position, else the densest dining cluster), a spread shortlist of 40 within the radius, Gemini picks 4–6 in eating order from those ids only (meal → café → bar fallback without Gemini). `mixed` → the sights course goes through the same editor as the edit box (`refine-course.ts`, shared by the route and this path). A district with no dining data falls back to the sights course with a one-line note. Verified: "성수동 맛집 카페 투어", "성수동에서 먹는 코스…", "Seongsu food and cafe tour" → dining courses; "경복궁 보고 인사동 걷는 코스" → unchanged; "서울숲 산책하고 전시 보고 점심 먹고 카페 가는 코스" → sights + 식당 + 카페; "이태원 맛집 투어" → sights + the no-data note.
- [x] Dining data now covers 8 districts fully: 성동구 (540), 종로구 (839), 중구 (704), 용산구 (649), 마포구 (1,116), 송파구 (852), 영등포구 (790), 강남구 (1,245) = 6,735 places in `dining-places.json` (4.4 MB). 서초구 has candidates and part of its Naver lookups.
- [ ] Known gaps: dining data covers only the districts above (a course elsewhere gets "no dining data" and the AI changes nothing); tags are shown in Korean in every language; the course's first description line is not rewritten after an edit; Kakao's terms for bundling place names/coordinates in the app are still to be checked before this data is committed; the "nearby" popup in the place sheet, automatic meal slots and a district-split data format are next.

### Mobile Phase CG: Dining Data for 강서구, 양천구, 구로구

- [x] Three more districts exported: `gangseo.json` 592 (식당 409, 카페 144, 술집 39), `yangcheon.json` 309 (205 / 79 / 25), `guro.json` 349 (257 / 60 / 32); 20 of 25 districts in total. Bboxes and dong aliases for the three are in `build-food-pool.mjs`. Naver used 22,415 calls that day (guard 24,750). Gemini spend total about $8.34 of the $12 guard (today's three districts cost about $1.34, far less than the $1-1.5 per district first estimated).
- [x] The last five districts exported: `gangbuk.json` 335, `geumcheon.json` 312, `nowon.json` 415, `dobong.json` 278 (bboxes and dong aliases added to `build-food-pool.mjs`), and `jungnang.json` 378 (식당 286, 카페 69, 술집 23; finished on the Naver quota reset). All 25 districts are done: 14,129 places in total (식당 9,411, 카페 3,424, 술집 1,294). Gemini spend about $9.98 of the $12 guard. The Naver search-trend API returned a 500 once during 중랑구; the stage was re-run after the queue and score, tags and export were redone, so 중랑구 has trend data like the others.

### Mobile Phase CF: Motion Pass (loading card, press and like feedback, first screen, screen transitions)

- [x] Loading: while an AI course is made (`isGenerating`) the first screen gives way at once to the course layout with `CourseSkeleton` (shimmering card in the card's own shape, a line that cycles through three steps - 장소 고르는 중 / 동선 짜는 중 / 식당·카페 곁들이는 중, in four languages - and plain green dots - no numbers - popping onto a placeholder map, centred). On the real map the stops that are new pop in one after another (`marker-pop`, skipped for stops already shown and for reduced motion).
- [x] Feedback: every enabled button gives under the finger and springs back (`scale`, overshoot curve); like / bookmark icons pop and counts roll up when they change (`PopOnActive`, `RollingNumber` in `motion.tsx`, nothing plays on first render); `haptic()` ticks on like / save / bookmark / add / course ready where the browser allows it (Android Chrome; iPhone Safari ignores vibration).
- [x] First screen: logo, title, subtitle, search box and the bottom controls rise in one after another (after the splash on the very first visit, at once later); the logo floats; the glow blobs lean toward the finger (`--px/--py`, each by its own depth) and brighten while the search box is in use; focusing the box grows the capsule with a blue ring and swaps the rotating example for three plain-text examples that rise in (pointerdown is cancelled so tapping one does not blur the box first).
- [x] Screens: a course opened from its card grows out of that card's rectangle (`detail-zoom`, clip-path from the card's insets) and shrinks back into it on close; dragging in from the left edge slides it away like the system back swipe (close past 110 px or a flick); a stop removed from the course slides away and the gap closes (`chain-card-out`); a dragged card lifts (scale 1.035); the big title eases away as the page scrolls (`--title-p`).
- [x] All of it is off under `prefers-reduced-motion`.
- [x] Added afterwards: (1) a blue dot arcs from the tapped "담기" button to the card that joined the course and follows it while the page scrolls (`flyDot`; buttons carry `data-add-source`); (2) the glass cards flash a highlight band that slides with the scroll position and shows while scrolling fast (`updateScrollSheen` sets `--sy` / `--sheen` on the scroller, `.ios-row::after`); (3) tilting the phone moves the first-screen glow (`deviceorientation`; iOS asks for motion access on the first tap, Android needs nothing); (4) the course screen now opens with a big cover photo, and the card's photo grows into it (shared-photo transition: the cover is animated from the card photo's rectangle with a matching crop).
- Verified in the browser pane (which runs in the background, so `requestAnimationFrame` was swapped for a timer in the dot test): dot flight and removal, `--sheen` rising to 1.00 and back to 0, tilt values (20 deg gives --px 0.909), cover photo in place after the transition.
- Dev note: CSS added while `next dev` runs is not served until the server is restarted with `.next/dev` deleted.
- Deploy address: this repo deploys to `https://luci-tripchain.vercel.app` (Vercel project luci-tripchain). `tripchain.vercel.app` is a different, unrelated app.

### Mobile Phase CE: Layout Audit Across the Four Languages, Course Title Position

- [x] Audit: a script walked eight screens (first screen, explore, trip detail, place sheet, course, category sheet, publish sheet, profile) in ko / en / ja / zh at 375 px (and en / ja at 320 px) and looked for elements past the screen edge, text running past its own box, clipped text, headings over the floating buttons, and 3+ line headings.
- [x] Found and fixed: (1) `break-keep` (word-break: keep-all, added for Korean) made Japanese and Chinese sentences unbreakable, so a line ran off the screen (publish sheet subtitle). `<html lang>` now follows the chosen language (`LocaleProvider`), and `html:not(:lang(ko)) .break-keep` falls back to normal breaking; Japanese uses `word-break: auto-phrase` (break between phrases where supported). (2) Japanese explore tabs ("リアルタイムランキング" / "週間ランキング") were 393 px wide on a 375 px screen: labels are now "リアルタイム" / "週間". (3) The course screen's title sat just under the floating profile/explore buttons (48 px vs their 56 px bottom) and could run into them: the header now starts below that row (large-title layout). (4) At 320 px: long placeholders end in an ellipsis, the course title is 24 px (28 px from 360 px up), the profile stat tiles have tighter padding.
- [x] After the fixes all four languages are clean at 375 px and en / ja at 320 px (what remains are `truncate` names that end in an ellipsis on purpose, and Kakao map tiles).
- [ ] Data finding, not fixed: some Japanese place-name translations still contain Hangul (e.g. 吉음駅, 二촌漢江公園, 北漢山둘레길). The translation pass left syllables untranslated; needs a re-translation of the affected names.

### Mobile Phase CD: Sign in with Google

- [x] The profile tab shows Google's own button ("Google 계정으로 계속하기", pill, localized) when `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set; without it the old mock sign-in stays (so the app and local dev work with no setup). `google-auth.ts` loads Google Identity Services on demand and renders the button.
- [x] `POST /api/auth/google` verifies the ID token with Google's tokeninfo endpoint and checks it was issued by Google for THIS client id, is not expired, and has a verified email; it returns `{ sub, name, email, picture }` (garbage tokens get 401, a missing token 400, no client id 503). The rate-limit proxy covers it.
- [x] The account (public profile only, never the token) is kept in `tripchain:profile`. The profile header shows the Google photo, name and email; published courses use the Google name as the author. Sign-out clears it and calls `disableAutoSelect`.
- [x] Done on 2026-11-13: Google Cloud project "LUCi", consent screen (External, Testing), Web OAuth client created; its client id is in `.env.local` (not committed). The client secret is not used by the app.
- [ ] Still to do by the owner: add your own Google account under Audience > Test users (Testing mode only lets listed users in); confirm the client's Authorized JavaScript origins hold `http://localhost:3002` and `https://luci-tripchain.vercel.app`; add `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in Vercel > Settings > Environment Variables and redeploy; reset the client secret (it appeared in a screenshot); switch the consent screen to "In production" before launch. Original steps, for reference: Google Cloud Console > APIs & Services > OAuth consent screen (External; app name, support email) > Credentials > Create OAuth client ID > Web application > "Authorized JavaScript origins": `http://localhost:3002`, `https://luci-tripchain.vercel.app`, the real domain once bought (no redirect URI needed) > copy the Client ID into `.env.local` and the Vercel project's Environment Variables as `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, then redeploy. While the consent screen is in "Testing" only listed test users can sign in: switch it to "In production" before launch (basic profile and email scopes need no Google review).
- [ ] Limits: there is no server session or database yet, so the signed-in state and all data live on this device only (another phone sees an empty profile). A real account needs a backend (e.g. Supabase / Vercel Postgres) and a signed httpOnly session cookie issued by `/api/auth/google`. The privacy notice should mention name, email and photo.

### Mobile Phase CJ: First Screen with the Keyboard Open; Three Live Suggestions

- [x] When the search box is focused only the logo folds away (grid rows 1fr to 0fr, 300 ms) and the top padding shrinks (3.75 rem to 2.75 rem), so "오늘은 어디로 갈까요?", the subtitle and the capsule stay at the top. The language and "바로 탐색하기" buttons no longer ride up with the keyboard (their `bottom` is the safe area only, the keyboard covers them). While the first-screen field is focused and iOS pans the page (`visualViewport.offsetTop > 0`), the shell scrolls back to the top.
- [x] New `src/features/mobile/prompt-suggestions.ts`: exactly three phrases per visit, shuffled. One from the situation (rain / snow / cold / hot from Open-Meteo for fixed Seoul coordinates, otherwise the time of day, a fine day's walk), one from the trend (a festival whose dates include today, 70 % of the time, else one of 13 hand-picked famous places, named in the chosen language), one from the mood (season, weekend or weekday, or an all-weather favourite). Ko / en / ja / zh. The weather is cached 30 min in `sessionStorage`, waited for at most 1.2 s, and the phrases fall back to the time of day without it. The first paint uses the first three fixed phrases (same on server and client), then the live set is set once.
- [x] Changed afterwards (the keyboard covers too much of the screen): the list of three that used to appear while the box is focused is gone. The one rotating phrase under the box now shrinks up into the box and disappears when it is focused (`.example-suck`: 260 ms, translateY -3.25 rem, scale 0.3, fade, same fast timing as the "pop" candidate) and eases back (300 ms) when the box is left. Checked by script in the pane (focus gives opacity 0 / scale 0.3, blur restores it); the motion itself was not watched frame by frame.
- [x] Logo fold is now "쏙" (picked from four candidates): the logo shrinks to a dot (scale 0.08, 300 ms) while its opacity drops about three times faster (120 ms), so it is already invisible while still big and never covers the title; the space it held then closes (360 ms, after 140 ms) and the title, subtitle and box catch up with a springy settle (`.hero-settle`, 18 px, overshoot). Leaving the box pops the logo back with a small overshoot (460 ms). Classes: `.hero-logo-rows`, `.hero-logo-pop`, `.hero-settle` (the `hero-rise` wrapper keeps its own transform, so the pop sits on an inner element). Measured in the pane by sending focusin/focusout (this pane does not give real focus): opacity 0.05 at 120 ms with scale 0.92, 0 at 200 ms; the title dips to 54 px and settles at 56 px.
- [x] Fix: tapping the example did nothing because the example is a button inside `.hero-search`, so its own focus (the first thing a tap does) set "box in use" and the example flew away before the tap landed. Only a text field gaining focus counts now (`onFocusCapture` checks for input / textarea). Checked: focusin on the button leaves `data-focus` false and the click starts the course; focusin on the input sets it. Note: this pane's animation clock is frozen, so the motion was checked by finishing the transitions and reading the end state.
- [x] Calmed down after a phone recording looked "shaky, the whole page wobbles" (the video could not be played here, so this is from the code): removed the springy `.hero-settle` bounce on the title / subtitle / box, so the column now simply glides up with the logo's closing space (380 ms, same curve for the top padding and the grid rows, no delay); removed the `window.scrollTo(0, 0)` that ran on every visualViewport scroll while the box was focused (it could fight iOS's own panning). The logo still shrinks to a dot with its quick fade, and pops back on blur. Still there and possible contributors if it still feels busy: the box's 1.03 spring scale, the blobs' blur change and parallax on focus.
- [x] Reworked again after a phone screenshot (iOS panned the page up, so the title was gone and only the subtitle showed, and the box sat too high to read): when the box is focused the whole header (logo, title, subtitle) folds away and the box sits near the top, `max(4.5 rem, safe-area-top + 2.5 rem)` from the top (72 px in the pane). The rotating example under the box now stays and keeps rotating while typing (the "shrink into the box" vanish is removed, along with `.example-suck`). The gap under the subtitle moved into the header (`pb-8`) so it closes with it. Classes: `.hero-head-rows` (grid rows 1fr to 0fr, 380 ms), `.hero-head-text` (text fades out in 140 ms first, in again on blur), `.hero-logo-pop` (shrink to a dot with a quick fade, pop back). The text-field-only focus guard stays, so tapping the example does not fold the header under the finger. Measured: box top 309 px to 72 px, header height 249 px to 0, example 403 px to 166 px and still visible. Not verified on a real iPhone (iOS may still pan; with the box this high it should have no reason to).
- [x] Third round (phone: "the search box is cut off, it goes up too far"): iOS pans the page up when the keyboard opens, and the box, now much higher, ended up above the top edge. The shell now publishes the pan as `--hero-pan` (= `visualViewport.offsetTop`, only while a first-screen text field is focused) and `.hero-root { translate: 0 var(--hero-pan) }` shifts the first screen back down by exactly that much, so the box stays put wherever iOS pans to. Simulated in the pane by overriding `offsetTop` to 150: the logo lands 43 px and the box 102 px from the visible top. Not verified on a real iPhone.
- [x] The logo no longer disappears: with the box focused it stays above it at half size (5.3125 rem to 2.65625 rem tall, width follows, 380 ms, 1.25 rem gap to the box) and only the title and subtitle fade and fold away. The `hero-logo-pop` shrink-to-a-dot is gone; classes now `.hero-logo-img`, `.hero-logo-wrap`. Top padding while focused is `max(2.5 rem, safe-area-top + 0.75 rem)`.
- [x] Fourth round, replaces the folding and the `--hero-pan` counter-shift above (phone: it judders when the keyboard opens and closes, and after closing the whole screen stayed shifted down, the background following the keyboard). Cause: the counter-shift was only refreshed on viewport events, which iOS barely sends during the keyboard animation, so it lagged and stuck. Now nothing in the layout moves when the box is focused, so iOS's own (smooth) pan is the only movement: the big logo, title and subtitle fade out (opacity only), and a half-size logo (`.hero-mini-logo`, 2.65625 rem tall, absolutely placed 1.25 rem above the box, hidden otherwise) pops in. Removed `.hero-head-rows`, `.hero-logo-img`, `.hero-logo-wrap`, `--hero-pan` and the padding change. Checked in the pane: box stays at 309 px, header opacity 0, mini logo 247 to 289 px. Not verified on a real iPhone: where iOS pans the page to decides where the box ends up; if the small logo is cut off at the top, the gap above the box is the thing to tune.
- [x] Fifth round (phone: "smooth now"; asked for the small logo a bit higher and a more fun swap): the separate small logo is gone. The one big logo now travels: on focus it scales to half and flies down to 2.58 rem above the box (about 21 px higher than the old small logo; `--logo-fly-y` is measured in `onFocusCapture` before anything moves, from the form's top and the logo box's bottom, because the scale origin is the logo's bottom edge), landing with a little overshoot (`.hero-logo-fly`, 560 ms). The title and then the subtitle (50 ms later) scatter upward, shrink and blur out (`.hero-head-title`, `.hero-head-sub`, 200 to 280 ms ease-in); on blur everything plays backwards, the title and subtitle dropping back in with a bounce (160 ms and 260 ms delays) while the logo springs up. Still transforms, opacity and blur only, no layout change, so iOS's own pan stays the only movement. Measured in the pane: logo 85 px tall to 43 px, 41 px above the box (was 20), box fixed at 309 px, title and subtitle opacity 0, all back to 85 px / opacity 1 after blur. The motion itself was not watched (the pane's animation clock is frozen), so check the feel on the phone.
- [x] Tried and dropped: swapping the stacked logo for the horizontal one (`tripchain-logo-horizontal.svg`) with a crossfade. The two are different drawings, so it could only crossfade, never morph; the half-size stacked logo stays. The gap between the small logo and the box is 1.25 rem (23 px measured).
- [x] The rotator cycles through the same three. Checked in the pane: logo folds, title at the top, buttons stay at the bottom, phrases differ per reload, a rain override gives the rain phrase. Not verified: the real iOS keyboard (this pane has none), so check once on the iPhone that the title is not pushed off the top. Most festivals in the data are dated 2025, so the festival phrase rarely appears until the festival data is refreshed.

### Mobile Phase CL: Browser Back Button

- [x] The app is one page whose screens are React state, so the browser's Back (also Android's back key and iOS's edge swipe) left the site. `useHistoryLayers` (`src/features/mobile/use-history-layers.ts`) mirrors the open screens onto the history: each open layer pushes one entry, Back closes the topmost open layer. Layers, topmost first: creator profile, trip detail, publish sheet, optimize prompt, photo viewer, place sheet, category sheet, explore/profile tab, course result. So explore → Back = first screen; explore → trip → Back = explore → Back = first screen.
- [x] A layer closed by its own back/✕ button pops its history entry again (`history.go`), so the stack and the screen stay in step; switching explore ↔ profile replaces rather than stacks; Forward into a closed screen steps back to match.
- [x] Back while a course is still being generated cancels that run (`courseRunRef`) and returns to the first screen; the late response is dropped instead of reopening the result.
- [x] The URL stays `/mobile` (history entries carry `{ tcDepth }` only). Checked in the pane: home → explore → Back, explore → trip → Back → Back, result → explore → Back → Back, the sheet's own back button, Forward, Back during generation. Not checked: on a real iPhone/Android (edge swipe, hardware back key).

### Mobile Phase CV: One Transparency Rule for the Whole App

Why: the app had about ten different whites from 62% to 100% with blurs from 16 to 64 px, set per class. The rule worked out on the map screen now applies everywhere (written at the top of the glass block in `globals.css`).

- [x] Reading surfaces (what is read or acted in) are `--glass-read` (white 95%, dark mode slate 95%) over a 20 px blur with saturate 1.5: `.glass-panel` (sheets, the first-screen search form), `.ios-card`, `.ios-row`, `.ios-menu` (was 97%), `.frosted-overlay` (the language screen, was 50-74% with a 40 px blur), `.tour-card` (the tutorial card keeps a very faint lime/blue wash), and the new `.read-surface` (tight shadow; the map's place card and course tray and the optimize dialog use it instead of their own `bg-white/95|90` + ring + shadow strings). One shared selector sets fill and blur, each class keeps only its own edge, radius and shadow.
- [x] Floating controls are glass: `.map-glass` and `.ios-glass` are now one look (the first screen's language and map buttons, the course screen's round buttons, the explore tab's bottom search bar [was `.glass-panel`], the course card's zoom, optimize and map-switch buttons [were `bg-white/90 backdrop-blur-sm`]). `.ios-glass` only adds its press-in. Both have a dark-mode version now (the map glass had none).
- [x] Scrims are black 35% (the optimize dialog's was 30%; the tutorial's was a pale blue 42% and is now 35% black with an 8 px blur; the photo viewer stays 85%). Badges over photos (MY, 대표, the chain's badge) stay at 80-90%.
- [x] Removed the unused `.tab-floating-panel` and `.glass-card`.
- [x] Follow-ups: the course card's zoom buttons show `PlusIcon`/`MinusIcon` instead of the characters "+" and "−". In dark mode the controls over a map were invisible (white letters on white glass): `.map-glass` now stays white glass with the colour variables put back to light inside it (a map is light in both themes), while `.ios-glass` follows the theme; the explore search bar uses `.ios-glass`, and only a `button.ios-glass` gives under a press. The slanted band of light that slid across the cards while scrolling (`.ios-row::after`/`.ios-card::after`, `--sy`/`--sheen`, `updateScrollSheen`) is taken out everywhere. Checked in dark mode in the pane (course card, map screen).
- [x] Checked in the pane (375x812): computed fill/blur of the first screen, language screen, course card and rows, stop menu, explore tab and its bar, trip detail, share sheet. Not checked: dark mode, the tutorial, the place/category/publish sheets by eye (they use `.glass-panel`, whose values were checked), a real phone.

### Mobile Phase CW: Explore Tab Fixes

- [x] The explore search bar has a clear (X) button when it holds text (same look as the map screen's; the browser's own one is hidden with `.map-search-input`); it empties the field and keeps the focus.
- [x] The blue highlight of the 실시간/전체/주간 bar had stopped gliding: its ResizeObserver was started again at every change of the choice and an observer reports once as soon as it starts, which re-placed the highlight at once and cut the glide. It now acts only when the width really changes (`sliding-tabs.tsx`). The list's slide-in (`tab-slide-in-left/right`) is in place and was running; checked.
- [x] Scrolling back to the top: the bar came down on a 380 ms glide and kept chasing its slot for 600 ms, which looked like a long dive. Coming down is now a 200 ms ease-out chased for 260 ms (measured: it reaches its slot in about 200 ms, no overshoot); going up to the top bar is unchanged.

- [x] Course cards: the like button's heart was the text character "♥" and is now `HeartIcon` (outline, 16 px, like the comment and bookmark icons beside it). The "MY" pill is now a 28 px round badge: the signed-in person's profile picture (`MyPictureContext`, provided by the shell from `account.picture`), or the app's person icon in blue when signed out or without a picture. Checked in the pane with a test account injected into localStorage (removed again).

- [x] First screen glass: its search box, the "지도에서 찾기" pill and the language button (`.hero-search form`, `.hero-root .ios-glass`) are glassier than the rest of the app on purpose, since they float over the drifting colour blobs: white from 62% to 30% to 48% (was 95% for the box, 72-88% for the rest), blur 40 px with saturate 2 and brightness 1.06 (was 20-22 px), bright rim, and a dark-mode version. An exception to the 95% reading-surface rule, limited to this screen.

- [x] Language screen (`.frosted-overlay`): no longer a near-white sheet (95%) hiding the first screen; it is a light veil (white 30%, dark mode slate 40%) over a thick blur (48 px, saturate 1.8), so the first screen's colours swim through, smeared past reading. Taken out of the shared reading-surface rule.

- [x] "다른 장소도 볼까요?": tourist spots, heritage, culture venues and festivals are one group, "명소" (the map screen's word), then 식당 / 카페 / 술집 each on their own (a food-led course lists dining first). Its "더보기" sheet lists the 80 nearest sights of all four kinds together (`PlaceGroup = PlaceCategory | "sights"`; `CategorySheet` now takes a `label` instead of a category).
- [x] Map screen: a drag that started on a pin did not move the map (the pin overlays were `clickable: true`, which makes Kakao keep the map from seeing events that start on them; with many pins around, drags kept dying). They are `clickable: false` now. With a mouse a pin ends up under the pointer again after such a drag and reported a click that opened its card, so a press that moved more than 6 px no longer counts as choosing the pin. Checked in the pane: a drag from a pin moves the map by exactly the drag distance, no card opens, a plain tap opens the card.
- [x] First screen: the map pill and the language button are back to the app's normal glass (like the back button); only the search box keeps the extra-glassy look. Both fade out while the search box is in use (keyboard up), like the terms/privacy links (`.hero-dock`), since on iPhone they rode up over the keyboard.

- [x] Swipe down to dismiss for the category ("명소", "식당"...) sheet and the course-save sheet: the place sheet already had it; the same behaviour is now a hook, `use-sheet-dismiss.ts` (grab handle follows a mouse or a finger; a finger on the body drags too once the content is scrolled to the top; a pull of 110 px or a quick flick closes, else it springs back; the open/close animations are the hook's too). The place sheet still has its own copy of the code, and the share sheet inside the course detail is not covered yet (it has no handle). Checked in the pane: dragging the handle of the 명소 sheet down closes it. Not checked: a finger on the body of the list (needs a real phone). The handle area of the category and save sheets is now the same as the place sheet's, the lower one (30 px tall, the bar 13 px from the sheet's top edge; it was 38 px and 23 px); measured the same on the category sheet and the place sheet.

- [x] Category sheet: the list now runs down to the sheet's bottom edge and fades out over its last 2 rem (a CSS mask on the scroller, the panel's bottom padding taken back with `-mb-6` and given to the scroller as `pb-10`), instead of being cut off above a band of white. The last row is still fully visible when scrolled to the end (checked).

- [x] Place sheet, less in it: the header lost the saved count under the bookmark (892) and the grey circle with the map pin beside the name; the pin is now a plain small pictogram after the address and still fans out the three map apps. The "근처 식당 / 근처 카페" buttons (they searched in a map app) are gone: in their place, for a sight, a row "근처 식당·카페" of our own data, the 8 nearest restaurants and cafés within 600 m (the districts around the place are loaded first, `ensureDiningNear`), each a pill with an icon, the name and the distance; tapping one shows that place's sheet (`onSelectPlace`, and the sheet is keyed by place so it starts fresh). Dining places have no such row. String `nearbyOursHeading` in four languages replaces `nearbyFoodButton`/`nearbyCafeButton`; `getNearbyUrl` in `map-links.ts` is no longer used. The three map apps now open right-aligned under the bookmark and close buttons (they used to cover the description from under the address); the outside-tap close checks both the pin button and the menu.

- [x] The map-app popovers (the course screen's "길찾기" with Kakao + Google, the place sheet's three apps) are one component now, `map-apps-popover.tsx`: a pill of frosted glass (`.map-pop`: white 92% to 80% to 88%, blur 36 px, saturate 1.9, dark-mode version; first made 66-40-54% with blur 26 px, which let the text under it show through the icons) with ROUND app icons (`BrandTile` got a `round` option), 40 px each. It springs open from its top right corner (`map-pop-in`, with overshoot), the icons pop in one after the other with a little turn (`map-pop-item`, 70 ms apart), and it shrinks away when closed (`data-closing`, kept mounted for 170 ms by `usePresence`); reduced motion switches the animations off. Measured in the pane: opens from opacity 0 / scale 0.6, the icons follow in turn, closing plays and then unmounts; in the place sheet it is right-aligned with the close button.

- [x] Popover follow-ups: the icons pop in from the right first (the popover opens from its right edge; `--i` counts from the right). In the place sheet the popover now hangs from the bottom right of the pin that opens it, not from the right edge of the sheet (measured: the popover's right edge equals the pin's, 8 px below it). The "근처 식당·카페" section lists restaurants and cafés in two rows of their own (up to 8 each, nearest first), instead of one mixed row.

- [x] Reordering the stops of a course (the grip handle): the drag was followed by the handle's own pointer events and its pointer capture, and `setPointerCapture` was not guarded. When the order changes React moves the dragged card's element in the page, and a browser drops the capture of an element that is moved, so the drag could stop halfway (card left lifted, the order no longer following the finger); a failing `setPointerCapture` threw out of the handler. Now the drag is followed on the window (`pointermove` / `pointerup` / `pointercancel`, matched by pointer id), the capture is only a try/catch nicety, and the listeners are taken off at the end and on unmount. New: holding a card within 90 px of the top or bottom edge of the page scrolls it (up to 18 px per frame) and the dragged card stays under the finger while it scrolls. Checked in the pane with a 16-step pointer drag: the order followed across three slots, no error, nothing left lifted. Not checked: a real phone (touch scrolling with the handle, the auto-scroll feel).

- [x] App icon tiles (`BrandTile`: the share sheet's KakaoTalk, Instagram, X, Facebook, WhatsApp... and the map-app popovers) are circles now, like the app's round buttons (they were rounded squares, 22%); the `round` option is gone. The KakaoTalk tile had a thin brown rim at its edge (its yellow square is drawn over the brown of the speech bubble behind it, and the anti-aliased edge let the brown through): its mark is drawn at 106% of the tile and the circle cuts the excess. Checked in the share sheet. That did not remove the rim (a brown background under a clipped yellow mark shows a brown fringe at the anti-aliased edge of a circle) and the mark was too big for a circle: the KakaoTalk tile is now yellow with only the brown speech bubble on it (`KakaoTalkTileArt`: the simple-icons path as a mask over a brown square gives the bubble), at 70% of the tile, the way the app's own icon looks. No brown background under anything, so no rim; checked zoomed in. Four brown dots then showed at the corners of the mark's box (the four rounded corners lie outside the path, so the mask let the brown through there): the brown square is now only the bubble's own box, and the bubble is drawn at 84% of the tile so that it is about as wide as the marks of the others (two thirds of the tile).
- [x] Share sheet: "더보기" (and the Instagram tile, which also opens the phone's own share window) no longer closes the share sheet first, so the system share window comes up over it. Dismissing the window leaves the sheet as it was; once something is shared (or the link was copied, where there is no share window) the sheet closes and the "공유했어요" note shows. The other tiles and actions close the sheet as before. Checked with a stubbed `navigator.share` (dismissed: the sheet stays; shared: it closes); the real phone window was not tried.

### Mobile Phase CX: UX Detail Fixes (from the list of 2026-11-23)

- [x] Touch targets: the pin beside the place address, the clear (x) of the explore and map searches, and the grip of a course stop keep their look but are about 44 px (36 x 40 for the grip) to touch, by an invisible `::before` that reaches out of them (checked: a point 6 px outside the grip hits the grip).
- [x] The map-app popovers open as a row of their own instead of floating over the text: right-aligned under the place sheet's header and under the course card's controls, their room opens and closes (`.map-pop-row`, a grid row from 0fr to 1fr), the pill and its icons pop as before. Nothing is covered any more; the text below moves down and back (measured: 74 px). `MapAppsPopover` has an `inline` option; the floating variant is still there.
- [x] The inline popover's room is only what the text below would otherwise lose: `.map-pop-row` is an empty row whose height `MapAppsPopover` sets (pill height + 8 above + 10 below, less the next element's own top margin), and the pill hangs in it by `position: absolute`; no clipping, so the normal shadow is back (the old row had padding for it: 80 px of room, now 52). Measured: pill 8 px under the opener, 10 px above the next text, row 52 px; the text returns to its place when it closes.
- [x] Sideways rows (the "근처 식당·카페" chips, the "다른 장소" cards): (1) the cards of the strips no longer have a backdrop blur (`.ios-row-strip`): the round "add" button on the first cards blinked while the page scrolled (a blurred layer under it inside a masked, clipping row); (2) the sheet's body swipe (`useSheetDismiss`) now lets go of a touch that starts out sideways, so a slightly downward finger on a chip row scrolls the row instead of pulling the sheet; (3) a mouse can drag a row sideways (`useDragScroll`, called once in the shell: press, move, the row follows; the click that ends a drag is swallowed; touch and pen untouched). Checked with a real mouse drag: the row scrolled the dragged 210 px and no card opened. The blink could not be seen in screenshots, so (1) is not confirmed; the finger case (2) is not tried on a phone.
- [x] Start-up screen redone (`intro-splash.tsx`, `.intro-splash*` in globals.css): the blue sheet with the logo crisp in white (it was a blurred glow), then the logo rises to the exact place of the first screen's own logo while it turns from white to the brand blue (the logo is the same SVG shape, cut out of a white block by a mask, so its colour animates), and the blue sheet fades away under it. Web Animations API, about 1.8 s in all. The first screen's logo is hidden (and its float held still) until the splash logo has landed, then takes over at the same spot; the shell's first-visit rise of that logo is skipped for that reason (`heroBaseDelay === 0` keeps it). Without a first-screen logo on the page the splash just fades; with reduced motion it fades without the flight. Measured in a framed copy of the page: the splash logo's last position equals the first-screen logo's (170, 64, 90 x 85) and the colour goes rgb(255,255,255) to rgb(79,141,247). Not tried on a phone.
- [ ] Dining photos (partly in the app): `scripts/fill-dining-photos.mjs` takes Naver image search (the TripChain application in NAVER API HUB has the image API on) for each restaurant, café and bar and has Gemini look at the candidates by the owner's guide (outside, then inside, then food; a few people are fine, a person as the subject is not; food alone is fine when the picture's title names the place; a bar's dark picture is fine when its mood shows; never posters, menu boards, receipts, screenshots, logos, collages, watermarks, shop-product pictures). State and a review page are in `scripts/.cache/dining-photo.json/.html`. **Done so far**: 12,221 of 14,129 places tried (86.5%), 9,769 photos written (69%; after the second 20,000 won top-up, which covered about 5,900 places, so the real cost is about 3.4 won per place and the script's own dollar tally runs about 4 times low) into `dining-data/*.json` (`image` + `photoCredit` "host · 네이버 이미지 검색"); the cards, sheets, course rows and lightbox now show them (`PlacePhoto`/`PlacePhotoThumb`, `referrerPolicy=no-referrer`) and fall back to the category icon when a place has none or the picture does not load. Job-site hosts (alba, albamon, foodnjob, peterpanz, jumpoline) were found among the picks and were taken out and blocked. The run stopped when the Gemini prepaid credit ran out (balance -185 won after the 20,000 won top-up); the real cost per place turned out to be about 4 won, not 1.2, so the last ~1,900 untried places need about 6,500 won. Places skipped after the credit ended were not recorded as "no photo", so a rerun continues where it stopped and the ~2,060 rejected and ~390 "none" could be retried with other queries. Some picks are http (241) and may be blocked on https pages; they fall back to the icon. **Risk accepted by the owner for the alpha**: these are other people's pictures with no licence; before a public launch they are to be replaced (Google, or the category icon). Also `fill-place-photos.mjs --commons` (stage 3 for sights: Wikimedia Commons by position and by name) is at about 360 of 1,103 places tried, stopped for the same reason; its results are not in the data yet. **Update 2026-11-24 (after a third top-up)**: the first pass is finished: all 14,129 dining places tried, 11,133 have a photo (78.8%); still empty: restaurants 18.1%, cafés 24.9%, bars 33.7% (about 2,480 rejected by the judge and about 520 with no candidate, to be retried with other queries after another top-up). `fill-place-photos.mjs` had a flaw: when credit ran out or the request was refused it recorded the place as "no photo"; its judge now stops the run instead (401/402/403 at once, 429/5xx after three tries) and leaves the place unrecorded, so a rerun continues. The Commons stage was run for the remaining sights with a spend cap (`GEMINI_BUDGET_USD`); its result is added to `seoul-places.json` when it finishes (about 2 won per place, not "nearly free", since it uses the same Gemini judge). Gemini balance before that run: 3,263 won; the app's own AI features use the same credit, so keep a top-up of about 10,000 won. **Sights, same day**: Commons stage finished (740 tried, 121 found; 218 in all written: success is low because many small sights have no free-licence photo at all). A new stage 4, `fill-place-photos.mjs --naver` (Naver image search + the same Gemini judge, stricter than dining: https only, the picture's title must carry the sight's name, a title naming another city is dropped, judge must say "this place" with 7+/10, no food/person/poster/map), was tried on 100 (68 found; one wrong, a Busan 하늘전망대, which led to the other-city rule) and then run on the rest: 799 tried, 512 found, 578 in all from Naver. Sights with a photo: 1,165 of 1,484 (78.5%); still empty: 문화재 13, 관광지 227, 문화시설 75, 축제행사 4 (319). Cost about 1,900 won for the Naver stage; balance after: 10,093 won after a 10,000 won top-up. Dining coverage: 식당 7,704 of 9,411 (81.9%), 카페 2,571 of 3,424 (75.1%), 술집 858 of 1,294 (66.3%). **Dining retry, same day**: `fill-dining-photos.mjs --retry [--category 술집|카페]` takes the places that found nothing the first time and searches again with other queries ("name + district + 외관", "name + road name"), only pictures not looked at before, once per place. 술집 406 retried, 210 photos; 카페 about 840 retried, 412 photos (it stopped at the spend cap near the end). Coverage now: 식당 7,704 of 9,411 (81.9%), 카페 2,983 of 3,424 (87.1%), 술집 1,068 of 1,294 (82.5%), all 11,755 of 14,129 (83.2%). Cost about 4,200 won (about 4-5 won per retried place); balance after: 5,901 won (kept above the 4,000 won reserve for the app's own AI). Left for later: 식당 retry (about 1,700 places, about 8,000 won), the 319 sights still without a photo.
- [x] Share sheet: a swipe down closes it (a finger anywhere on it; a mouse on an invisible strip along the top edge; there is no visible handle, as asked earlier); it is its own component now (`ShareSheetFrame`) so the hook can attach to it. Checked with a mouse drag.
- [x] Course-save sheet: the content scrolls inside the sheet and fades out over its last 2 rem, as in the category sheet (it was the whole panel that scrolled, so a mask would have faded the sheet itself). Checked: it scrolls (852 px of content in 666) and carries the mask.
- [x] Hover on the course card's round buttons (optimize, map switch): `hover:scale-105` (their background comes from the glass class, which a hover colour cannot beat).
- [x] Places added from the map screen (not in our data) now travel in a share link: `cp=` holds them (id, name, coordinates, address, category, kind), `decodeCourseFromLocation` validates them (shape, ranges, lengths, at most 20) and registers them before the ids are resolved, and a link made from such a course carries them again. Checked: a hand-made link with `custom-12345` opens with all 3 stops and its name, and the link rebuilt from it holds `cp`. Not covered: the link-preview picture (`/og`) is drawn on the server, which does not have those places, so it shows only the stops of our own data (two of three in the test); the KakaoTalk card uses the same picture.

### Mobile Phase CY: Recommendation Data Quality, and the Course Map

- [x] The description under a course is written again when the stops change by hand (added, removed, swapped; a plain reorder does not count): `/api/describe-course` (new; Gemini flash-lite, one or two sentences in the UI language from the stops' names, categories and areas, which the client sends, so a place found on the map is described too; 15/min, 120/h in `proxy.ts`), called after a 1 s pause by an effect in the shell; the old text is dimmed while it runs and dropped when no new one comes. Checked: deleting the last stop of a course rewrote the sentence for the remaining stops; the route answers in ko/en/ja/zh.
- [x] Hangul left in translations: 163 fields of `seoul-places.json` (ja names 56 and descriptions 43, zh 43 and 17, en 2 and 2) held Korean syllables ("ノ들섬", "經理團길", "Daps십리 Park"). `scripts/fix-hangul-translations.mjs` (dry run by default; `--write`; `--from-source` and `--with-english` for the stubborn ones) sent them to Gemini with the Korean source and accepted only answers with no Hangul: 144 fixed that way, the last 19 (names of people and districts such as 강감찬, 장위, 둘레길) by hand. Now 0 translated fields hold Hangul; the cost was about $0.06 (running total about $16.11). The file's formatting is unchanged (a round trip gives identical text), so the diff is only the fixed fields.
- [x] Course card map: it was locked against dragging (a finger that began on it dragged the map instead of scrolling the page), so it could not be moved at all unless zoomed in. Now on a phone a tap wakes it (it can be dragged and pinched, an outline shows it is awake, a hint "탭하면 지도를 움직일 수 있어요" shows once per visit) and it falls asleep when the page is scrolled, when something else is touched, or after 6 s unused; with a mouse it is always awake. The zoom buttons also wake it. Checked in the pane with touch emulation: locked at first, awake after a tap, asleep after a scroll and after the idle time. Not checked: a real finger.
- [x] Correction: the dining data of all 25 districts is already in the app (commit dd02453; `dining-data/` holds 노원 415, 도봉 278, 중랑 378, 강북 335, 금천 312 places and `districts.json`/`bounds.json` list all 25). The earlier line saying five districts were missing came from an old note; nothing had to be run or paid for.
- [x] Map outline: the awake map's outline (and its clip) follow the card's 24 px corners (`rounded-3xl`, it was `rounded-lg` inside a 3xl clip, so the corners did not meet). Mouse: with a touch-emulated viewport (the Claude pane's phone sizes) Kakao listens for touch events only, so a mouse drag does nothing there while it works in a desktop-sized pane and with a finger on a phone (checked: the map moved on a drag in the desktop pane).
- [x] Travel time: `getTotalMinutes` (the "예상 시간" of the course, the detail screen, the share card and link preview) is the time spent at the stops plus getting from each stop to the next, `estimateLegMinutes` in `mobile-data.ts`: the straight line times 1.3 for the streets; up to 1.5 km of street a walk at 4.5 km/h, beyond that 10 min plus 3 min per km for a bus or the subway. Each stop card says "이전 장소에서 N분" (four languages). It is an estimate (no routing service behind it); the same course went from about 325 to 368 min. Real walking routes would need a routing API.
- [x] Course review (the "planner + critic" step, critic part): after the course is built and the meals woven in, `course-critic.ts` shows a model the finished course (order, metres from the previous stop, tags), a list of nearby alternatives and the request, and lets it swap at most two stops and/or give a better visiting order (sunset or night stops late, brunch early, meals in the middle). Every answer is checked in code: real ids, a sight only for a sight and a meal only for the same kind of meal, no same-spot duplicate, a swap may not lengthen the walk by more than 5 %, a reordering must be a permutation of the same stops and may not lengthen it by more than a third. A changed course gets a new introduction (`describe-course.ts`, shared with `/api/describe-course`); so does a course whose pick step gave no introduction of its own (it used to show the request read's general line, "요청하신 조건에 부합하는 코스가 이미 잘 구성되어 있어..."). Skipped for eating courses (their own builder) and for courses under four stops. The route has `maxDuration = 30` now because it makes several model calls in turn. Checked on eight requests: it ran every time, answered ok on most and made one real swap (뚝섬한강공원 replaced by the nearer 잠실한강공원 for a 송파 river course); the course shows `reviewSwaps` in the response. Cost: about one more flash-lite call per course. Still open from the plan: the planner half (deciding the shape of the day before picking stops) and removing the river-specific rules, which stay as they are.

- [x] Share sheet: a visible handle on top like the place sheet's (6 x 44 px bar, 13 px from the top edge, 30 px area), so it shows that the sheet can be pulled down; a mouse drags it, a finger drags the sheet anywhere. (The first version had an invisible strip because the handle had been taken out on request; it is back on request.)

### Mobile Phase CZ: Place Photos (official sources only, checked by a model)

Why: only 277 of 1,484 sights had a photo, and some were wrong (망원한강공원 showed a bowl of instant noodles): 79 of them came out of an image search (blogs, cafés, news), which is both unreliable and somebody else's picture. Decisions (2026-11-23): official / free-licence sources only, no Google Places photos (they cost on every view), no blog or web-search images; photos stay as links to their source (not copied); dining photos are out of this round.

- [x] Stage 1, the audit: `scripts/audit-place-photos.mjs` looks at every photo with Gemini (is it OF this place, is it a photo that stands for it, 0-10) and checks the source. 277 photos: 163 stayed, 18 official but failed the picture test (festival posters, a spoon from an excavation, a sign instead of the building...), 96 were not from an official source. `--apply` removed the 114 from `seoul-places.json` (kept in `scripts/.cache/photo-removed.json`, a review page in `scripts/.cache/photo-audit.html`). Official hosts (tong.visitkorea.or.kr, www.khs.go.kr) answer with the type "image/jpg", which the first version of the script refused: the type is read from the file's first bytes now.
- [x] Stage 2, filling the gaps: `scripts/fill-place-photos.mjs` finds photos for sights without one from the TourAPI (`searchKeyword2` by name, no area filter, then `detailImage2`; only 공공누리 제1유형) and from Wikimedia Commons through the Korean Wikipedia (CC BY, CC BY-SA, CC0, public domain; never NC/ND), accepts a candidate only if its name matches and it lies within 1.2 km, has the model check each one (must be "yes, this place" and 6 or more), and keeps the credit text with the photo (`photoCredit` on the place, shown under the photo in the large view). Trial on the 60 best-known sights: 21 found (경복궁, 여의도·반포·뚝섬·망원·잠실한강공원, 흥인지문, 광장시장...), 1 refused (남산둘레길: a wheelchair button), the rest had no candidate. 망원한강공원 now has a park photo. Resumable (`scripts/.cache/photo-fill.json`), review page `scripts/.cache/photo-fill.html`, `--write` puts the photos into the data.
- [ ] Next: the "latest photos" (a small gallery), from CC photos on Flickr (commercial-use licences only); a human look at the review page; the dining places stay without photos.

- [x] Map-app popover fixes: (1) its shadow was cut off by the row that clips it: the pill's shadow is tighter inside the row and the row leaves room for it (20 px at the sides, 16 below). (2) The pill's right edge now sits under the right edge of the button that opens it (`alignTo`; measured: the course card's pill and its route button both end at 267 px, the place sheet's pill and its pin at 258 px). (3) The two icons of the course card's route popover (Kakao Map, Google Maps walking directions) did nothing: since the popover became a row in the flow it had no z-index, and the invisible layer that closes the menu on an outside tap (fixed, z-index 10) lay over it and took the taps. The row has `z-index: 20` now. Checked by clicking both icons: each opens its walking-route address. (An attempt to tighten the row with a negative bottom margin had made its row 0 high; removed.)

### Mobile Phase CU: Own Cover Photo, Dialog and Share Sheet Restyle

- [x] Cover photo: the save sheet (코스 확정하기) has a dashed "+" tile at the end of the cover row. It opens the phone's own chooser for an image file (gallery, or take a photo; a file dialog on desktop). `cover-image.ts` shrinks the photo to 720 px on its longest side as a JPEG (a 2000x1500 test photo became 10 KB) because every course lives in localStorage; it is kept as `FeedTrip.coverImage` (data URL), shown on list cards and as the detail cover, and a spot chosen later as the cover (the 대표 button in the detail) takes over again. The photo stays on this device (no upload to a server; there is none), so it is not in a shared link or the link preview.
- [x] The "동선을 최적화할까요?" dialog: frosted, very round card with a tinted route icon and two round buttons (blue action, grey way out) instead of the square default buttons. The share sheet (코스 공유) now uses the save sheet's look: glass panel, big rounded top, 2xl title, white grouped action rows with blue-tinted icons.

### Mobile Phase CT: Map Section (search a place, see what is around it, add stops)

- [x] The first screen's big button is now "지도에서 찾기" with a map icon (was "바로 탐색하기" with an arrow); it opens the map section. The first screen has no explore button any more (explore is reached from the top-right compass once a course exists, where a map button sits next to it). The onboarding step for that button (`tourStep2*`) now describes the map.
- [x] The map section's color is the theme lime #b7e86b, one tone lighter than the old green (the recommender's is blue). Opening it spreads the green over the whole screen from the button (`clip-path` circle from the button's center, `map-reveal` in globals.css), then a big rounded map card (not full screen, 10 px margin) rises in with the search box floating on the map as glass; leaving draws the green back into the button.
- [x] `place-map-screen.tsx`: one search box (`/api/map-search`, Kakao Local keyword + address search limited to Seoul, key stays on the server, own rate limit 40/min in `proxy.ts`); picking a result moves the map there and pins the best-known sights (14) and restaurants (6), cafés (6), bars (4) within 600 m (1 km if thin) from our own data, popping in one by one; filter chips 전체/명소/식당/카페/술집; "이 지역에서 찾기" after dragging; a locate button. A pin opens a card with 자세히 (the place sheet) and 담기. The tray at the bottom is the app's current course: adding a stop uses the same `addToChain` (cheapest insertion, then the shortest order), numbered lime pins and the route line are drawn, "코스 보기" goes back to the course.
- [x] A place found by search that is not in our data can be added too: `custom-places.ts` keeps it (`custom-<kakao id>`, `source: "custom"`) in memory and in localStorage (`tripchain:custom-places`, newest 150), and `getPlaceById` finds it like any other; a "카페 하나 더" refine keeps such stops (the server only knows our own ids, so the client puts them back).
- [x] Follow-ups: the controls of the map section (selected filter, 담기, 코스 보기, the searched spot's pin) are the theme blue, the color of the course they lead to; lime stays for the background and the numbered stops. A found place that is not a restaurant, café, bar, culture venue or tourist attraction (a station, an office, an address) is no longer filed under 관광지: `categoryOfResult` returns null, `uncategorized` is set, it shows a plain map pin and Kakao's own kind text (`categoryText`). Pins were drawn half their width to the right (Kakao measured the overlay before React filled it): they now center themselves with a CSS transform; the map also re-measures its box (`ResizeObserver` + `relayout`). Shadows: floating controls use `.map-glass` (light, tight shadow) instead of the large soft `.glass-panel` one.
- [x] The filter chips' shadows were cut off (a scrolling row clips what leaves it): the row now has padding for them. Reopening the map with a course in the tray starts on that course (`followCourse`): the map fits all its stops and draws the route; what is around the course shows only after "주변 살펴보기" (`exploring`): pins around ALL stops (`findNearby` over several points), the filter chips, and the view widens once to take them in; searching somewhere else leaves the course view. The locate button sits in the bottom stack, right above the card or tray (it was at a fixed height). The course card never got its map when a course began with one stop (started from the map screen or from a place): the map was only created in the first run of an effect that needed two stops, so the card stayed on the constellation and the map switch never appeared (`constellation-card.tsx`, `canDrawMap`).
- [x] The place card now fades up when a pin is chosen and fades down when closed (`map-card-in/out`, `selectPlace` keeps the place while it leaves). Choosing a place by tapping the map itself was tried (nearest Kakao place or address at the tap, `/api/map-search?lat&lng`) and taken out again: Kakao's SDK cannot make the base map's own place labels tappable, so it was a guess at the nearest hit and unclear to the user. Places are chosen by search or by our pins.
- [x] Map screen transparency rule: controls floating over the map (search, chips, round buttons) are glass (`.map-glass`: a diagonal sheen of white from 88% to 72%, a 22 px blur with boosted colors, a bright rim); what is read or acted in (place card, course tray) is white at 95% with a 20 px blur. A faint wash of each chip's kind color and a press bloom were tried and judged too much (taken out); the glass look stayed. Route-line SVG of Kakao no longer takes touches (`.place-map svg`: a course on the map made it undraggable). The whole app was moved onto this rule in Phase CV.
- [ ] Not done: a shared link or a published course that holds such a place (the receiver does not have it, so it drops out); a real phone (pin size, dragging, keyboard).

### Mobile Phase CS: Persona Courses (study of human-made courses)

Why: the recommender's courses lack the coherence of a course a person would make (a "한강 노을" course of three river parks across 7 km, zigzagging over the river). Before building a planner/critic step, 20 courses were made the way people make them, to learn from.

- [x] The 탐색 tab's 20 curated courses are kept in `src/features/mobile/sample-courses.curated-backup.json`.
- [x] Personas: `scripts/fetch-personas.mjs` fetches 400 rows of NVIDIA Nemotron-Personas-Korea (synthetic people matched to Korean population statistics; Hugging Face datasets-server API, 1.8 MB, `scripts/.cache/personas-raw.json`, gitignored); `select-personas.mjs` picks 20 (age band × sex, varied family type, province, job; fixed seed).
- [x] `scripts/build-persona-courses.mjs`: Gemini (`gemini-flash-latest`) plays each persona in three steps: brief (who with, start/end time, districts, what they want and avoid, traits), plan (5–6 stops from ~100 sights and dining spots around the chosen districts with coordinates, hours, best time and story; a timetable with a reason per stop, their own words, and what they gave up), translation of title and line into en/ja/zh. `retitle-persona-courses.mjs` rewrites the 20 titles together so they do not share the same words. `--write` writes `src/features/mobile/sample-courses.json` (extra `persona` field, ignored by the app). Whole run about $0.6 (two runs of 20 plus titles).
- [x] Everything about each persona and course is in `docs/PERSONA_COURSES.md`. The persona data is synthetic.
- [x] What the 20 courses show: 4.1 km walked on average, farthest two stops 2.4 km apart; 5–6 stops, one or two meals and usually a café; the stops of a course sit in one or two neighbouring districts. But the model piles onto a few districts (성북 8, 종로 9, 성동 6 of 20) and onto forest/old-town moods whatever the persona; a first run without district hints sent 15 of 20 to 종로/중구 (`scripts/.cache/persona-courses.run1.json`).
- [ ] Next: use these as the reference set for the planner + critic step of the recommender, and compare the recommender's output on the same personas.

### Mobile Phase CR: Share Overhaul and Official Logos

- [x] Link preview (Open Graph): `src/app/og/route.tsx` draws the picture a chat app shows under a shared link (1200×630, the dark constellation look: title, `N곳 · M분`, up to five numbered stop names, the route). It is made on the server from the place ids and title in the link (dining districts load on demand), in the sharer's language (`lang` param; names come from `localizePlace`). The font is fetched from Google Fonts for only the characters on the card (Noto Sans KR/JP/SC by language) and cached per server instance; with no course it draws a plain site card (`title`, `sub`). `/mobile` has `generateMetadata` (`src/app/mobile/page.tsx`): a link with `?course=` gets the course's title, description (`6곳 · 495분 · 경복궁 → …`) and that picture as og/twitter tags; other addresses keep the site-wide card from `layout.tsx` (`metadataBase` = `NEXT_PUBLIC_SITE_URL` or `https://trip-chain.com`). The KakaoTalk feed message now uses the same picture (1200×630) instead of the app icon.
- [x] A shared link opens the course's own detail screen (what the sharer was looking at) instead of dropping the stops into the viewer's working course. The course is kept on the device as `importedTrips` in `tripchain:profile` (newest 30, same stops = same id `shared-…`), so likes, saves and "recently viewed" work on it; "내 코스로 불러오기" makes it editable. Its author reads "링크로 받은 코스" (not a profile you can open). Texts are taken in the language the device will show (`readInitialLocale`), because the provider applies the saved language after this effect.
- [x] Share sheet: the round "share" button now opens a bottom sheet (`trip-detail-sheet.tsx`) instead of a row of coloured circles: the link-preview picture on top, a sideways-scrolling row of apps (order by language: ko KakaoTalk first, ja LINE first, en/zh Instagram first; Instagram's tile opens the phone's share sheet with the card image because Instagram has no web share link), and a list under it: 링크 복사 (new), 이미지 저장, 더보기 (the phone's share sheet). LINE share added (`sns-share.ts`); the shared link also carries `lang`.
- [x] Saved/Instagram image card (1080×1080 canvas): now lists the first six stop names in two columns and shows `N곳 · M분` under the title, names cut to 12 characters so they clear the logo.
- [x] Official logos: `BrandTile` (`brand-icons.tsx`) puts each mark on its own app-icon tile (rounded square, the brand's own colours, mark unchanged; marks from simple-icons, KakaoTalk's is the yellow square with the bubble cut out on brown, Instagram the gradient). Used by the share sheet (KakaoTalk, Instagram, X, Facebook, WhatsApp, LINE) and by both map menus, so Kakao Map (the real app icon), Naver Map (the Naver mark) and Google Maps (its pin on white) now share one size and shape. The brand colours live only on the tiles, never on whole buttons.
- [x] Checked on the dev server: `/og` for a real course in ko and en; the tags served to a crawler (one set, absolute `og:image`); a shared link opens the detail screen and is stored once; the share sheet and both map menus render; the saved card image lists the stops. Not checked: a real KakaoTalk/X/Facebook preview (needs the deployed domain), sharing from a real phone, `/og` on Vercel (font fetch from Google Fonts at run time falls back to a system font if it fails).

### Mobile Phase CQ: Language Review, Legal Pages, Home Links

- [x] Terms and privacy policy pages: `/terms` and `/privacy` (Korean first, English below; contact dosi0zae@gmail.com; what is collected: Google name/email/photo for display only, nothing stored on a server, courses and saves stay in the browser, prompts go through our server to Gemini, Kakao/Open-Meteo/Vercel named). These are what Google asks for before the OAuth consent screen can go from Testing to In production. `LegalLinks` (`legal-links.tsx`, keys `termsLink`, `privacyLink` in four languages) sits under "바로 탐색하기" on the first screen (the button and the language button moved up 1.5 rem; the row fades out while the search box has focus and never moves, so it does not ride up with the keyboard) and under the Google button on the sign-in screen.
- [x] Dictionary check (217 keys × 4 languages, scripted): no missing or untranslated key, no placeholder or line-break mismatch. Fixed: Chinese and Japanese used half-width `, ! ?` after CJK text (29 lines now full-width `， ！ ？`); two awkward Japanese phrases (`探すやランキング`, `探すフィード`).
- [x] Layout check at 375 px in ko/en/ja/zh (scripted: orphan last lines, clipped or off-screen text, 3-line buttons) over the first screen, language menu, explore, course detail, profile, the course result and the tutorial: the sample course titles left one or two characters alone on a second line in ja/zh and ran to three lines in en. Card titles are now `text-balance` and the long English titles are shorter. Everything else was clean.
- [x] Places without a full translation set (all the new sights) showed a Korean district and tags next to a localized duration. `localizePlace` now localizes district, length, tags (`attribute-labels.ts`: the 20 mood ids), fee and hours from shared tables; name and one line come from `translations` (`scripts/translate-sights.mjs` translated 1,197 names and lines into en/ja/zh with Gemini for about $0.43, merged by `export-sights.mjs`). Restaurant, café and bar names stay as written (like the dining data).
- [x] The AI course title in Chinese had half-translated place names with Hangul left in (`麻포漫游日`): the selection prompt now forbids Hangul in non-Korean titles and a title that still has some is dropped.
- [x] `/terms` and `/privacy` have a sticky top bar (`legal-header.tsx`): the round glass back button of the app (goes to `/mobile`), the document name that fades in only once the big heading has scrolled under the bar, a fade-out at the bottom edge instead of a blurred bar. The bar ignores taps except on the button.
- [x] Google sign-in taken out of Testing (OAuth consent screen: In production, external). Branding saved (app name Trip Chain, home page, privacy policy, terms, authorized domains `luci-tripchain.vercel.app` and `trip-chain.com`); the production server has the client id (`/api/auth/google` answers 401, not 503); `www.trip-chain.com` redirects to the bare domain; the domain is verified in Search Console by a DNS TXT record. Open: Google's "Branding status" still reads "not shown to users" until its branding review runs (check the Verification Center after a day); data access needs no verification (only openid, email, profile).
- [x] `trip-chain.com` is blocked on the office network (FortiGuard "Newly Registered Domain" rewrites DNS to 208.91.112.55); it works from phones and home. At the office use `luci-tripchain.vercel.app`. The block lifts by itself about 30 days after registration (registered 2026-11-17).
- [x] Shared course links no longer carry a local address: opened on localhost or a LAN address (192.168.x.x, 10.x, 172.16-31.x, `.local`), `shareOrigin()` in `course-share.ts` makes the link and its preview picture point at `NEXT_PUBLIC_SHARE_ORIGIN` (default `https://trip-chain.com`; to open such links at the office, where that domain is blocked until about mid-December, set it to `https://luci-tripchain.vercel.app` in `.env.local`); on the live site the link still uses the page's own address.
- [x] Share sheet "more" (the phone's own share sheet) now passes the link alone (`shareLinkOnly()` in `trip-detail-sheet.tsx`): before, it attached the card picture and a title/text, so KakaoTalk showed three messages (picture, link preview, text). Now it is one link preview built from the page's own tags (`src/app/mobile/page.tsx`). The picture is still shared by the Instagram button (`shareTrip()`), and "save image" is unchanged. Checked with `navigator.share` stubbed (it receives only `url`); the real phone sheet is not tried.
- [x] Share audit, every target now hands over the link alone so each app builds one preview card from the page's own tags (`sns-share.ts`): X (`url` only, was text + url), WhatsApp (text is just the link, was title + link), LINE (`url` only, was url + text), Facebook and copy-link were already link-only, KakaoTalk keeps its own card with the "내 코스로 불러오기" button, Instagram keeps the card picture (it has no link-share). `og:url` added to the shared-course page. Checked on the Vercel address: title, description, `og:image` (1200x630) and `twitter:card` are in the server HTML, and the Twitter, Kakao, Facebook, WhatsApp and LINE crawlers get 200 for the page and the picture. Not tried on real phones or in the apps' own link debuggers (Facebook, LINE and X cache a preview per link, so test with a link they have not seen); `trip-chain.com` itself could not be fetched from this PC (office network).
- [x] Request understanding, first round (`/api/recommend`): the sentence "양재, 광운대역, 디지털미디어시티역에서 출발… 만날 위치의 저녁 실내 코스 4시간 이내" came back as a 7-hour course around 광운대역 with outdoor stops (found when the Gemini credit had run out and then again after the top-up). Now: (1) several starting points (`meetingPoints`, or 2+ stations with 만나/중간/사이/출발 as the fallback) are each looked up on the map and the course is built around their middle, with a note saying so; (2) a total time limit (`maxMinutes`, read from the words first: `N시간 이내`, `N분 안에`) lowers the stop count up front and cuts the finished course to fit (least-known stop first, never below 2) with a note; (3) `indoorOnly` / `outdoorOnly` are hard filters in `getScoredPool` (recommend-engine.ts), not just a score. `scripts/check-recommend.mjs` is the regression list (4 sentences with the rule each must keep; add every misread sentence there). Not done yet: showing the user what was understood (chips) and asking when a request cannot be met, a bigger model for the intent step, logging misread sentences.
- [ ] Request understanding, second round (in progress): the intent step now runs on `gemini-3.8-flash` (`INTENT_MODEL`, thinking "low", about 2.5 won a call vs 1.1; its price is promotional only through 2026-12-31 and doubles on 2027-01-01, so decide before then; `GEMINI_INTENT_MODEL` overrides). The sentence's own words now win over the model's read for 실내/야외 (the model once marked a rainy-day indoor request as outdoor-only), and the course editor (`refine-course.ts`) takes `indoorOnly`/`outdoorOnly` so it cannot add an outdoor stop. The regression script reads `place-enrichment.json` like the app (without it, places whose indoor mood comes from the enrichment looked outdoor). Log to Google Sheet: the sheet "TripChain 추천 로그" and an Apps Script web app (token-checked POST that appends a row, GET that returns rows for Claude) were made in the owner's account; deployed by the owner. Built and checked end to end (a recommendation row and a feedback row both landed in the sheet): `src/features/mobile/log-sheet.ts` (token POST, removes email/phone-like text, cuts lengths), `/api/log`, one row per recommendation written from `/api/recommend` with `after()`, and the smile / frown row (`recommend-feedback.tsx`, `SmileIcon`/`FrownIcon`) with the label "이번 추천", right under "코스 확정하기" (it unfolds from under the button when it scrolls into view, found by an IntersectionObserver, because at load time it is below the screen and the unfold was never seen; grid rows 0fr to 1fr, the grid gap cancelled while folded; the label and the two buttons rise in one after another, the reasons and the write-your-own field fold open and rise in, the chosen side pops once, the thank-you line rises in; none of it with reduced-motion): both buttons stay after an answer (the chosen one is white with blue text) with the thank-you line under them, so the choice can be changed (each answer is its own log row; the review takes the latest per sentence); a smile is one tap; every answer (a smile, or a frown with a reason) gets the same line "의견 감사합니다."; tapping the chosen side again takes the answer back (the line goes away and, if it had been sent, the log gets a "withdrawn" row), a frown opens three reasons ("추천이 이상해요" / "조건을 안 지켰어요" / "직접 작성"). Env vars `TRIPCHAIN_LOG_URL` and `TRIPCHAIN_LOG_TOKEN` are in `.env.local`; **they must also be added in Vercel (Settings > Environment Variables) and redeployed, or production logs nothing**. Conditions the course could not keep (`unmet`: time, fewer, meeting) are logged and also said in the course text. `/privacy` now says the sentence and result are logged (no account or device id; email/phone-like text removed). Sheet rows 2-5 are my tests. Still to build: the scheduled weekly review that reads the sheet (GET with the token) and grows `check-recommend.mjs`.
- [ ] Not checked: the place sheet, publish sheet and settings tab in every language, real-phone rendering, the quality of the AI-written course reasons in ja/zh.

### Mobile Phase CP: Sample Courses Rebuilt

- [x] The 24 generated sample courses (8 themes × 3 anchors, categories picked greedily, sights only) are replaced by 20 curated ones in 탐색: `scripts/build-sample-courses.mjs` holds the list (title, one line and en/ja/zh text, 3–4 named sights each) and writes `src/features/mobile/sample-courses.json`. For each course it picks a meal near the middle sight and a café near the last one (popular, trending first, within 1 km) and orders the stops so the whole walk is shortest with the meal after the same sights and the café last (same rule as the route optimizer). Courses run 1.2–4.8 km. Re-run the script after the place data changes.
- [x] `mobile-data.ts` builds `seedFeedTrips` from that file (ids `seed-0` … `seed-19`; the old `seed-<theme>-<variant>` ids are gone, so a sample course someone liked or saved before disappears from their list). Likes, comments and rank still follow the sights' fame score. Opening a sample course loads its dining districts on demand (`openTripId` in the dining-load effect of `mobile-app-shell.tsx`).
- [x] Checked on the dev server: 탐색 lists 20 courses; the 조선 왕실 course opens with 창경궁 → 창덕궁 → 익선요록 (식당) → 종묘 → 시애틀커피하우스 (카페), 345 min, map and stops shown.

### Mobile Phase CO: "Shortest Route" Made True

Report: the route button and the "이미 가장 짧은 동선이에요" note claimed the shortest walk, but generated courses were up to 30 % longer than the shortest order (measured with a brute-force check over real courses). Three causes, all in `recommend-engine.ts` / `api/recommend/route.ts`:

- [x] The day-order penalty (0.6 km for every pair of stops against the shape of a day) let a visibly longer walk win; the richer `bestTime` data of the new places triggered it much more often. It is now 0.005 km a pair: a tie-break only.
- [x] With meals in the course, only the sights were ordered (as if the meals did not exist), which left detours to and from the meals. `optimizeRoutePreservingPins` now chooses the sight order by the length of the WHOLE route, meals kept in their places (lunch after the same number of sights, café last), pinned stops fixed.
- [x] The server wove a meal and a café into the course after ordering the sights and never re-ordered. `/api/recommend` now re-orders after the weave (sights and mixed courses). The button, the auto order on add/swap and `isRouteOptimized` compare plain distance (`dayAware = false`), tolerance 0.03 km, so "already the shortest" is true.
- [x] Checked over 8 generated courses (brute force): every one equals the shortest route with meals kept (0.0 % over); before, 3 of 9 were 2–28 % over. The shortest route with meals free to move is still up to 18 % shorter, so a course that has meals now says "식사 순서를 지킨 가장 짧은 동선이에요" / "식사 순서는 그대로 두고 동선을 가장 짧게 정리했어요" (ko/en/ja/zh keys `optimizeDoneMeals`, `optimizeAlreadyMeals`).
- [ ] Open question for the user: should meals be allowed to move for a truly shortest walk (a café or lunch could then come first)?

### Mobile Phase CN: Sights Data Rebuilt With Evidence

The old sights list (413 places from TourAPI, 문화재청 and a Kakao dig) had bad fit: museum objects as places, hotels and cinemas, a club street for day courses. It is rebuilt the way the dining layer was: collect widely, score with independent evidence, have Gemini judge from a closed vocabulary, then spot-check.

- [x] Scripts (all write to `scripts/.cache/`, gitignored): `discover-sights.mjs` (Naver blog titles for each district's "가볼만한 곳" queries → Gemini names the places each post is about → Kakao keyword search; `run-sights-discover.mjs` runs all 25), `resolve-unmatched-sights.mjs` (names that missed in their own district searched across Seoul and filed under the district of their address), `build-sights-pool.mjs` (stages: candidates = Kakao AT4/CT1 grid, rules = free sort into venue/park/street/route/nightlife/exclude, merge = Kakao list + blog names, duplicates folded, parts of a place and neighbourhood/station names set aside, naver = blog count per candidate, score = mentions and tier strong/weak/none, verify = Gemini include/exclude with a reason code, app type, mood tags, energy, best time, duration, indoor/outdoor, one-line story), `run-sights-pool.mjs`, `export-sights.mjs`.
- [x] Numbers: 25 districts, about 4,300 candidates, 1,904 with enough blog evidence judged by Gemini, 1,376 included. A first-day cost of about $1.5 in Gemini and about 7,700 Naver calls. Gemini's monthly spend cap in AI Studio stopped the run once (429 "spending cap"); raising it resumed the run.
- [x] Export: `node scripts/export-sights.mjs` writes `seoul-places.json` (413 → 1,484 places) and `place-enrichment.json`. An old place that is the same place as a new one (within 200 m and sharing a name part, or one name holding the other within 700 m) keeps its id, photo, description, translations, fee and hours; the new judgement adds moods, energy, best time, duration and story. 175 old places matched. An old place that matched nothing is kept only if the new pipeline never saw it (a heritage site or TourAPI spot the Kakao scan and the blogs both missed: 종묘, 건청궁 …) and it is not an object in a museum, a hotel, cinema, spa, shop or visitor desk. The old places that were kept for that reason or dropped only for lack of blog evidence (88; festivals, 문화재청 사적 and the ids the engine names are not judged) went through the same Naver count and Gemini judgement as the new ones (`export-sights.mjs --prepare-old`, then `build-sights-pool.mjs --tag -old --stage naver|score|verify --all`): 38 kept, 15 dropped, 23 rescued from "no blog evidence". In the end 112 old places stay unmatched and 126 go (6 museum objects, 51 not sights, 22 no blog evidence, 21 duplicates, 6 excluded by verification, 15 judged out, 4 parts of another place, 1 area). Dropped and kept lists: `scripts/.cache/export-dropped-old.txt`, `export-kept-old.txt`. The script always reads the originals from `scripts/.cache/backup/` (restored from git HEAD before the first export; it never overwrites them), never its own output.
- [x] New places have id `sight-<district code>-<Kakao id>`, `source: "sights"`, no photo (the category icon tile shows), no translations (name and one-line story stay Korean in other languages, like the dining stops), fee "무료" or "정보 없음", hours "정보 없음". Clubs and live clubs are `nightOnly: true`: `getScoredPool` leaves them out unless the request is for the night (`startTime` night or the 야경 attribute).
- [x] Checked on the dev server: six prompts return courses mixing new `sight-…` places with old ones (e.g. 마포 산책 = 경의선숲길, 마포새빛문화숲, 양화진역사공원; 강서 가족 = 방화근린공원, 서울물재생체험관, 서울식물원); no console errors; `tsc` and `lint` pass.
- [ ] Not done: a human spot check of about 100 places (the one-line stories come from Gemini's memory and can be wrong); translations of new places (about $0.5 of Gemini); photos for new places; the 24 sample courses; the few well-known places Kakao registers under another name (경의선책거리, 남산서울타워, 홍릉숲).

### Mobile Phase CM: Tab and Bookmark Icon

- [x] `src/app/favicon.ico` was still the default black Vercel triangle, so browser tabs and bookmarks showed it. It is now rebuilt from the "Trip" home-screen icon (`apple-icon.png`) at 16/32/48/64/256 px, plus a matching `src/app/icon.png` (256 px). The home-screen icon itself (`apple-icon.png`) is unchanged. Checked on the dev server: all three `<link rel="icon">` tags resolve to the new files. Browsers cache favicons hard, so an old tab or bookmark can keep the triangle for a while (a hard reload or re-bookmarking refreshes it).

- [x] The route map's zoom (+ / −) and re-centre buttons moved from the top-right to the top-left corner of the map (same height, `left-2 top-2` in `constellation-card.tsx`); the route-optimise and constellation-view buttons at the bottom right are unchanged.

### Mobile Phase CK: Glassier Tutorial

- [x] Intro: the black overlay is gone. The app shows through a frosted scrim (`.tour-scrim`, 16 px blur, light blue tint) behind one big glass card (`.tour-card`: 32 px corners, lit top edge, a lime and a blue wash, 32 px blur) holding the logo, title, subtitle, the app's usual flat blue "튜토리얼 시작하기" with its soft blue glow (`.tour-primary`, no gloss gradient) and the skip link. The card rises in with `hero-rise`.
- [x] Steps: the dark `box-shadow` overlay is replaced by the same frosted scrim with a rounded window cut out by an animated `clip-path: path(evenodd, ...)` (same commands each step, so the window glides between targets), a lit white ring (`.tour-ring`) around the target, and a `.tour-card` tooltip. "1 / 2" became progress dots (the active one stretches), the next button is the same flat blue with glow, the previous button stays `ios-btn`.
- [x] Dark mode variants for the scrim, card, ring and dots. Checked in the pane (375 px, light mode): intro, step 1, step 2, no console errors. Not checked: dark mode on a device, and Safari's handling of the clip-path glide (if it does not interpolate there, the window simply snaps).

### Mobile Phase CI: Map No Longer Hijacks Scrolling; Explore Tabs

- [x] The route map (`ConstellationCard`, used on the course screen and the course detail) starts locked: not draggable, no wheel or pinch zoom, and while locked a `.map-locked` class forces `touch-action: pan-y` on the map and every element inside it (Kakao puts `touch-action: none` on its own inner elements, which is what stopped the page from scrolling when a swipe started on the map). The +/- buttons still zoom; zooming in past the whole-route level (`fitLevelRef`) unlocks dragging, and the "전체 동선 보기" button locks it again.
- [x] Verified in the browser pane: every element in the map computes to `pan-y` while locked; the class drops on zoom-in and returns on "전체 동선 보기". Not verified: the actual drag itself (this pane cannot drag a Kakao map at all, not even a control map that is always draggable), so check once on a phone that swiping over the map scrolls the page and that a zoomed-in map can be panned.
- [x] Explore tabs are now "실시간 랭킹 / 전체 / 주간 랭킹" (`EXPLORE_SORT_ORDER`, swiping follows it), three equal-width segments so the default "전체" sits exactly in the middle (centre 187 px on a 375 px screen); the line under the heading ("... 코스 순서예요") and its three strings are gone.

### Mobile Phase CH: Own-Styled Google Button

- [x] The sign-in screen no longer uses Google's drawn button (a thin iframe that cannot be restyled). The app draws a 56 px white-glass pill with the official colour "G" and "Google로 계속하기" (four languages, `googleContinue`); tapping opens Google's account chooser popup through the OAuth token client (`requestGoogleAccessToken`, scope `openid email profile`, `prompt: select_account`). The script is fetched when the screen appears so the popup opens straight from the tap; closing the popup is silent, any other failure shows `googleSignInFailed`.
- [x] `POST /api/auth/google` now takes `{ accessToken }`: Google's tokeninfo must say the token was issued to this app's client id (`aud` / `azp`) and has not expired, then userinfo supplies sub, name, photo and a verified email. Bad or foreign tokens get 401, missing client id 503.
- [x] Course screen cover photo is full-bleed: edge to edge and up under the status bar (it cancels the page's own padding with negative margins), 17 rem tall, only the bottom corners rounded (24 px); the back button floats over it with a faint dark shade at the top. The shared-photo transition crops the cover to the card photo's square shape (`scale = max(w ratio, h ratio)` plus a clip) and ends with the bottom-rounded clip.
- [x] Same client id and authorized origins as before, nothing to change in the Google console. Not tried end to end by the assistant (it needs a real Google sign-in): check once on a phone and on the computer.

### Mobile Phase CC: Glass Style for the Sheets and the Tutorial

- [x] Place sheet: 32 px top corners, 22 px name, 15 px description (`break-keep`), facts in an `ios-row` card, tinted round buttons for the map / bookmark / close controls, nearby food / cafe as 48 px `ios-btn` capsules, a capsule comment field, 56 px pill actions. Map picker and toasts use the opaque `ios-menu`.
- [x] Trip detail: 28 px title, glass stat tiles, glass stop rows (56 px photo), "..." menu and share menu as `ios-menu`, 56 px glass floating buttons (active ones solid blue), capsule comment field. Category sheet: 32 px corners, 24 px heading, 128 px photo cards. Publish sheet: 24 px heading, rounded inputs, glass visibility options, 56 px pill buttons. Tutorial: larger intro, `ios-menu` tooltip, spotlight rounded to match the capsules.
- [x] `PlacePhotoThumb` / `PlaceThumb` large size now has 16 px corners.
- [x] Fixes found while testing: the horizontal "other places" rows (and the profile's saved places) clipped the cards' shadows into a hard grey rectangle; `PlaceScroller` now pads the scrolling box (12 px at the sides, 8 px on top, 24 px below) and gives the space back with negative margins, and the cards in a strip use `.ios-row-strip` (a tight shadow with negative spread that fits in that room; the first padding of 4 px still cut the wide shadow at the left edge). Places with no photo of their own used a random `picsum.photos` stock picture (a broken image when that service is unreachable, and misleading anyway); `getPlaceImageUrl` now returns null for them and every view (`PlacePhoto`, `PlacePhotoThumb`, the lightbox, category sheet, swap rows) falls back to the category icon tile.
- Not changed: share-card canvas (image export), the Kakao share popup, the brand-coloured share icons.

### Mobile Phase CB: Public-Launch Basics (https images, API rate limit)

- [x] Photos: most sight photos were `http://` (183 visitkorea, 67 khs.go.kr, 8+2 daum/kakao). A browser may refuse these on an https page. `secureImageUrl` in `mobile-data.ts` upgrades the four hosts that were checked to serve the same files over https (tong.visitkorea.or.kr, www.khs.go.kr, t1.daumcdn.net, t1.kakaocdn.net); every photo goes through `getPlaceImageUrl`. Verified: 0 http and 16 https image requests on a course. Other hosts (a few news sites) are left as they are.
- [x] `src/proxy.ts` (Next 16 replaces `middleware.ts`) counts every `/api` request per client address: `/api/recommend` 10 per minute and 80 per hour, `/api/refine-course` and `/api/search-trips` 15 / 120, any other route 20 / 200; over the limit it answers 429 with `Retry-After`. The app already survives that (the first course falls back to the plain builder with its notice). Verified: 10 requests pass, the 11th to 13th get 429 with `Retry-After: 60`. `RATE_LIMIT_DISABLED=1` switches it off.
- [ ] Limits: the counters live in each server instance's memory, so on Vercel every warm instance counts on its own (this stops a script hammering the site, it is not an exact global limit). For an exact limit use a shared store (Upstash Redis or Vercel KV) with the same rules. A daily spend cap on the Gemini key itself (Google AI Studio) is the other half of the protection and is a console setting for the owner.
- [ ] Still open before launch: privacy notice for location use, Kakao Local terms check, og:image / share preview, PWA install.

### Mobile Phase CA: Glass Style for the Explore and Profile Screens

- [x] Floating profile / explore / back buttons are 44 px `ios-glass` circles (explore sits at `right-[4.25rem]`). Explore: 24 px heading, 15 px subtitle, glass segmented tabs (`SlidingTabs`, also used in the profile), a 56 px glass search bar with 16 px text.
- [x] `TripFeedList` cards use `ios-row` (96 px rounded cover, 19 px title with `break-keep`, 14 px author/area, 14 px stats, 24 px rank badge). Profile: 64 px avatar, 20 px name, glass stat tiles, saved-place cards at 144 px, larger language chips (`ios-btn`), a pill sign-in button.
- [ ] Not done: place sheet, trip-detail sheet, category sheet, publish sheet and onboarding tour still use the old flat style.

### Mobile Phase BZ: iOS-Style Glass Redesign of the Course Screen and a Lighter First Screen

- [x] New surface classes in `globals.css` (`ios-card`, `ios-row`, `ios-pill`, `ios-btn`, `ios-btn-on`, `ios-menu`, with dark-mode variants): big radii, frosted fill with a bright top edge, tinted round controls instead of outlined buttons. Modifier classes (`ios-row-pinned`, `ios-row-dragging`) come after their base so no utility has to fight them (`cn` does not merge Tailwind classes).
- [x] Course card: 28 px glass card, 28 px title with `break-keep`, request line and summary at 14 px, reason at 15 px; radius −/+ in one capsule, refresh/navigate as 40 px round buttons; the edit box is a capsule with 14 px chips; the map sits in a rounded frame.
- [x] Stop rows: one glass row each (56 px photo tile, 17 px name, 15 px subtitle). Swap stays a visible button; pin and delete moved into a "⋯" popover (opaque, `ios-menu`). Drag handle, `data-chain-id` and the swap panel are unchanged in behaviour; swap rows use 48 px photos and 15 px names. "코스 확정하기" is a 56 px pill. "다른 장소도 볼까요?" has a 22 px heading, 16 px group labels and 144 px cards.
- [x] First screen: kept the logo, the colour blobs, the rotating example, the lime "바로 탐색하기" and the language button; title 32 px, subtitle 16 px, a capsule search field (44 px send button), the example prompt stays plain text (a grey pill around it was tried and dropped). The bottom row is now two frosted-glass controls at the same height: the 48 px language button and a "바로 탐색하기" capsule with a chevron icon (the ">" characters were removed from the four `quickBrowse` strings); text in the theme lime (`--success`) with a white arrow in a circle of the same `--success` lime; the language button uses a filled "A / 文" translation icon, `LanguageIcon` (`.ios-glass`; blue and a darker olive were tried and dropped as off-theme).
- [ ] Not done: the explore tab, profile tab and sheets still use the old flat style; the bottom tab bar is unchanged.
- Dev note: after adding CSS to `globals.css` while `next dev` was running, the served stylesheet stayed stale; stopping the server and deleting `.next/dev` fixed it.

### Mobile Phase BY: Recommendation Rework (course flow, diversity, richer Gemini context, course titles, enrichment overlay)

- [x] `buildChain` no longer round-robins over categories. Each pick is re-scored by `flowAdjustment` for its place in the course: first stop favours the well-known anchor, last stop favours a wind-down (evening/night, low energy), kind/district/mood repetition is penalised, indoor and outdoor alternate unless the request chose one, one lesser-known "find" (fameScore < 55) is rewarded in the middle, and distance from the previous stop costs a little. Several asked-for categories still take turns.
- [x] Route order (`orderByRoute`) adds `DAY_ORDER_PENALTY_KM` per pair against the shape of a day (morning places first, night last); it uses `bestTime` when a place has it, else a category guess (문화재 early, 축제행사 late).
- [x] `/api/recommend`: Gemini now chooses from 28 top candidates plus up to 12 lesser-known ones, each with moods, minutes, energy, bestTime, hours, story when the place has them. The prompt asks for a day with a shape (opener, change of pace, wind-down), no three of the same kind/district/mood, one "find", and returns a course `title` plus the reason. Dining courses return a `title` too. The course card shows the title with the request below it (`courseTitle` is bound to the request it answered). Example prompts were removed from the title instruction because Gemini copied them.
- [x] Enrichment overlay: `place-enrichment.json` (id → moods, energy, bestTime, durationMin, story) merged over `seoul-places.json` in `mobile-data.ts`, so new or replaced data keeps its signals. `attribute-vocab.json` is the shared mood vocabulary (intent parser, scoring and script use the same list; added 커플, 예술, 자연, 이색, 로맨틱). `scripts/enrich-places.mjs` fills it for any place without an entry (`--dry-run` shows count and cost, nothing is sent without `--yes`, resumable, `--source <file>` for new data, shared Gemini spend guard). Run on all 413 current places: 69 calls, about $0.15 (total Gemini spend $7.00 of the $12 guard); every place now has 3-6 moods, energy, bestTime, a measured duration (12 distinct values, 15-240 min) and a one-line story, and the engine and the selection prompt use them with no code change.
- [x] The rhythm of a request is read by the AI from the whole sentence, not keywords: `variety` (focused/mixed), `pace` (relaxed/balanced/packed), `startTime` (morning…night) join the intent. `focused` switches off the kind/district/mood/"find" rules ("궁궐만 쭉" gives four palaces); `relaxed` favours low-energy places, weighs distance double and asks for 3-4 stops, `packed` asks for 5-6; an evening/night start penalises daytime-only places. The same rhythm is passed to the Gemini selection, which follows it. Verified: "궁궐만 쭉" → 4 palaces, "저녁 먹고 야경 … 여유로운" → 3 sights, "알차게 하루 종일" → 6 sights.
- [ ] Next: when the new sights data arrives, run `node scripts/enrich-places.mjs --yes --source <new file>`; the engine, the Gemini prompt and the matching pick the new fields up with no code change. Not done: showing `story` in the place sheet, a sights-only offline fallback with dining, a time-of-day request ("저녁에 시작") feeding `bestTime`.

### Mobile Phase BX: Dining Data for 관악구, 강동구, 은평구

- [x] Three more districts exported (`gwanak.json` 501, `gangdong.json` 451, `eunpyeong.json` 418), 17 districts in total; bboxes and dong aliases added to `build-food-pool.mjs`. Naver used 22,992 calls that day (guard 24,750); Gemini spend total about $6.85 of the $12 guard.
- [ ] 8 districts left (강북, 강서, 구로, 금천, 노원, 도봉, 양천, 중랑), each needs a bbox and dong aliases first.

### Mobile Phase BW: Dining Data for 서대문구, 성북구, 동작구; Root Redirect

- [x] Three more districts exported (`seodaemun.json` 470, `seongbuk.json` 452, `dongjak.json` 401), 14 districts in total with `bounds.json` updated. Naver used 19,030 calls that day (guard 24,750); Gemini spend total about $5.40 of the $12 guard.
- [x] `next.config.ts`: `/` redirects to `/mobile` so a bare domain opens the app; `DEV_LAN_ORIGIN` (in `.env.local`) lets a phone on the same Wi-Fi open the dev server.
- [ ] 11 districts left (강동, 강북, 강서, 관악, 구로, 금천, 노원, 도봉, 양천, 은평, 중랑), each needs a bbox and dong aliases first.

### Mobile Phase BV: Walkthrough Fixes (meal order, translations, near-duplicates)

- [x] Route optimisation keeps a course's shape: `optimizeRoutePreservingPins` reorders only the sights; each restaurant/café/bar stays after the same number of sights it followed. Before, "최적화하고 확정" moved the café to the first stop.
- [x] Restaurants/cafés/bars are localized: `dining-tags.ts` has the 58 tag ids in ko/en/ja/zh (+ minutes format); `localizePlace` translates district, duration, tags and description for dining stops (names/addresses stay Korean). Course/trip rows show "식당 · 한식 · 60분" instead of "용산구 · 60분 · 정보 없음".
- [x] "다른 장소도 볼까요?" cards show the distance from the course; sights are limited to 4 km (nothing across the river).
- [x] Near-duplicate stops: places within 250 m, or within 800 m with the same first two letters of the name (롯데월드 …, 남산 …), count as one spot when a course is built and in the list handed to Gemini.
- [x] Edit chips follow the course ("저녁에 술 한잔할 곳 넣어줘" replaces "점심 먹을 식당" once it has a restaurant). The swap panel only loads neighbouring dining districts for dining stops.
- [ ] Not done: exact-distance walking times between stops, translated sight names for sights without translations (some show Korean area in English UI), explicit data-quality filter (a bridge, 한남대교, appears as a 송파구 bar).

### Mobile Phase BU: Dining in Default Courses, Similar Swap Candidates, Dining under "다른 장소도 볼까요?"

- [x] Default (sights) courses now get a meal and a café: `weaveDefaultDining` (`dining-course.ts`) puts one restaurant after the middle sight and one café at the end, each picked within 0.9 km of the stop it follows (popular / trending / tagged ranked first, one of the top 3 at random). Skipped when the request is about eating (already handled), already holds dining, there is no dining data near the stops, or the request rules it out (`NO_DINING_PATTERN`: "식당 빼고", "no restaurants"…). Adds a one-line note to the reason in four languages. Example: sight, sight, 식당, sight, sight, 카페.
- [x] "X 대신 갈 만한 곳": `rankReplacementStops` now offers only the same kind — a restaurant gets restaurants, a café cafés, a bar bars (within 1.5 km, shared tag ids, popularity/trend as tie-breakers); a sight gets sights of its category with overlapping tags. Dining districts around the stop are loaded first (`ensureDiningNear`).
- [x] "다른 장소도 볼까요?" and the "더보기" sheet list 식당 / 카페 / 술집 within 1.5 km (sheet: 3 km, top 60) of the course, well-known first; dining-led courses list them before the sights groups. Dining cards use the category icon tile instead of a stock photo.
- [x] `dining-data/bounds.json` (district bounding boxes, written by the export) lets the app load only the districts near a point.
- [ ] Not changed: the offline fallback (`startCourse`, used by the "near me" button) still builds a sights-only course; swap/other-place lists only show dining for the 11 exported districts.

### Mobile Phase BT: Per-District Dining Data, Loaded on Demand

- [x] `dining-places.json` (5.5 MB, 11 districts) is gone. Each district now exports to `src/features/mobile/dining-data/<code>.json` (e.g. `seongdong.json`, ~250–670 KB); `dining-data/districts.json` maps all 25 district names to their code. `build-food-pool.mjs --stage export` writes only the current district's file (no merge step); the `scripts/.cache/dining-<구>.json` copies are no longer written.
- [x] Dining ids are now `dining-<code>-<kakaoId>`, so the file to load is readable from the id. Old-format ids (`dining-<kakaoId>`) in a browser's saved/published trips no longer resolve and are silently dropped (only dev data existed).
- [x] `dining-store.ts`: lazy per-district loader (`ensureDiningLoadedForIds`, `ensureAllDiningLoaded`), `getPlaceById` reads it once loaded. The app shell loads the districts for the course, swap candidates, bookmarks and published trips, and re-reads places when one finishes (`diningVersion`); `/api/recommend` and `/api/refine-course` answers are awaited into the store before the course is drawn; share links accept dining ids and load their district. The server loads every district on first use (`buildDiningCourse`, `refineCourseCore`).
- [x] Verified: the first page load fetches only a 7 KB manifest chunk (no district data); a share link with 성동구 ids loads just `seongdong.json` and shows the four stops; `/api/recommend` still returns a 성동구 dining course; `tsc`, `lint` and `next build` pass. Adding a district needs no code change beyond its export.
- [ ] Not tested: a course that mixes districts on a slow network (brief gap before the second district's stops appear).

### Mobile Phase BR: Food/Café/Bar Pool Pipeline (multi-district queue)

- [x] `scripts/run-food-queue.mjs <구> …` runs every stage per district and resumes from the cache: `node scripts/run-food-queue.mjs 마포구 송파구 영등포구`. Naver stops at 99 % of 25,000/day (exit 2); Gemini stops on its per-day free quota (about 500 calls, resets 17:00 KST), saving score + export first; Gemini timeouts only fail that batch. Café/news lookups only for places with 10+ matching blog titles. Districts: 성동, 종로, 중구, 용산, 마포, 송파, 영등포 (bounding boxes are generous, the address text decides; dong aliases such as 인사동/북촌/서촌/홍대/송리단길).
- [x] Per-district exports go to `src/features/mobile/dining-data/<code>.json` (see Phase BT).
- [x] Gemini is on prepaid credits (402 = credits depleted; the pipeline stops and saves). Token use and a running USD total are logged (`[gemini] …` line, `scripts/.cache/gemini-spend.json`); the pipeline stops before the budget `GEMINI_BUDGET_USD` (default 12) is passed. Measured: about $0.8–1.5 per district, no thinking tokens (송파·영등포·강남: 1,216 calls ≈ $3.1).
- [ ] Next: Naver is now the bottleneck (~10k calls per district, 25k/day): finish 서초구, then 광진·동대문 and the remaining 14 districts (bounding boxes still to add); (per-district lazy data is done, Phase BT); check Kakao's terms before public release.

### Mobile Phase BR (original prototype): Food/Café/Bar Pool Pipeline (성동구)

Status: In progress (성동구 data collected, scored and tagged without Google; the answer-key check is next)

Direction: the product stays culture / sightseeing / hot-place courses; food and cafés (bars included) are side stops. The pool is not a full restaurant DB — it feeds a "nearby" suggestion where the AI picks from real candidates, and the score is one input, not the decision.

- [x] `scripts/build-food-pool.mjs --district 성동구` (everything lands in gitignored `scripts/.cache/`). Stages: `candidates` (Kakao Local, recursive map grid because one query caps at 45; 성동구 **4,216 places**, 247 big chains flagged) → `naver` (Naver API HUB search: blog + café + news; the old developers.naver.com search API closed to new apps on 2026-07-30) → `brands` (Kakao keyword search over Seoul to count branches) → `trend` (Naver Datalab via API HUB, 4 places + 1 anchor query per request so ratios compare) → `verify` (Gemini name check) → `tags` (Gemini, closed vocabulary; written, not run yet) → `google` (needs a key; skipped) → `score` (writes `food-성동구-report.json/.csv`).
- [x] Why titles are matched, not totals: Naver matches loosely (the dong alone satisfies most posts), so plain-word names ("집밥", "제일") showed millions of hits. A post counts only when the brand name is in its title; the loose total is scaled by that share. Posts naming the brand AND this branch's dong tell branches apart.
- [x] Signal score (no Google): 70 × (0.65 blog + 0.35 café percentile within the kind, blog count reduced by the ad share) + up to 24 for searches (growth 14 + volume 10) + up to 6 news − 20 × ad rate − 10 if the newest post is older than ~18 months − 10 if the name check is unclear. Max in 성동구 is 95, spread evenly instead of piling up at 100. `hot` label: surge ≥ 2×, rising ≥ 1.3×, falling < 0.7×.
- [x] Verdicts: `top` (best 20 % of a kind), `low`, `review` (everyday-word / ≤ 2-letter names, or the AI says the posts are not about one venue), `chain` (6+ places with the name in Seoul, or the big-chain list — listed and scored but never `top`; 2–5 places = small local group, ranked normally). Known: 한정선 (7 branches) lands in `chain` although it is the hottest spot; the threshold is a guess.
- [x] Blog / café snippets (≤ 12 per place) are kept in the local cache as raw material for tagging; they are never committed or shown.
- [x] Tag vocabulary agreed (58 ids in 8 groups: meal, cuisine, café type, bar type, mood, situation, info, space; no course-linked tags). Tags need ≥ 2 supporting posts, else the place stays untagged.
- [x] Naver search quota (25,000/day) is tracked in `scripts/.cache/hub-usage.json`; a stage saves and stops at 99 %.
- [ ] Known gaps: same-name branches get equal scores (로우커피스탠드 ×2); chain tier can hide a surging spot; blog counts alone can't separate everyday-word names that the AI check misses; no answer-key validation yet.
- [ ] Next: run tags (20 places first), answer-key check (about 20 well-known + 20 unknown places), human review of the CSV, then the AI-chooses nearby suggestion (candidates by distance, popularity passed as bands, AI picks and explains, server validates ids) and the platform rework for food and cafés.
- Google ratings are never committed (their terms don't allow keeping Google content in our own dataset): the in-app version would query Google on demand.

### Mobile Phase BQ: Nearby Food and Café Links in the Place Sheet

Status: Complete

- [x] First tried "근처 식당 / 근처 카페" pills between the course cards; they made the route look broken, so they were removed. They now live in each place's detail sheet (tap a stop's name): two pill links under the facts that open a map-app search centered on that place — Naver Map for Korean (`?c=lng,lat,16`), Google Maps for the other languages (`getNearbyUrl` in `map-links.ts`; 4-locale labels). No restaurant data is stored yet; this is the cheapest first step toward meals/coffee (next: curated nearby picks, then full categories).
- [x] `tsc --noEmit` and `lint` pass; verified the course list contains only cards again and the sheet shows both links with the right search URLs.

### Mobile Phase BP: Crisp Top Fade (iPhone Home-Screen App)

Status: Complete

- [x] Reported on an iPhone home-screen install: the top band looked smeared. Cause was our own scroll fade (a 10 px blur + semi-transparent white gradient across the status-bar area and the floating buttons, so cards showed through as a ghost), not Safari. The fade behind the floating controls is now solid page background down to 66 % of its height and then a short fade, with no blur — on the main screens and on the course detail page.
- [x] `tsc --noEmit` and `lint` pass; checked at a 375 px viewport.

### Mobile Phase BO: Type Scale Retuned for Phones

Status: Complete

- [x] The app felt small on a phone, so the scale was raised — first by a blanket 110% root size, which overshot (names and titles got too big). Replaced by explicit steps in a Tailwind `@theme` block in `globals.css` (root back at 100%): text-xs 13 · text-sm 15 · text-lg 17 · text-xl 22 · text-2xl 24 · text-3xl 28, with 11 px (`text-[0.6875rem]`) for tiny marks. Arbitrary px sizes were converted to rem (text, chips, radii, logo, text max-widths) so they follow the root size. Feed card titles may wrap to two lines.
- [x] Checked at a 375 px viewport (no horizontal overflow on home/explore/course); measured sizes: 11 / 13 / 15 / 22 / 28.
- [x] `tsc --noEmit` and `lint` pass.

### Mobile Phase BN: Explore Header

Status: Complete

- [x] The "탐색" title sits to the right of the floating back button on the same line (centers match at 32 px) and scrolls away with the content; the subtitle is centered, and the live-ranking subtitle now reads "지금 가장 인기있는 코스예요." (en/ja/zh reworded too).
- [x] The 전체/주간 랭킹/실시간 랭킹 pill stays in the page until it reaches the back button's line, then a floating copy pins there (above the white fade; the in-flow one turns `invisible` so nothing jumps), scroll-detected in the shared scroll handler (`exploreTabsRef`, `EXPLORE_TABS_PIN_TOP`).
- [x] The Explore switch order is 전체 · 실시간 · 주간 (swipe order follows).
- [x] Subtitle is 14 px. Explore "전체" is now ordered by the user's taste (`taste.ts`): a profile built from the places they saved (weight 2), courses they saved (1.5) and courses they liked (1) votes for categories, districts and tags; a course scores by how much of its places' category/district/tag match, +1.5× the share of its places the user saved, + a small popularity nudge (cold start = popularity); ties → newer. The taste is snapshotted when Explore opens, so cards don't jump while liking/saving; it refreshes on the next visit. Gemini search results keep their relevance order. Subtitles: 전체 "나의 취향을 반영한 코스 순서예요.", 주간 "주간 인기있는 코스 순서예요." (rank score), 실시간 "실시간 인기있는 코스 순서예요." (likes+saves+comments); en/ja/zh reworded.
- [x] `tsc --noEmit` and `lint` pass; verified the title/back alignment, centered subtitle, and the pinned pill after scrolling.

### Mobile Phase BM: Swipe Between Sections

Status: Complete

- [x] Swiping the content under a pill tab bar moves to the neighbouring section (left swipe = next, right swipe = previous; stops at the first/last): the five profile sections and Explore's 전체/주간/실시간. New `useHorizontalSwipe` hook (`use-swipe.ts`): needs 56 px of mostly-horizontal travel (1.6× the vertical), works with touch and mouse drags, and ignores drags that start in a horizontally scrolling row (`.place-list-scroll`), a text field or `[data-no-swipe]`. The slide-in direction and the tab highlight follow the swipe.
- [x] `tsc --noEmit` and `lint` pass; verified left/right mouse swipes on Explore (0→1→0) and on the profile (→ the next sections).

### Mobile Phase BL: Saved vs. Liked Cleanup and Settings Tab

Status: Complete

- [x] "찜" is gone: saving a place and saving a course are the same action (bookmark icon, "저장"). The profile's 저장 tab now holds both saved courses and a "저장한 장소" strip; the 저장 stat counts courses + places. Place-sheet strings changed from 찜/ブックマーク/Bookmark to 저장/保存/Save (zh already said 收藏). ♥ 좋아요 stays a separate public reaction (it feeds the ranking), shown in its own tab.
- [x] New 5th profile tab "설정" (sliders icon, `SlidersIcon`; `tabSettings`): the language picker moved there from the bottom of the profile page. Tabs: MY · 저장 · 좋아요 · 최근 본 · 설정 (the gliding highlight and slide animation cover all five).
- [x] `tsc --noEmit` and `lint` pass; verified the five tabs, the saved tab with the places strip, the language chips only under 설정, no "찜" left in the UI.

### Mobile Phase BK: Profile Controls and "Beta" Removal

Status: Complete

- [x] Profile screen controls follow the Explore tone: the sub-tab bar (MY / saved / liked / recent) is a pill `SlidingTabs` (now accepts icon labels, `ariaLabel`, and `fullWidth`) with the gliding highlight; "로그아웃" is a pill (`Button` got a `shape="pill"` prop; default stays 8 px); the three stat cells use the cards' 16 px radius.
- [x] Switching the profile sub-tabs (and the Explore 전체/주간/실시간 switch) also slides the list below sideways: it enters from the right when moving to a later tab and from the left when moving back (reusing `tab-slide-in-right/left`, keyed per tab so it replays; not on first render). The profile tab icons were enlarged to 20 px ("MY" to 14 px).
- [x] Removed every "Beta" label (first screen under the logo — logo moved down 20 px so the title stays put — and the "Trip Chain Beta" kicker above the course-page title).
- [x] First-screen "바로 탐색하기 >" is 14 px; the language button is a round white floating control like the others; AI icon unified (`AiSparklesIcon`, 20 px in the search submit button, replacing the lightbulb).
- [x] `tsc --noEmit` and `lint` pass; verified the profile tab bar highlight tracks all four options.

### Mobile Phase BJ: App-wide Type Scale

Status: Complete

- [x] One scale for the whole mobile app: 30 hero · 24 trip title / tour intro · 20 page & section titles · 18 item names, card titles, dialog titles, stat numbers · 14 body, values, buttons, tabs · 12 labels, meta, captions · 11 micro marks only (badges, counts, AI pill, chips). Off-scale values were folded in: `text-base` (16) → 18 (feed card titles, optimize dialog title, tour step title), 13 px → 14 (sliding tabs), 10 px/9 px → 11 (badges; the lime route chip on course cards grew from 16 to 18 px to hold the digit).
- [x] Root cause of the unevenness: the global unlayered `button { font: inherit }` overrode every Tailwind text-size/weight utility put on a `<button>` (they rendered at 16 px/400 whatever the class said). The button reset moved into `@layer base`, so classes on buttons now apply — buttons use their intended size/weight (e.g. the shared `Button` is 14 px semibold). Inputs/textareas/selects keep the unlayered reset and the 16 px floor on purpose (iOS Safari zooms on focus below 16 px), so they sit outside the scale.
- [x] Measured the rendered sizes on the home, course, explore, trip detail, place sheet and profile screens: only 11/12/14/18/20/24/30 (plus 16 for inputs) remain; the lone 10/9 px text is the Kakao map's own scale label.
- [x] `tsc --noEmit` and `lint` pass.

### Mobile Phase BI: Lighter Place Sheet, Place Comments, Swipe to Dismiss

Status: Complete

- [x] The place detail sheet drops its many boxes: header (photo, category, name wrapping to two lines if needed, address), one map pictogram button beside the name that fans out round Kakao/Naver/Google logo buttons (like the share menu; `NaverIcon` added to `brand-icons.tsx`; outside press closes it), the saved count in small type under the bookmark icon, the description with a small sparkle marking the AI summary, then the facts in hairline-separated cells (visit time | fee on one row, hours full-width below), comments, and the add button.
- [x] Place comments: each place has its own comment thread (stored in the same local `userComments` record, keyed by place id, so it persists in `tripchain:profile`) — available from the course screen and from a course's detail page. With 2+ comments an "AI 요약" pill appears; it calls the new `/api/summarize-comments` (Gemini, 2–3 sentences, no invented content, comment text treated as data) and shows the digest in a soft card, which hides itself when a new comment makes it stale. i18n: `commentSummarizeButton`, `commentSummaryLoading`, `commentSummaryLabel`, `commentSummaryFailed`.
- [x] Swipe down to dismiss: drag the grab handle (mouse or touch), or on touch drag anywhere while the sheet is scrolled to its top; past 110 px (or a quick flick) it slides away, otherwise it springs back.
- [x] New `AiSparklesIcon` (the familiar big-star-plus-two-small-stars "AI" mark) replaces the sunburst `SparklesIcon` everywhere it meant AI (place summary marker, comment digest, Explore search); the sunburst stays only on the map's constellation toggle.
- [x] Place sheet type scale made explicit: 18 px name · 14 px body/values/buttons · 12 px labels/meta/author/links · 11 px only for micro marks (AI pill, saved count). Several buttons ("자세히 보기", "AI 요약", "코스에 추가", "예매하기") were silently rendering at the browser's 16 px/400 because the global unlayered `button { font: inherit }` beats Tailwind utilities set on the `<button>` itself; their typography now sits on an inner span.
- [x] `tsc --noEmit` and `lint` pass; verified the new layout, posting two comments, the AI digest (API ~2 s), spring-back on a short drag and dismissal on a long one.

### Mobile Phase BH: Course Cover Photos

Status: Complete

- [x] Feed cards show a real photo of one of the course's spots instead of the abstract category tile (80 px, 10 px radius to sit inside the card's corners). `FeedTrip.coverPlaceId` (optional) holds the author's pick; `getTripCoverPlace` falls back to the first spot with a real photo, then the first spot. `PlacePhoto` (non-button photo with icon fallback) is used in the feed and the publish sheet.
- [x] Choosing the cover: the publish sheet has a "대표 사진" row of the course's spot photos to tap (default = first with a photo); for the author's own courses the detail sheet shows a "대표" badge on the current cover spot and an image button on the others to switch it (saved with the trip).
- [x] The district label in feed cards is plain text aligned with the title's left edge (it was a padded badge).
- [x] i18n: `coverBadge`, `setCoverAria`, `publishCoverLabel`, `publishCoverHint` (4 locales).
- [x] Course detail sheet: tapping a spot's name/info opens that place's detail sheet inside the detail page (same `PlaceSheet` as on the course screen: photo, summary, hours, map links, bookmark, "코스에 추가"). Adding from there puts the spot into the user's current course (starting one if none) and shows a "코스에 추가됨" toast. `TripDetailSheet` takes `bookmarkedPlaceIds`, `chainIds`, `onAddPlaceToChain`, `onToggleBookmarkPlace`.
- [x] Course detail sheet: the docked "← 뒤로" header became the same floating round back button as Explore/Profile, with the "내 코스" tag floating at the top-right and the white fade appearing behind them on scroll (content clears them with top padding).
- [x] `tsc --noEmit` and `lint` pass; verified the feed photos, alignment (area and title share the same left), and switching the cover in the detail sheet updates the feed card.

### Mobile Phase BG: "내 코스" Badge Placement

Status: Complete

- [x] In feed cards (Explore, profile lists) the "내 코스" badge sits at the card's top-right instead of beside the district badge — same top inset as before and the same inset on the right as the card's left padding (measured 15 px top/right). The title row stays clear below it.
- [x] `tsc --noEmit` and `lint` pass; verified in the browser.

### Mobile Phase BF: Simplified Explore Screen

Status: Complete

- [x] Removed the list/map toggle and the map view: Explore is just the list. Deleted `ExploreMap` (`explore-map.tsx`), the map state, the geolocation effect and the `viewList`/`viewMap` i18n keys.
- [x] The 전체 / 주간 랭킹 / 실시간 랭킹 switch is centered under the subtitle.
- [x] The search field is a floating pill at the bottom over a white fade (the list keeps bottom room so nothing hides behind it).
- [x] The sort switch is a pill-shaped `SlidingTabs` (`sliding-tabs.tsx`): the highlight glides to the chosen option (300 ms ease-out, measured from the buttons, no motion under reduced motion).
- [x] Free-form search: after a 600 ms pause, `/api/search-trips` (new, Gemini `gemini-flash-lite-latest`) picks the courses that best fit the phrase — mood, companions, weather, place names — from the trip list sent by the client (≤150 trips, truncated text; output constrained to the given ids so list text can't inject anything else). The search icon spins while Gemini works and turns into a blue sparkle when its picks are shown; until then (or if it fails/finds nothing) the local text match (title, description, author, place names, area) shows. Results are cached per phrase. Placeholder reworded ("원하는 코스를 자유롭게 검색해 보세요", 4 locales).
- [x] `tsc --noEmit` and `lint` pass; verified the layout, the sliding highlight (tracks each button exactly), the API (~0.7 s) and a natural-language query ("밤에 야경 보면서 데이트하기 좋은 곳" → the three night-view courses) in the browser.

### Mobile Phase BE: Floating Back Button on Explore/Profile

Status: Complete

- [x] The "← 뒤로" text links on the Explore and Profile tabs became a floating round back button (`ArrowLeftIcon`, top-left, same look as the home screen's round buttons; aria `backAria`, 4 locales). Page content moved down (`pt-[3.5–3.75rem]`) to clear it.
- [x] The frosted white fade behind the floating buttons now also appears on Explore/Profile as soon as the page scrolls (`isScrolled`), like the home course page.
- [x] `tsc --noEmit` and `lint` pass; verified back navigation and the fade (opacity 0 at top, 1 when scrolled).

### Mobile Phase BD: Course Detail Action Bar

Status: Complete

- [x] The detail sheet's docked bottom bar became four floating round buttons (white surface like the map controls; liked/saved fill with the primary color), over a fade so scrolling content doesn't collide; the scroll area keeps bottom room for them. The gradient "load" button now matches the others and uses a new `MapPlusIcon` (folded map + plus).
- [x] The fifth "이미지로 저장" (download) button moved into the share popover as one more round option, so the bar is load / like / save / share.
- [x] Number chips: the course detail list and the home card photo badges use the map's lime-green route color (`#b7e86b`, dark number); the photo badge keeps a thin white border to separate it from the photo.
- [x] `tsc --noEmit` and `lint` pass; verified the floating bar and the share popover in the browser.

### Mobile Phase BC: Place Photos on Course Cards

Status: Complete

- [x] Course cards and the place detail header show the place's photo instead of the category icon (`PlacePhotoThumb` in `place-photo.tsx`; falls back to the icon if the image fails). Tapping the photo opens it full-size in a `PhotoLightbox` (tap anywhere / close button / Esc to dismiss; inside the detail sheet it closes without closing the sheet). Name tap still opens the detail sheet. New i18n key `photoCloseAria`.
- [x] The course detail sheet's place rows use the same photo thumbnails + full-size view.
- [x] Fixed the course detail place list overflowing the screen with long English place names: the bare `grid` column sized to the widest no-wrap title, so it now uses `grid-cols-[minmax(0,1fr)]` and `min-w-0` cards (titles ellipsize).
- [x] The map's zoom/locate button group no longer sits at 50% opacity — it matches the other map buttons.
- [x] `tsc --noEmit` and `lint` pass; verified thumbnails, lightbox and the sheet-in-lightbox close behavior in the browser.

### Mobile Phase BB: Remove the Desktop Web Version

Status: Complete

- [x] Deleted the desktop web app: `src/app/page.tsx`, `src/components/layout/app-shell.tsx` and `src/features/map/` (nothing else imported them), plus the empty `src/app/experience/`. `/` is now a 404; only `/mobile` is served. Recoverable from git history. `CLAUDE.md` updated.
- [x] `tsc --noEmit` and `lint` pass; `curl /` → 404, `/mobile` → 200.

### Mobile Phase BA: "다른 장소 보기" Replaces the Instant Swap

Status: Complete

- [x] The swap button (instant, random replacement) is now a map + magnifier button (`MapSearchIcon`, aria "다른 장소 보기") that opens the same accordion panel as "근처" under the card, listing up to 5 ranked alternatives (lettered A–E, also shown as markers on the map). Picking "교체" swaps that one stop and re-optimizes the route.
- [x] `pickReplacementStop` (random) replaced by `rankReplacementStops` in `recommend-engine.ts` (same scoring, returns ranked list with distance); swap history ref removed.
- [x] Only one panel (nearby or swap) is open at a time; pinning a stop closes its swap panel; the swap button stays disabled for pinned stops. New i18n keys `swapToggleAria`, `swapHeading`, `swapEmpty`, `swapPickLabel` in 4 locales (old `swapStopAria`/`swapStopNone` removed).
- [x] Panel rows now use icon buttons instead of text pills: exchange (`ExchangeIcon`, "교체", swap panel only) and playlist-add (`PlaylistAddIcon`, "담기", both panels).
- [x] Swapping hands the slot over: the stop that was replaced takes the picked alternative's row (same letter) in the panel, the panel stays open on the new card, the new card slides in with a highlight ring + "교체됨" badge and the old stop's row slides in with a highlight. Candidate list is frozen in `swapCandidateIds` while the panel is open; adding a candidate removes it from the list.
- [x] Swap icon is now a vertically flipped rotate arrow (`RotateUpIcon`, head pointing up). Swapping no longer re-optimizes the order, so the card being worked on stays put.
- [x] New route-optimize button on the map (`RouteIcon`, above the constellation/map toggle, shown for 3+ stops; `ConstellationCard` `onOptimize` prop). It reorders the unpinned stops by shortest walk (`optimizeRoutePreservingPins`, any stop count) and shows a short note: "동선을 가장 짧게 정리했어요" / "이미 가장 짧은 동선이에요" (4 locales).
- [x] Swap feedback trimmed: the "교체됨" pill now sits left of the exchange button in the swapped row, and the card/row slide motion was removed — only the blue glow/highlight remains.
- [x] Removed the redundant "근처" (map-pin-plus) button now that the alternatives panel has its own add icon; the nearby-places code path, `MapPinPlusIcon` and the `nearby*` i18n keys are gone. Each card is back to 3 buttons: pin, other places, delete.
- [x] A stop added to the course (from the panel, the "other places" strip or the place sheet) gets the same blue glow as a swapped-in one (`addedId`, `.chain-card-added`).
- [x] Delete button feedback: red border + light red fill on hover, solid red with a white icon while pressed. Pin and "other places" buttons get the blue equivalent (pinned pin darkens instead; disabled swap button on a pinned stop has no hover).
- [x] `isRouteOptimized(places, pinnedIds)` in `recommend-engine.ts` (current walk vs. best walk the pins allow, 10 m tolerance). When the order isn't optimal: the map's route button softly blinks blue (`.optimize-nudge`, static glow under reduced motion), and "코스 확정하기" first asks "동선을 최적화할까요?" with "최적화하고 확정" / "그대로 확정" (backdrop tap cancels). Optimal orders go straight to the publish sheet. The route button also reports "already shortest" by the same check.
- [x] Place detail sheet polish: bookmark/close are round icon buttons (`CloseIcon`), the add button is taller with the playlist-add icon and a press scale, and an already-added place shows a soft blue "✓ 코스에 추가됨" state instead of a faded disabled button; with a reservation button the two share a row. Adding from the sheet now lets the sheet finish sliding away first, then the new card glows and is scrolled into view if it was off-screen (`addedId` effect).
- [x] "다른 장소도 볼까요?" strips: the row spans the full width (`PlaceScroller`). The floating "+" is replaced by a "더보기" text button on the category label's line, at the far right (`categoryMore`, 4 locales). Each row now holds 6 cards (was 3) so the 4th peeks in at the right edge; the last 40px fade out while there's more to scroll, and the fade disappears at the end, so no card is ever left cut off. The "담기" text is now a round add icon at the photo's top-right (adds directly with the glow + scroll; tapping the card itself still opens the detail sheet).
- [x] `tsc --noEmit` and `lint` pass; verified open → pick → replaced (animations present) and switching between the two panels in the browser.

### Mobile Phase AZ: "체인" → "코스" Wording and Intro Splash

Status: Complete

- [x] Replaced user-facing "체인" with "코스" across ko strings (hero, placeholder, aria labels, tour, empty states, publish/delete copy), fixed Korean particles, and the seed trips in `mobile-data.ts`; en/ja leftovers ("chain"/"チェーン") now say course/コース.
- [x] "체인" now surfaces only subtly: hero tagline ("체인처럼 이어, 코스로 추천합니다", with en/ja/zh equivalents), and the Trip Chain brand. (A chain-link icon between cards was tried and removed — it looked off.)
- [x] Reused the desktop `IntroSplash` (blue blur + bloom logo) as the mobile app's initial transition screen.
- [x] Intro splash is contained to the phone-sized frame (`IntroSplash contained`) with the logo at half size; hero tagline reworded to "서울의 매력적인 장소와 경험을 잇고, 하나의 여행으로 연결합니다." (4 locales).
- [x] A chain loading overlay was prototyped and removed (user didn't like the look). Real `/api/recommend` latency measured at ~2.6–3.7s (two Gemini calls).
- [x] `tsc --noEmit` and `lint` pass (2 pre-existing `no-img-element` warnings).

### Mobile Phase AY: "근처" Panel on Each Chain Card (meeting item 4)

Status: Complete

Scope — meeting feedback that the bottom "다른 장소도 볼까요?" area feels detached from the chain and the map: let a stop's own card unfold its nearby options, show them on the map, and add one straight into the chain.

- The toggle is a map-pin-with-plus icon button (`MapPinPlusIcon`) at the left end of each card's button group, same 28px square style as pin/swap/delete (order: nearby · pin · swap · delete); open state gets a blue outline. It went through two earlier looks first — a plain blue "근처 ▾" text link on the subtitle line (read as part of the place's description, not an action) and an outlined "＋ 근처" pill (still not icon-like) — before landing on an icon after comparing six candidates side by side. Four buttons fit on a 375px card with names still readable. i18n key is now `nearbyToggleAria` (label/tooltip only). It opens an accordion panel (one at a time) under that card listing the 5 closest places not already in the chain — never on a stop's exact coordinate, and inside the named district if the course has one — each with a photo, distance ("229m"/"1.2km"), a letter A–E and a "+ 담기" button. Tapping the row opens the place sheet.
- **Map link**: `ConstellationCard` takes a new `suggestions` prop and draws those places as white, blue-ringed lettered markers (A–E; letters so they can't be mistaken for the numbered stops) and widens the view to include them; closing the panel removes them. The shell memoizes the prop, and `ConstellationCard` uses a shared empty default, because `suggestions` is an effect dependency — a fresh array per render would rebuild the overlays and reset any pan/zoom on every re-render.
- Adding from the panel goes through the normal `addToChain` (so it lands in its shortest-walk slot, pins respected) and the panel stays open with the next-nearest options, so several can be added in a row. Panel opening animates `grid-template-rows` 0fr→1fr (`nearby-panel-in`, reduced-motion aware), so the cards below follow it down smoothly.
- The FLIP slide cache goes stale when a panel moves cards without changing the order: it's dropped while a panel is opening and re-measured on its `animationend` (and immediately on close). Verified a delete after an open/close still slides the cards the right distance (70px = one card + gap).
- Gotcha found while testing: the global, unlayered `button { font: inherit }` beats Tailwind's layered utilities, so `text-sm font-extrabold` placed on a `<button>` silently does nothing — typography for the new buttons lives on inner spans (matching how the rest of this file already does it).
- i18n: `nearbyToggle`, `nearbyHeading` ("{name} 근처에서 더 담아보기"), `nearbyEmpty` in ko/en/ja/zh.

Verification:

- Passed: `pnpm exec tsc --noEmit`, `pnpm lint` (pre-existing `no-img-element` warnings only)
- Passed: browser — opening 건청궁's panel lists 5 places by distance with letters, A–E markers appear on the map, cards below shift down and the card above doesn't; "+ 담기" on A inserts it at its best slot (3rd) while the panel stays open with the next five; collapsing removes the markers
- Not checked: touch behavior and the panel on very small screens

### Mobile Phase AX: Chain Cards — Pin, Per-Stop Swap, and Real Reorder Motion

Status: Complete

Scope — from the 10/2 meeting (손잡이와 ↑↓ 중복, 카드 핀 고정, 카드별 새로고침) plus the user's note that drag-reordering gave no visible motion, so it was hard to tell it worked.

- ↑/↓ buttons replaced by **핀** (pin) and **교체** (swap); reordering is drag-only via the grip. Pinned stop: blue border, filled pin, grip and swap disabled. `reorderChainTo` keeps pinned stops in their slots and deals the unpinned ones into the rest (dragging past a pin hops over it); the "최적 경로" button now calls new `optimizeRoutePreservingPins` (recommend-engine.ts), which brute-forces the unpinned ordering (≤7) with pinned stops as fixed waypoints, else falls back to optimize-then-fill. Pins and swap history are dropped by a single `replaceChain()` that every wholesale chain replacement (new search, refresh, radius step, loaded trip, ...) now goes through.
- **Swap** (`pickReplacementStop`, local/instant, no Gemini): replaces just that stop in place with a nearby alternative — scored by distance to the neighbors/old stop, same category, and fameScore, respecting a named district; picks randomly among the top 4 and remembers places already swapped out so repeated presses cycle. No candidate → the existing inline message line says so.
- **Motion**: (1) FLIP in a `useLayoutEffect` on `chainIds` — any card whose slot changed (drag, delete, swap, insert) slides 240ms from its old position instead of teleporting; (2) the dragged card now follows the pointer (translateY + slight scale/shadow) with slot geometry taken from untransformed offsets so it can't feed back into its own hover target and flicker, then settles into its slot on release; (3) fixed a latent bug — the `chain-card-in` entrance class used to be on every card permanently, so DOM moves during a reorder could replay the fade-in; it's now dropped per card once its entrance finishes (`enteredIds`). `prefers-reduced-motion` skips the slides.
- Follow-up: the "최적 경로" button (and `OptimizeRouteIcon`, `optimizeRouteAria/Title`) is gone; shortest-walk order is now the default. `autoOrder()` runs whenever a stop is added or swapped in — insertion still goes through `findBestInsertionIndex`, then `optimizeRoutePreservingPins` re-sorts the unpinned stops (pinned ones stay put). Chains longer than `EXACT_ROUTE_MAX` (7, now exported) keep the cheapest-insertion order since the only optimizer left for them is a greedy approximation that would scramble a long hand-built chain. Not re-ordered automatically: deleting a stop, dragging, and loading a published/shared trip (the author's order is intentional) — and a hand-dragged order survives a later add only if the stops are pinned. The pin icon was redrawn as an actual thumbtack (flat head, flared base, needle).
- Follow-up (floating buttons legibility): once the "오늘은 어디로 갈까요?" title has scrolled up under the profile/explore buttons (title bottom within 56px of the scroll area's top, ≈30px of scrolling), a frosted fade fades in behind them — 5.25rem tall, `var(--background)` gradient (88% → 62% → clear) plus `backdrop-filter: blur(10px)` masked out toward the bottom edge so there's no hard line, `pointer-events-none`, 300ms opacity transition, theme-aware via the CSS variable. Shown only on the course-result home screen (where the buttons exist); driven by the scroll area's `onScroll`, setting state only when the boolean flips.
- Follow-up (compact logo): new `public/tripchain-logo-horizontal.svg` — the stacked logo's own glyph paths regrouped into "Trip" + "Chain" side by side (Chain shifted so its baseline sits just above Trip's), same `#4f8df7`, ≈3.5:1. It appears top-left, 22px tall, in the same fade-in as the frosted bar (so it only shows once the big title has scrolled away), vertically centered on the profile/explore buttons (measured: both centerY 32.0). The stacked `tripchain-logo.svg` is untouched and still used on the first screen and the tour intro.
- Bug fix (iPhone): the profile/explore buttons, the compact logo and the frosted bar were `absolute … top-3` / `top-0` inside the section, whose `padding-top: env(safe-area-inset-top)` does NOT shift absolutely-positioned children (they position against the padding edge). On a notched iPhone with `viewport-fit: cover` + `black-translucent` they therefore sat under the status bar — invisible until the page was pulled down. They now use `top: calc(0.75rem + env(safe-area-inset-top))`, and the frosted bar's height is `calc(5.25rem + env(safe-area-inset-top))` so it also covers the status bar zone. Desktop is unchanged (safe-area = 0: button offset still 12px, logo/button centers still equal). Not verified on a real iPhone from here — the safe-area inset can't be emulated in the desktop browser pane.
- Found while testing: React doesn't suppress pointer handlers on a disabled button, so a pinned card's greyed-out grip could still start a drag; `handleChainDragStart` now ignores pinned ids.
- i18n: removed `moveUpAria`/`moveDownAria`; added `pinStopAria`, `unpinStopAria`, `swapStopAria`, `swapStopNone` in ko/en/ja/zh. New `PinIcon`/`SwapIcon` in app-icons.tsx.

Verification:

- Passed: `pnpm exec tsc --noEmit`, `pnpm lint` (pre-existing `no-img-element` warnings only)
- Passed: browser — pin holds a card (swap/grip disabled), swap replaces a stop in place, a real mouse drag moves the last card to the top with pointer capture intact and the inline transform cleared on release, deleting a card starts a 240ms slide on the cards below it
- Not checked: the drag feel on a touch device, and a pinned card between two dragged-over slots on a slow phone (only the logic was exercised)

### Mobile Phase AW: Bottom Tab Bar Removed (Avatar, Floating Explore, Ranking Merged Into Explore)

Status: Complete

Scope — from the 10/2 team meeting feedback (탐색 vs 랭킹 indistinguishable, bottom bar fights the browser chrome) and the user's follow-up: drop the bottom nav entirely.

- `mobile-app-shell.tsx`: tabs reduced to `home | explore | profile`; the `<nav>`, `tabs` array, `showBottomNav`, the ranking view, `rankingTrips`/`rankingPeriod` are gone. Profile opens from a circular avatar button at the top-right of home; explore opens from a floating "탐색" pill at the bottom-right of the first (no-course) home screen. Once a course exists the pill would cover the chain cards' reorder/delete buttons, so there it becomes a compass icon button beside the avatar instead. The language globe on the first screen moved to the top-left (its overlay is full-screen, so position is free).
- Follow-up: the floating "탐색" pill was dropped — on the first screen it was redundant with the "바로 살펴보기" link. That link is now "바로 탐색하기 >" and opens explore directly (it used to build a "popular course" chain; `popularCoursePrompt` removed from all four locales). The compass icon beside the avatar remains for the course-result screen, where that link doesn't exist. Tour trimmed to 3 steps (search, 바로 탐색하기, profile avatar); `tourStep3*` removed, `tourStep2*` and `quickBrowse` reworded in ko/en/ja/zh.
- Second follow-up: the first screen is now bare — no avatar there; the avatar and the compass only appear once a course exists (profile is reachable after the first chain). Tour is therefore 2 steps (search, 바로 탐색하기); `tourStep5*` removed in all four locales. The language globe sits bottom-left, vertically centered on "바로 탐색하기 >" (both centers measured at the same y).
- Explore now owns ranking: a 전체 / 주간 랭킹 / 실시간 랭킹 segmented control next to the list/map toggle (same segmented style as before) re-sorts the same trip list; 전체 keeps the original order and un-numbered cards, the other two show rank numbers. Explore and profile each get a "← 뒤로" button back to home.
- `onboarding-tour.tsx`: tour is now 4 steps (search, quick-browse, explore button, profile avatar); the old nav-targeting and ranking steps are removed. i18n: removed `navHome`, `navRanking`, `rankingHeading`, `rankingEmpty`, `tourStep4*`; added `exploreSortAll`; updated tour step 3/5 copy in ko/en/ja/zh.

Verification:

- Passed: `pnpm exec tsc --noEmit`, `pnpm lint` (pre-existing `no-img-element` warnings only)
- Passed: browser walkthrough — home → explore (sort chips + list/map fit on one row, weekly sort shows rank numbers) → back → profile → back; course-result screen shows compass + avatar with nothing covered; first-visit tour runs all 4 steps; no console errors on a fresh tab
- Not yet done: real-device check of the floating button against iOS/Android browser chrome

### Mobile Phase AV: Seed/Explore/Ranking Sample Chains Now Fame-Aware

Status: Complete

Scope — user asked to update the sample "체인" chains shown in 탐색(explore)/랭킹(ranking) to reflect everything newly built this session (393 real photos, 165 Kakao-sourced places, fameScore), and to reconfigure ranking to match. Found `generateSeedTrips()` in `mobile-data.ts` — the 24 sample trips backing both the explore feed and the ranking tab are procedurally generated from the live `places` array, not hand-written, so they already picked up every place added since (confirmed: a 송파구 "서울 대표 명소 도장깨기" sample now genuinely includes 롯데월드 매직캐슬/매직아일랜드, both Kakao-sourced). Two things were still disconnected from the new data, though:

- Each sample's *starting* place was `places[(themeIndex * 37 + variant * 53) % places.length]` — a raw modulo index, blind to fameScore, so a "showcase" course could just as easily anchor on an obscure place as a landmark. Added `FAMOUS_ANCHOR_POOL` (places sorted by `fameScore` descending, top 60) and anchor from that instead — every sample course now starts from a genuinely well-known place; the rest of the route is still picked by the existing `nearestUnused` (walkability, not fame).
- `likes`/`comments`/`saved`/`rankScore` were pure seeded pseudo-random noise (`120 + seed * 9` etc.), with zero connection to what was actually in the course. Replaced with formulas driven by the course's own average `fameScore` (`avgFame`), with `seed` kept as a smaller jitter term so two similarly-famous courses don't look identical: `likes: 80 + avgFame*8 + seed%60`, `comments: 3 + avgFame/4 + seed%12`, `saved: 30 + avgFame*1.5 + seed%100`, `rankScore: avgFame + seed%15`. A course built from famous places now plausibly outranks one built from obscure ones, in both ranking modes (실시간 sorts by likes+saved+comments, 주간 sorts by rankScore).

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: browser walkthrough at `/mobile` — 탐색 feed spans 10 different districts (종로구/영등포구/중구/송파구/서대문구/강남구/마포구/광진구/성동구/성북구) instead of clustering on one; opened the 송파구 sample and confirmed real Kakao-sourced places (롯데월드 매직캐슬, 매직아일랜드) appear in it; 랭킹 tab's 주간/실시간 order both look sane; no console errors on a fresh tab (a 404 seen mid-session traced to the agent's own ad hoc debugging fetch, not the app)

### Mobile Phase AU: Real Photos for Kakao-Sourced Places (and a Naver Hotlink Trap)

Status: Complete

Scope — user noticed the places dug up via Kakao (Phase AS) had "이상한 사진" (weird photos) attached. Root cause: Kakao's Local keyword-search API (used to find the places themselves) returns no image field at all, and `getPlaceImageUrl()` (`mobile-data.ts`) falls back to `https://picsum.photos/seed/{id}/...` — a random, completely unrelated stock photo — whenever `place.image` is unset. All 165 Kakao-sourced places had no `image`, so every one of them was showing an arbitrary random photo.

- New `scripts/fetch-place-images.mjs`: for every place missing an `image`, queries the Kakao **Image** Search API (`dapi.kakao.com/v2/search/image`, same `KAKAO_REST_API_KEY` — no new credential) with `"{name} {area}"` and takes the best real-world result.
- First pass surfaced a second, worse problem: Kakao's image search indexes Naver blog/cafe photos, and **Naver's CDN (`pstatic.net` and friends) 403s any hotlinked request** — confirmed directly (fetched one with a `Referer` header, got a 403/empty response back). 98 of the first 161 "found" images were actually on a blocked Naver host, meaning they'd render as a blank box in the app despite the script reporting success. A domain-blocklist pass caught most of those, but then surfaced a *third* variant: some `t1.daumcdn.net/cafeattach/...` paths (Daum Cafe attachments) 403 the same way despite being a "safe" host. Domain-based guessing couldn't fully solve this, so the script now **actually fetches each candidate image** (with a `Referer` header, 5s timeout) and only accepts one that comes back `200` with an `image/*` content-type — verified true relevance of loading, not inferred from the hostname.
- Candidates are ranked blog > cafe > news before verification — a "news" hit can correctly text-match a place's name while showing an unrelated photo (e.g. "이랜드크루즈" pulled a news photo of two executives signing a contract); blog/cafe posts are much more likely to be an actual visit writeup with a real photo of the place. News is accepted only when nothing else validates — a known, documented remaining imperfection (visual relevance isn't guaranteed, only presence of *a* working photo).
- Final state: 393/413 places now have a real, loading image (148 of 165 Kakao-sourced ones); 20 Kakao-sourced places have no usable web photo for their name and still fall back to the random picsum placeholder — an honest degradation, not a broken link.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: random 15-place sample of Kakao-sourced images, each independently re-fetched — 15/15 returned `200` with an `image/*` content-type
- Passed: browser walkthrough at `/mobile` — "다른 장소도 볼까요?" grid for "한강변 체인" now shows a real 노들섬 잔디마당 photo instead of a random stock image; no console errors on a fresh tab

### Mobile Phase AT: Gemini Picks the Final Chain, Not Just the Intent

Status: Complete

Scope — user asked whether Gemini could be involved in the actual place SELECTION, not just intent parsing, for "스마트하고 정합성 있는 코스" (smarter, more coherent courses). Previously: Gemini only turned the prompt into structured `categories`/`attributes`/`placeCount`/`area` + a one-sentence `reason` written *before* any place was chosen; the actual stops came from `scorePlace()` (category/attribute/fame scoring) plus `pickCandidate()` randomly sampling the top 6 per category slot — a locally-scored, partly-random pick with zero sense of whether the stops cohere as a day's course together. This is also the root cause behind this session's repeated "reason doesn't match the places" bugs: Gemini's `reason` was always written blind to the actual selection.

Constraint that shaped the design: `buildChain()` is called both server-side (`/api/recommend`) and client-side in `mobile-app-shell.tsx` (GPS "내 주변" start, the radius +/- control, and the fetch-failure fallback) — it has to stay a synchronous, zero-network, pure function for those call sites' speed/resilience to hold. So Gemini selection couldn't be pushed down into `buildChain()` itself.

- `recommend-engine.ts`: extracted the geographic/scoring half of `buildChain()` (area/landmark/한강/radius pool construction + per-place scoring) into a new exported `getScoredPool(intent)`, returning the same sorted `{place, score}[]` the picker consumes. `buildChain()` now calls it internally — behavior for every existing caller is unchanged.
- `route.ts`: after `buildChain(intent)` produces its usual (fast, always-available) local result, and only when that result's length already equals what was requested (a thin pool means there's no real second opinion to offer — the existing honest-shortfall note already covers that case), a new `selectChainWithGemini()` step runs: takes the top 24 pool candidates (deduped to one per coordinate, reusing the same guard `buildChain` applies internally), sends them (id/name/category/area/tags/120-char description/fameScore) plus the user's original prompt to Gemini, and asks it to choose exactly the requested count — instructed explicitly to optimize for thematic/mood coherence as a combination ("같은 테마/동선으로 이어지는 조합", avoiding e.g. mixing a quiet traditional space with a loud hotspot) — and to write one sentence explaining *that specific combination*. The response schema constrains `placeIds` to an `enum` of the real candidate ids; the code still independently verifies the count, uniqueness, and id membership before trusting it at all. A valid selection is re-ordered for walking distance via the existing `optimizeRoute()` and used in place of the local pick, including replacing the `reason` text (now grounded in the real picks instead of written blind). Any failure, timeout, or invalid output silently keeps the original local result — zero regression risk.
- Added `usedGeminiSelection: boolean` to the response alongside the existing `usedAI`, for visibility into which path a given recommendation took.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: direct `/api/recommend` calls — "종로구에서 조용한 전통 문화 코스" → 경복궁/창덕궁/운현궁/가회민화박물관 with a reason naming all four by name; "한강변 체인" → 잠원·반포·여의도한강공원 + 노들섬 with a matching reason; "서울 랜드마크 체인" → 창덕궁/경복궁/숭례문/남산공원; all three returned `usedGeminiSelection: true`
- Passed: browser walkthrough at `/mobile` — "핫플레이스" now returns a genuinely coherent 롯데월드 어드벤처/매직캐슬/매직아일랜드 cluster (a real, thematically consistent amusement-park "hot place" group) instead of an arbitrary mix, reason text matches; no console errors on a fresh tab

### Mobile Phase AS: Kakao Local API as a Second Data Source (한강공원 branches, 이태원/북촌/... neighborhoods)

Status: Complete

Scope — follow-on from Phase AR: with TourAPI's service key rejected (`SERVICE_KEY_IS_NOT_REGISTERED_ERROR`, confirmed on both the new and an already-working endpoint — not fixable from code), the user asked to dig up real attractions a different way: via the Kakao Local API, and to mark which places came from it. Set up `KAKAO_REST_API_KEY` in `.env.local`/`.env.example` (a different key type than the existing `NEXT_PUBLIC_KAKAO_MAP_APP_KEY`, from the same Kakao Developers app's "플랫폼 키" page) and verified it works against `dapi.kakao.com/v2/local/search/keyword.json`.

- New `scripts/dig-kakao-places.mjs` (one-off/refreshable): keyword-searches 21 terms (한강공원, 노들섬, 이태원, 북촌한옥마을, 홍대, 명동, 압구정로데오, 가로수길, 성수동, 여의도, 잠실, 삼청동, 인사동, 서울숲, 청계천, 남산, 북한산, 동대문, 익선동, 경리단길, 을지로) against Kakao Local, keeps results categorized as 관광명소(AT4)/문화시설(CT1) **or** carrying an empty `category_group_code` with a `category_name` starting with "여행" (hit mid-run: every 한강공원 branch comes back with an empty group code despite genuinely being a travel/park category — the first run silently dropped all of them until this was caught and the filter widened), restricted to Seoul addresses, and skips anything whose name already exists in the dataset. Kakao gives no description/fee/hours, so those are synthesized per place via Gemini (explicitly instructed not to invent specific facts — only general, safe description text) along with en/ja/zh translations, same pattern as `sync-seoul-places.mjs`. Every place this adds carries `source: "kakao"` (new optional field on `MobilePlace`) so it stays distinguishable from TourAPI/heritage rows.
- Ran it twice (second run after the empty-category-code fix): 300 → 320 → 413 places total, 165 of them now `source: "kakao"`. Confirmed live: 반포/여의도/뚝섬/이촌/망원/잠실/잠원/양화/강서한강공원 and 노들섬 are all now real dataset entries (none of them existed before this phase).
- Re-ran `enrich-place-fame.mjs` on the full 413-place dataset so the new entries are fame-scored on the same basis as everything else.
- `recommend-engine.ts`: expanded `SEOUL_HANGANG_PLACE_IDS` from the 3 placeholder entries in Phase AR to all 13 real river-adjacent places now in the dataset, spanning 10 districts (서초/영등포/광진/용산/마포/송파/강남/강서/강동/동작) end to end. This also crosses `MIN_POOL_SIZE` (13 ≥ 6), so `poolNear()`'s radius narrow/widen behavior is now meaningful for "한강변 체인" instead of always just returning everything — a natural side effect of having real data instead of a thin 3-entry placeholder.
- Checked the merged dataset for the same class of problem Phase AQ fixed: no (0,0) coordinates, no 3+-same-coordinate same-category clusters introduced by the Kakao batch (the few 2-place coincidental overlaps found — e.g. festivals sharing a plaza's coordinates with its venue — are genuinely distinct content, consistent with Phase AQ's category-homogeneity guard).

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: direct `/api/recommend` call for "한강변 체인" — now returns 4 real places spanning multiple districts (e.g. 망원한강공원/양화한강공원/노들섬/잠원한강공원), no honest-shortfall note needed since enough real candidates exist
- Passed: browser walkthrough at `/mobile` — searching "한강변 체인" renders 잠원한강공원/노들섬/노들나루공원/... as the chain with a working map, no console errors on a fresh tab

### Mobile Phase AR: Han River Gets a Curated Place List, Not a Single Anchor Point

Status: Complete

Scope — user noticed every "한강변 체인" result clustered near 이촌 (용산구) and asked why real Han River spots like 노들섬 never showed up. Root cause: Phase AN's fix anchored "한강" to one fixed coordinate (37.5125, 126.9966, near 이촌) and ran a radius search from there — but the Han River runs ~40km across Seoul through a dozen-plus districts, so a single point + radius can only ever surface whatever happens to be near that one spot, never the river's actual length. Checked the dataset directly: none of the well-known named 한강공원 branches (반포/뚝섬/여의도/잠실/이촌/망원 etc.) are in it at all — only 광나루한강공원(강동구)/난지한강공원(마포구)/노들나루공원(동작구, 바로 옆이 노들섬) exist, because the TourAPI sync's Seoul-wide attraction pull (`take: 70`) never surfaced them. 노들섬 itself isn't a standalone entry.

- Tried to pull the missing 한강공원 branches live via TourAPI's `searchKeyword2` before resorting to a code-only fix — it failed, and so did `areaBasedList2` (the same endpoint `sync-seoul-places.mjs` normally uses), both returning `SERVICE_KEY_IS_NOT_REGISTERED_ERROR`. The TourAPI service key in `.env.local` currently is not accepted at all, not just for the new endpoint — needs to be refreshed/reactivated on data.go.kr before any more TourAPI data (한강공원 or otherwise) can be pulled. Flagged to the user; not something fixable from code.
- `recommend-engine.ts`: replaced 한강's point-anchor handling with the same curated-pool pattern as Phase AO's `landmarkOnly` — new `SEOUL_HANGANG_PLACE_IDS` (the 3 real entries above) and `intent.hangangOnly`, with its own `buildChain()` branch. With only 3 candidates (under `MIN_POOL_SIZE`), `poolNear()`'s own fallback ladder always bottoms out at "return all candidates" regardless of radius — so this reliably returns all 3, genuinely spanning 강동구/마포구/동작구, instead of a radius-bounded cluster near one point.
- `route.ts`: removed 한강 from the point-based `LANDMARK_ANCHORS` table; added `isHangangPrompt()` (same keyword list) setting `intent.hangangOnly`, checked ahead of the generic-landmark path and overridden by an explicit district match same as before.
- Since only 3 places exist for a 4-stop default chain, Phase AH's "couldn't fully meet requested count" honest note now correctly appears for this prompt (confirmed live).

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: direct `/api/recommend` call for "한강변 체인" — now returns 난지한강공원/노들나루공원/광나루한강공원 (마포구/동작구/강동구), with the "지금 조건에 맞는 장소를 최대로 담았어요" note attached
- Passed: browser walkthrough at `/mobile` — map now shows the 3 stops spanning the width of the city along the river instead of one tight cluster; no console errors on a fresh tab

### Mobile Phase AQ: Dataset Cleanup — Museum-Artifact Duplicates, Broken Coordinates, Same-Coord Chain Guard

Status: Complete

Scope — user flagged "핫플레이스" returning 내원사/경국사/길상사(서울)/훈민정음, none of them trendy or lively, and asked (1) how to generally improve recommendation quality and (2) to filter out "타당하지 않은" (not-legitimate) places from the data, confirming all 300 places had been shown to Gemini for fame-scoring. Root cause traced two ways:

1. **Data quality**: `sync-seoul-places.mjs` pulls 국보 (KDCD 11, "National Treasure") heritage entries one row PER ARTIFACT, not per site. 국립중앙박물관 alone backed 29 separate "places" in the dataset — a bronze mirror, a celadon jar, individual Buddha statues — each with its own 40-50min "duration" as if it were a standalone walkable stop, when they're really one indoor museum visit. 간송미술관 (8) and 삼성미술관 리움 (8) had the same pattern. A course that pulled 3 of these read as nonsense: 3 "stops" that are actually the same building. Also found: 3 heritage entries with literal (0,0) coordinates (never geocoded), which would plot on "null island" on the map.
2. **Selection logic**: when Gemini doesn't extract explicit categories (ambiguous prompts like "핫플레이스" don't map cleanly onto 문화재/관광지/문화시설/축제행사), `buildChain` round-robins through all 4 default categories regardless of fit — so even a "lively/trendy" request was guaranteed at least one 문화재 (heritage) pick, and before Phase AP's fameScore fix that pick was effectively random.

Fixes:

- New `scripts/dedupe-venue-clusters.mjs` (one-off, run after sync + fame-enrichment): drops (0,0)-coordinate places; collapses "venue clusters" down to their single highest-fameScore representative in two passes — (a) 3+ places sharing an exact coordinate, same category only (so a 축제행사/문화시설 cluster that coincidentally shares a district office's address, like 금천구, is correctly left alone — caught and fixed a first run that wrongly collapsed two real Geumcheon festivals into one, restored from git history and re-scored before re-running with the category guard added); (b) a second pass matching the venue name embedded in the address (국립중앙박물관/간송미술관/삼성미술관 리움/...) for 문화재-only places the exact-coordinate pass missed because the heritage API geocodes each artifact to a slightly different pin within the same museum grounds. Ran against the live dataset: 300 → 248 places (3 broken-coordinate drops, 49 venue-duplicate drops across both passes).
- `recommend-engine.ts`'s `buildChain()`: the chain-picking loop now also tracks coordinates already used and won't pick a second place at the same coordinate into one chain — defense in depth so a future `sync-seoul-places.mjs` re-run (which would reintroduce fresh per-artifact duplicates until dedupe is re-run) can't put two stops at the same building into a single course.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: dataset check post-cleanup — 0 places at (0,0), the only remaining 3+-member same-coordinate cluster (금천구청종합청사) is genuinely mixed-category and correctly preserved, all heritage-11 entries are now either a real standalone site (숭례문, 원각사지 십층석탑) or a single representative per museum
- Passed: direct `/api/recommend` calls — "핫플레이스" and "한강변 체인" no longer return multiple near-duplicate museum artifacts as separate chain stops
- Passed: browser walkthrough at `/mobile` — "핫플레이스" now returns 노원 불빛정원/고려대학교 박물관/경국사(서울)/... (distinct real places), no console errors on a fresh tab

### Mobile Phase AP: Gemini-Rated fameScore Replaces Guessing via savedBy

Status: Complete

Scope — user asked whether, instead of hand-curating landmark IDs/keywords per place (Phase AO), Gemini could just work out which places are well-known on its own. It can: the real problem isn't missing keywords, it's that `savedBy` — the only popularity-ish signal `scorePlace()` had — is `seededSavedBy(id)` in `sync-seoul-places.mjs`, a deterministic hash of the place id. It was never a real popularity number, so it's close to random with respect to actual fame; that's *why* Phase AO's bug happened (a minor statue outscored 경복궁) and it affects every prompt with no category/attribute/area to narrow on, not just ones that literally say "랜드마크". User chose to blend the new signal in alongside savedBy rather than replace it outright.

- New `scripts/enrich-place-fame.mjs` (one-off, re-run after `sync-seoul-places.mjs` refreshes the dataset): batches all 300 places (25/batch, 12 batches) to Gemini with name/category/area/tags/description, asking for a 0-100 "how well-known is this to an average Seoul visitor" rating per a defined rubric (90-100 = nationally/world-famous landmark, 60-89 = fairly well-known, 30-59 = niche/local, 0-29 = essentially unknown to tourists). Writes the result back as a new `fameScore` field on each place in `seoul-places.json`. Ran it once this session: all 300 places scored, 0 failed batches. Result sanity-checked — top 10 is now 경복궁(100)/강남(98)/숭례문·창덕궁·덕수궁·명동성당·국회의사당·남산공원 등(95), all genuinely well-known, vs. the old savedBy top-10 which included random statues and festivals above 경복궁.
- `mobile-data.ts`: added optional `fameScore?: number` to `MobilePlace`.
- `recommend-engine.ts`'s `scorePlace()`: replaced the flat `Math.min(20, savedBy / 100)` term with a blend — `savedByScore * 0.3 + fameScore * 0.7` (fameScore falls back to savedByScore when a place has no score yet, e.g. one added after the last enrichment run, so the old behavior is the fallback rather than a crash or zero).
- Phase AO's curated `SEOUL_LANDMARK_PLACE_IDS`/keyword detection stays as-is — it's still a stronger, more precise signal for a prompt that explicitly says "랜드마크". fameScore is the general-purpose fix for every other prompt with nothing else to go on.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: `node scripts/enrich-place-fame.mjs` — 300/300 scored, output top-10 list sanity-checked
- Passed: direct `/api/recommend` calls with no area/category signal at all — "아무거나 추천해줘" now anchors on 국립현대미술관 서울 (National Museum of Modern and Contemporary Art), "오늘 뭐하지" anchors on 국립극장 (National Theater of Korea); both genuinely well-known venues, replacing the previous near-random picks

### Mobile Phase AO: Curated Landmark List for Generic "랜드마크" Prompts

Status: Complete

Scope — user tested "서울 랜드마크 체인" right after Phase AN shipped and got 광나루안전체험관/고하송진우선생동상/더페이지갤러리/디뮤지엓 (a safety-experience center, a minor statue, two galleries, none of them landmarks) with `reason` still claiming "서울을 대표하는 주요 랜드마크". Unlike the Phase AN case, this isn't a geo-anchor gap — "랜드마크" is a generic word, not a place Phase AN's table could match. Root cause traced via direct API calls plus a dataset dump: with no categories/attributes/area extracted (the taxonomy has no "landmark" concept), `scorePlace()`'s only signal is `Math.min(20, place.savedBy / 100)`, and `savedBy` in this dataset doesn't track real fame — e.g. "나석주의사동상" (a minor independence-era statue) scores 1405 while 경복궁 scores only 618. So `buildChain`'s fallback anchor (`scoredAll[0]`) landed on whatever had the highest essentially-random `savedBy`, nowhere near an actual landmark.

- `recommend-engine.ts`: added `SEOUL_LANDMARK_PLACE_IDS`, a curated set of 13 genuinely iconic place IDs confirmed to exist in the dataset — the five grand palaces (경복궁/창덕궁/창경궁/덕수궁/경희궁지), 종묘, 숭례문, 명동성당, 문묘와 성균관, 운현궁, 구 서울역사, 남산골한옥마을, 남산공원. Added `intent.landmarkOnly`; `buildChain()` gets a third branch (same shape as the existing areaFilter/district branch) that pools from this curated list via `poolNear()` — radius buttons still narrow/widen within it — instead of falling through to the broken savedBy-based fallback.
- `route.ts`: added `isGenericLandmarkPrompt()`, a keyword check (랜드마크/대표 명소/유명한 곳/유명 관광지/landmark/iconic) mirroring the existing district/landmark-anchor detectors. Only sets `landmarkOnly` when no district and no specific landmark (Phase AN) already matched — a more specific signal always wins over the generic one.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: direct `/api/recommend` call for "서울 랜드마크 체인" — now returns 운현궁/덕수궁/남산골한옥마을/남산공원 (previously 광진구/성동구 obscure places)
- Passed: browser walkthrough at `/mobile` — searching "서울 랜드마크 체인" renders 남산공원(서울)/남산골한옥마을/창경궁/경희궁지 as the chain, no console errors on a fresh tab

### Mobile Phase AN: Landmark Anchors for Cross-District / Sub-District Prompts

Status: Complete

Scope — user noticed "한강변 체인" recommended Jongno-area places with no relation to the Han River. Root cause: "한강" isn't one of the 25 `SEOUL_DISTRICTS`, so both the deterministic district check and Gemini's own `area` field correctly return null for it — but with no `areaFilter` and no client GPS anchor, `buildChain()` fell back to `anchor = scoredAll[0]?.place`, the single highest-scored place in all of Seoul, unrelated to the prompt. Gemini's free-text `reason` field still said "한강변을 따라 산책하며..." — it understood the intent, it just had no schema field to express "anchor near this landmark" through. User then asked to generalize this to other landmarks, not just 한강.

- `route.ts`: added `LANDMARK_ANCHORS`, a table of landmark/neighborhood name+alias → representative coordinate, checked the same way as the existing `DISTRICT_ROMANIZATIONS` table via `detectLandmarkAnchorFromPrompt()`. When a landmark matches and no district does, `normalizeIntent()` uses the landmark's coordinate as `anchor` (same override priority as a named district: wins over device GPS, since naming a landmark is a stronger signal than ambient location). Keyword groups added (Korean + common romanization aliases):
  - 한강 (Han River; genuinely spans multiple districts) — `한강`, `한강변`, `한강공원`, `hangang`, `han river`
  - 남산 (spans 용산구/중구) — `남산`, `남산타워`, `n서울타워`, `namsan`
  - 청계천 (spans 종로구/중구/성동구/동대문구) — `청계천`, `cheonggyecheon`
  - 북한산 (spans 강북구/은평구/도봉구/성북구) — `북한산`, `bukhansan`
  - 홍대 (마포구) — `홍대`, `홍대입구`, `hongdae`
  - 이태원 (용산구) — `이태원`, `itaewon`
  - 명동 (중구) — `명동`, `myeongdong`
  - 강남역 (강남구) — `강남역`, `gangnam station`
  - 압구정 (강남구) — `압구정`, `압구정로데오`, `apgujeong`
  - 가로수길 (강남구) — `가로수길`, `garosu-gil`, `garosugil`
  - 성수동 (성동구) — `성수동`, `성수`, `seongsu`
  - 여의도 (영등포구) — `여의도`, `yeouido`
  - 잠실 (송파구) — `잠실`, `jamsil`
  - 북촌한옥마을 (종로구) — `북촌`, `북촌한옥마을`, `bukchon`
  - 삼청동 (종로구) — `삼청동`, `samcheong-dong`, `samcheongdong`
  - 인사동 (종로구) — `인사동`, `insadong`
  - 서울숲 (성동구) — `서울숲`, `seoul forest`
  - 동대문/DDP (중구) — `동대문`, `ddp`, `동대문디자인플라자`, `dongdaemun` (checked only when no exact district matches first, so "동대문구" still resolves as the district, not this point anchor)
  - 롯데월드 (송파구) — `롯데월드`, `lotte world`
- Live-tested after adding the full list: for most of these (홍대, 이태원, 성수동, 남산, 청계천, 북한산, 강남구 control case), Gemini's own `area` field already resolves them to the correct containing district on its own, so `areaFilter` wins and the landmark anchor is never actually used — which is the better outcome anyway (a full district pool beats a single point+radius). The landmark table only actually fires as the anchor when Gemini can't collapse the prompt to one district and returns `area: null`, confirmed live for "한강 체인" (`areaFilter: null`, `anchor: {37.5125, 126.9966}`). For 남산/청계천/북한산, Gemini currently guesses one bordering district rather than returning null (e.g. 남산 → 중구, missing the 용산구 side) — that's existing Gemini area-inference behavior, not something this table changes; the entries still stand ready as a fallback if the AI call fails or a future model guess differs.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (pre-existing `no-img-element` warnings only, unrelated to this change)
- Passed: direct `/api/recommend` calls — "한강 체인"/"한강변 체인" now anchor at `{37.5125, 126.9966}` (was the 강북구 cemetery), returning 국립중앙박물관, 경리단길, etc. in 용산구 near the river; spot-checked 홍대/이태원/성수동/남산/청계천/북한산/강남구 prompts all resolve to a sensible `areaFilter`

### Mobile Phase AM: AI-Summary Badge + Seasonal Hours Formatting

Status: Complete

Scope — user feedback right after Phase AL shipped: the AI summary had no visible label (looked identical to the old raw text), and the operating-hours block was a single run-on line that squeezed "n명이 저장" into a 1-character-wide column next to it.

- Added a small "AI 요약" pill (same white/blue-border style as the category-sheet place badges) shown only while the AI summary is actually what's displayed (not while loading the clamped-placeholder text, not while expanded to the full description).
- `place-sheet.tsx`: `splitHoursLines()` splits the synced hours string (one `[계절 범위] 시간 (설명)` segment per season, back to back with no separator) into one line per segment via a lookahead split on `[`; a plain string with no brackets (e.g. "상시 개방") passes through unchanged. The hours block was restructured from a single flex row to a labeled ("운영 시간") stacked block, with the saved-count moved to its own `shrink-0` line so it can never be squeezed again regardless of how long the hours text is.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough — 서울 육상궁 (simple "상시 개방" hours) renders one clean line; 건청궁 (5-season hours) renders 5 separate lines with "571명이 저장" intact on its own line instead of vertically stacked one-character-per-line; "AI 요약" badge shows above the summary and disappears when "자세히 보기" expands to the full text; no console errors on a fresh tab

### Mobile Phase AL: Real AI Summary for Place Descriptions, Full Text on Demand

Status: Complete

Scope — user-requested: the place-detail description was just the raw synced text hard-clamped to 3 lines, so it visibly cut off mid-sentence (e.g. "...1895년(고종 32) 곤녕합 옥호루에서 명성황후"). Wanted a real AI-written summary shown by default, with "자세히 보기" revealing the full original text.

- Added `POST /api/summarize-place` (`src/app/api/summarize-place/route.ts`), same Gemini setup as `/api/recommend`/`/api/translate-trip` (`gemini-flash-lite-latest`, `GEMINI_API_KEY`, 8s timeout) — asks for a fresh 2-3 sentence/~130-char summary in the requested locale, not a truncation. Falls back to `fallbackSummary()` (cuts at the last sentence-ending period within the window, or a word boundary as a last resort — never mid-word) whenever Gemini is unavailable, so the endpoint always returns something displayable.
- `place-sheet.tsx`: only fetches a summary when the description is actually long enough to need one (reuses the existing `isDescLong` >90-char gate — short descriptions skip the API call entirely). Caches the result in `localStorage` (`tripchain:placeSummaries`, keyed `${locale}:${placeId}`) so revisiting the same place/locale is instant with no repeat call. While the summary is loading, the existing 3-line-clamped raw text is shown as a placeholder (unchanged from before) so there's no layout jump; once the summary arrives it replaces that with the short AI text, unclamped. "자세히 보기" now toggles to the full original description (also unclamped) instead of just un-clamping the same text.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (one real `react-hooks/set-state-in-effect` catch along the way — a synchronous `setState` reading the localStorage cache inside the effect — resolved the same way the profile-hydration effect in `mobile-app-shell.tsx` already does, with a scoped disable + comment, not by suppressing the rule blindly)
- Passed: browser walkthrough on 건청궁 — description initially showed the old clamped raw text, then swapped within ~2s to a genuinely rewritten 2-sentence summary ("경복궁 북쪽에 위치한 건청궁은..."); "자세히 보기" revealed the complete original text and the button flipped to "접기"; confirmed `localStorage["tripchain:placeSummaries"]` holds the cached summary keyed `ko:tour-1604652`; no console errors on a fresh tab

### Mobile Phase AK: "Other Places" Prioritizes Proximity, Adds Why-Shown Badges

Status: Complete

Scope — user-requested: "다른 장소도 볼까요?" and its "더보기" full list should favor places near the current chain first, and each card in the full list should show a small badge explaining why it's there.

- `otherPlacesByCategory` (the home-screen preview row) and `viewingCategoryPlaces` (the CategorySheet "더보기" full list) both sorted by `savedBy` before; both now sort by distance to the nearest current chain stop (`distanceToChainKm`, reusing `haversineKm`) — someone already headed to the current 4 stops is far more likely to add a 5th one nearby than a merely popular spot across town.
- Added a `viewingCategoryBadges` memo classifying every place in the open category sheet into exactly one of three `PlaceBadgeKind`s: `"near"` (within 1km of a current stop — `NEAR_CHAIN_BADGE_RADIUS_KM`), else `"popular"` (at/above that category list's own median `savedBy` — relative to the list itself, not a global cutoff, so it stays meaningful whether the category has 5 or 50 candidates), else `"recommended"` as the catch-all. Rendered as a small dark pill (`bg-black/55` + white text, not a pastel `Badge` tone) in each photo's top-right corner in `category-sheet.tsx`, since a translucent dark overlay stays legible over any photo instead of risking a light pastel blending into a bright image.
- `PlaceBadgeKind` and its 4-locale labels (주변/인기/추천) exported from `category-sheet.tsx` / added to `translations.ts`.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough on "종로구에서 역사 탐방 코스" — "다른 장소도 볼까요?" 관광지 row changed from popularity-sorted (나석주의사동상 등, across the district) to proximity-sorted (경희궁 흥화문 / 경희궁공원, both steps from the current chain's 건청궁 stop); 더보기 full sheet showed the same two places tagged "주변", then further-away 중구 spots tagged "추천"/"인기" further down the list; no console errors on a fresh tab

### Mobile Phase AJ: Radius Steps Remember the Chain Last Seen at Each One

Status: Complete

Scope — user-reported: stepping 4km → 8km → back to 4km showed a completely different chain than the one originally seen at 4km, even without touching refresh.

- Root cause: `changeRadius()` always called `buildChain()` fresh, and `scorePlace`/`pickCandidate` both have randomized elements (a random score nudge, and a random pick among the top few candidates per category) — so revisiting an already-seen radius produced a new random draw instead of the same result.
- Fix: added `radiusChainCacheRef` (`mobile-app-shell.tsx`), a `Map<radiusKm, placeIds>` scoped to the current course. A `useEffect` keyed on `[hasResult, radiusKm, chainIds]` snapshots the current chain into the cache for the active radius on every change — covering not just radius-button transitions but also manual edits (drag-reorder, add/remove a stop), so whatever the user was actually looking at at a given radius is what comes back, not just the originally-generated pick. `changeRadius()` checks the cache before calling `buildChain` and restores a hit outright. The cache is cleared at the top of `startCourse`/`startCourseFromPrompt` — i.e. a brand-new search or explicitly hitting "다른 체인 추천받기" (refresh) is still the only way to get a genuinely new chain at a given radius, matching what the user asked for.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough — searched "지금 열리는 축제 위주로 체인 짜줘", widened 1km→4km→8km (each step a different 4-place set as expected), then narrowed 8km→4km and got back the *exact* same 4 places seen at 4km the first time; refresh at the same 4km then produced a genuinely new set; no console errors on a fresh tab

### Mobile Phase AI: English Badge Wrapping + Untranslated District Name in Phase AH's Note

Status: Complete

Scope — two issues the user spotted immediately after Phase AH shipped, both in the English UI:

- **"AI Recommended Course" wrapped onto 2 lines**, pushing the radius/refresh/navigate/optimize-route button row down awkwardly. `en`/`ja`/`zh`'s `aiCourseBadge`/`basicCourseBadge` still had the long form ("AI Recommended Course" / "AIおすすめコース" / "AI推荐路线") — only `ko` had been shortened in an earlier phase (Phase AF-adjacent commit "Shorten AI/basic course badge text"). Shortened all three to match ko's pattern of dropping the trailing "코스"/"course": `en` → "AI Recommended" / "Basic Recommended", `ja` → "AIおすすめ" / "基本おすすめ", `zh` → "AI推荐" / "基础推荐". That alone didn't fix the wrap, though — `Badge` (`components/ui/badge.tsx`) had no `whitespace-nowrap`/`shrink-0`, so as a flex child it could still shrink and wrap even short text. Added both.
- **Phase AH's new "max shown" note left the district name in raw Korean** inside an otherwise-English sentence (e.g. "...Showing every place available in 성동구."), because `intent.areaFilter` is always the Korean district string (it's the ground-truth key used to filter `places`) and was interpolated directly with no translation step. Added `localizeDistrictName(area, locale)` to `recommend-engine.ts` — looks up any place in that district and reads its own per-place `translations[locale].area` (data that already exists for every place, e.g. "Jongno-gu"/"鍾路区"/"钟路区") instead of hand-maintaining a separate district-name table that could drift from it. Wired into `route.ts` before building the note.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: live `/api/recommend` call with `locale: "en"` for "5 spots to go near seongsu" — note now reads "Showing every place available in Seongdong-gu." instead of "...성동구."
- Passed: browser walkthrough in English — "AI Recommended" badge renders on one line, radius/action buttons stay on the same row, no console errors on a fresh tab

### Mobile Phase AH: Honest Note When a Requested Place Count Can't Be Met

Status: Complete

Scope — user-reported: asking for "성수 근처 다섯개 장소 코스" (5 places near Seongsu) only returned 4, with no explanation.

- Traced with temporary debug logging (removed after): Gemini correctly parsed `placeCount: 5` every time (verified with a standalone script calling the Gemini API directly, bypassing the app, for 3 different phrasings) and `buildChain` correctly built a chain from it — the shortfall wasn't a logic bug. The actual cause: 성동구 (Seongdong-gu, where Seongsu-dong sits) has only **4** places in the entire synced dataset (`seoul-places.json`), so a 5-place pool literally doesn't exist there. Checking coverage across all 25 districts found a wide imbalance — 종로구/용산구/성북구 have 50+, while 성동구/도봉구/은평구/영등포구/중랑구 have 1-4 — a data-completeness gap in `scripts/sync-seoul-places.mjs`'s source APIs, not something fixable in the recommendation logic itself. Flagged as a separate, larger follow-up (re-sync or supplement the thin districts) rather than fixed here.
- Fix scoped to what's fixable now: `buildChain` returns a new `requestedCount` (the same clamped count it already computed internally) alongside `placeIds`, so a caller can tell "got fewer than asked for" apart from every other reason a count might come up short. `/api/recommend` compares `result.placeIds.length` against `result.requestedCount` and, when short, appends a locale-aware note to `reason` — framed as "we've shown the maximum available" (user's explicit direction) rather than an apology, e.g. ko: "{구}에 있는 장소를 최대로 담았어요." / a generic form when there's no named district.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: standalone script confirmed Gemini's raw structured output for "성수 근처 다섯개 장소 코스" (and two other phrasings) always returns `placeCount: 5`
- Passed: `grep -c '"area": "성동구"' seoul-places.json` → 4, confirming the data-scarcity root cause
- Passed: live `/api/recommend` calls — "성수 근처 다섯개 장소 코스" now returns 4 places with the reason ending in "성동구에 있는 장소를 최대로 담았어요."; "종로구에서 5곳 코스" (a district with plenty of data) returns all 5 with no such note appended
- Passed: browser walkthrough confirming the note renders in the course card's reason text; no console errors on a fresh tab

### Mobile Phase AG: Radius Buttons Were a No-Op on District-Anchored Courses

Status: Complete

Scope — user-reported: 반경 좁게/넓게 didn't seem to actually change a district-anchored course. Reproduced by narrowing "종로구에서 역사 탐방 코스" to 0.5km and getting stops several km apart within 종로구 — the labeled radius had zero effect.

- Root cause: `buildChain` (`recommend-engine.ts`) has always used the *entire* named district as the pool whenever `intent.areaFilter` is set, ignoring `radiusKm`/`strictRadius` completely (by design — Phase W added this specifically so a district-scoped course couldn't silently spill into a neighboring district on a radius tap). `changeRadius()` in `mobile-app-shell.tsx` passed the current `courseAreaFilter` into every radius-button call, so every tap just re-rolled a random 4-of-~150 sample from the same unfiltered district pool — the "km" label changed, nothing else did.
- First fix attempt dropped `areaFilter` from `changeRadius()` entirely, so radius became a plain distance filter from the district's centroid — real, but able to spill into a neighboring district at a wide setting (confirmed live: 반경 4km on "종로구에서 역사 탐방 코스" pulled in 중구's 남대문 갈치조림골목). Asked the user first, they initially said leaving the district was fine — then, seeing the actual spillover in a screenshot, reversed that: naming a district should cap how far wide can go, not just suggest it.
- Final fix: generalized `poolNear()` (`recommend-engine.ts`) to take its candidate list as a parameter instead of always searching the global `places`. `buildChain`'s district branch now calls `poolNear(areaPlaces, anchor, radiusKm, strict)` — radius genuinely narrows/widens the pool, but every fallback step (including the final "just use everything" one) is bounded to `areaPlaces`, so it can never escape the named district no matter how wide the setting gets. The non-district branch is unaffected (still searches the full `places` list). Restored `courseAreaFilter` state and passed it back into `changeRadius()`'s `buildChain` call.
- Follow-up (same phase, user feedback after the fix above): once the current radius already covers every place in scope (the whole district, or — for a non-district course — every place in Seoul), pressing "넓게" again used to still visibly change the course, because `buildChain` re-samples randomly from the same unchanged pool. That reshuffle looked like real widening even though nothing was actually added. Added `isRadiusAtMaxCoverage` (`mobile-app-shell.tsx`) — compares how many places in scope already fall within the current radius against the total in scope — and used it to (a) disable the 넓게 button once coverage is already complete and (b) short-circuit `changeRadius()` with a new `radiusNoWiderRoom` message ("더 넓힐 수 있는 곳이 없어요...") instead of calling `buildChain` again, so the radius label and course both stay exactly as they were rather than faking a change.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough on "종로구에서 역사 탐방 코스" — initial 1km result stayed all-종로구; narrowing to 0.5km produced a real tight cluster (한양도성·국립현대미술관 서울·국제갤러리·갤러리도올, all Samcheong/Sogyeok-dong); widening to 8km already disabled the 넓게 button (종로구's full extent was already covered); force-invoking the handler anyway surfaced the new radiusNoWiderRoom message without changing the radius label or the course; no console errors on a fresh tab (one `candidates.filter is not a function` seen mid-edit was stale HMR history from the brief window between changing `poolNear`'s signature and updating its call sites, confirmed gone on a fresh tab)

### Mobile Phase AF: Real Brand Icons for the Share Menu (simple-icons), Instagram Added

Status: Complete

Scope — user explicitly asked not to hand-draw share icons and to use "정식 아이콘 이미지" (official icon assets), plus add Instagram:

- Installed `simple-icons` (CC0-licensed, `github.com/simple-icons/simple-icons`) as a real dependency rather than fetching arbitrary image files from the internet. Added `src/features/mobile/brand-icons.tsx` with `XIcon`/`FacebookIcon`/`InstagramIcon`/`WhatsAppIcon`/`KakaoTalkIcon` — each the exact official path data from that package, `fill="currentColor"` so badge color comes from the wrapping button like every other icon in this app.
- Replaced the hand-coded letter glyphs ("X", "f") and repurposed generic icons (`TalkBubbleIcon` for Kakao, `CommentIcon` for WhatsApp) in `trip-detail-sheet.tsx`'s share popover with the real brand marks. Corrected Facebook's badge color to their current official blue (`#0866FF`, from simple-icons' own data — the `#1877F2` used before was their previous brand blue).
- Added a dedicated Instagram badge (its own tooltip/aria-label take over from the old generic "share" one) using the classic recognizable orange→pink→purple gradient background with the white Instagram glyph on top — since Instagram (like TikTok) has no public share-intent URL, this button and the original generic one both trigger the same `shareTrip()` OS share sheet; there's no other way to reach either platform from a website.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (same 2 pre-existing `no-img-element` warnings as Phase AE, unrelated to this change)
- Passed: browser re-check on a different machine/session (fresh `pnpm install`, no leftover popup) — all 5 badges (Instagram, KakaoTalk, X, Facebook, WhatsApp) render correctly, KakaoTalk's cutout renders cleanly, no console errors

### Mobile Phase AE: Real Brand Icons for Map/Share Badges, Per-SNS Share Icons

Status: Complete

Scope — follow-up polish after Phase AD, driven directly by user feedback on how the new icon badges looked:

- The Kakao/Google navigate-menu badges from Phase AD both used the same generic outline pin (`MapPinIcon`), differing only by badge color — genuinely hard to tell apart, per user feedback with a screenshot. First pass: hand-drawn SVG replacements (a Kakao-style blue-pin-on-yellow, a Google-style rainbow gradient pin). The Google gradient initially rendered as solid red due to an SVG bug (`gradientUnits` defaults to `objectBoundingBox`, so raw viewBox-scale coordinates like `x1="3" x2="21"` were being read as fractions far outside 0–1 — fixed by adding `gradientUnits="userSpaceOnUse"`, though the deeper issue was approximating a brand mark by hand at all.
- User then explicitly asked to use their own reference images directly rather than an approximation. They're now saved as real assets (`public/map-icons/kakao-map-pin.png`, `public/map-icons/google-maps-pin.jpg`) and rendered via `<img>` (`object-cover`, clipped to the same circular badge every other icon button uses) instead of hand-coded SVG — both hand-drawn icon components were removed once the real assets were wired in.
- Scope note: this pass only touched the navigate-menu's Kakao/Google badges, since those were the ones with user-supplied reference images. The share menu's X/Facebook/WhatsApp badges (added in Phase AD) stay as coded letter/icon glyphs.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint` (2 pre-existing-pattern `@next/next/no-img-element` warnings, same as the already-committed logo `<img>` elsewhere in this file — not errors, doesn't fail the lint command)
- Passed: browser walkthrough — navigate menu shows the actual supplied Kakao and Google Maps pin images, correctly clipped into matching circular badges; no console errors

Follow-up polish (same phase, immediately after): first pass scaled the Google image *up* (`scale-125`) assuming the pin should fill the badge like Kakao's does — backwards. The user meant the opposite: shrink the rainbow pin so *it* (not the badge frame) matches the size of the blue pin inside the Kakao icon. Switched to `scale-75`, which both shrinks the pin to a comparable size and naturally reveals the white background behind it (the same effect the yellow margin has in the Kakao badge).

Second follow-up: with a plain white fill and a faint `border-border/60`, the Google badge's own circular boundary nearly disappeared against the white popover panel behind it, making the whole badge read as noticeably smaller than Kakao's solid yellow circle even though both are the same 36px box — a contrast problem, not an actual size difference. Switched to `bg-surface-muted` (a visibly distinct light gray, not pure white) and a full-strength `border-border-strong`, so the badge's outer circle is now clearly legible and reads as the same size as Kakao's.

Re-verified in-browser after each round, no console errors.

### Mobile Phase AD: Foreign-Visitor District Matching, SNS-First Sharing, Multi-App Navigate Menu

Status: Complete

Scope — three user-requested items in one batch:

- **Romanized district matching**: `detectAreaFromPrompt` in `/api/recommend/route.ts` only ever matched literal Korean district names, so a non-Korean prompt naming its own district (e.g. "let's explore Jongno-gu") had no deterministic fallback and depended entirely on Gemini catching it — the exact failure mode the Korean check exists to avoid. Added `DISTRICT_ROMANIZATIONS`, a standard-romanization alias table for all 25 Seoul districts, checked with word-boundary regex after the Korean check. "중구" deliberately has no bare-word alias ("jung" is too generic/common to safely match). Verified with an isolated test: correctly matches "Jongno-gu"/"jongno"/"Gangnam"/"Jung-gu", correctly rejects "Jongnoville" and "jungle" (no false positives on partial words).
- **SNS-first share menu**: reordered `trip-detail-sheet.tsx`'s share popover so "인스타그램 · 틱톡 등으로 공유" (the Web Share API path, which is what actually surfaces Instagram/TikTok/etc. as OS-level share targets, image card included) leads, with "카카오톡 공유" demoted to second — matching the product's shift toward prioritizing SNS reach over the Korea-specific KakaoTalk integration. Renamed the copy across all 4 locales to name the actual platforms instead of a generic "share another way".
- **Multi-app navigate menu**: the 길찾기 button previously opened Kakao Map directly with no choice. It's now a toggle that reveals a small row of icon-only badges below it (yellow Kakao badge, blue Google badge) — clicking picks that app. Added `buildGoogleMapsWalkingRouteUrl()` alongside the existing Kakao builder, consolidated into a new `route-links.ts` (replacing the old Kakao-only `kakao-navigate.ts`, since it now covers both providers). Same popover/backdrop pattern already used for the share menu.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: isolated regex test for the district-romanization matcher (6/6 cases, including false-positive guards)
- Passed: live `/api/recommend` call with an English prompt ("Let's explore Jongno-gu for a history walk") confirmed `areaFilter: "종로구"`
- Passed: browser walkthrough — 길찾기 button reveals both map badges; captured the actual `window.open` call for the Google badge and confirmed a correct `google.com/maps/dir/?...&travelmode=walking&origin=...&destination=...` URL; share popover on a real trip shows the SNS option first, KakaoTalk second; no console errors in a fresh tab

### Mobile Phase AC: Optimize-Route Button

Status: Complete

Scope — user-requested after noticing a recommended/loaded course's stop order can be geographically unreasonable:

- A course's stop order isn't always a real shortest walk. `buildChain` already brute-forces the optimal order (`orderByRoute`) for a *freshly generated* course, but two other paths bypass that entirely: manually adding stops one at a time (`findBestInsertionIndex` only ever finds the best spot for the *new* stop, never re-checks the rest) and loading a shared/published course (whichever order its original author left it in — see Phase Z).
- Added `optimizeRoute()` to `recommend-engine.ts`: brute-forces the exact shortest order (reusing `orderByRoute`) for chains up to 7 stops, and falls back to a greedy nearest-neighbor walk for anything longer — a manually-built chain has no upper bound the way a generated course does, and brute-forcing beyond ~7 stops (5,040+ permutations) would freeze the browser.
- Added an "최적 경로" icon button (new `OptimizeRouteIcon` in `app-icons.tsx`, a 3-point route glyph) next to the 길찾기 button, shown whenever a course has 3+ stops (below that there's only one possible order). Reorders the *current* stops in place — doesn't change which places are in the chain, add/remove anything, or touch the anchor/radius state.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough — built a deliberately zigzagging 5-stop course via a `?course=` link (stops ordered to cross the walking path back and forth on the map), confirmed the route line visibly crossed itself before, and clicking 최적 경로 reordered the stops into a clean, non-crossing west-to-east walk with no console errors

### Mobile Phase AB: Honest "예매하기" Placeholder

Status: Complete

Scope — fifth item off the feature-development brainstorm ("예약/티켓 연동"), explicitly requested as a placeholder after confirming there's no real ticketing data source or payment integration to wire up: the dataset (`seoul-places.json`) has no reservation/booking URL field at all, and only 26/300 places even carry a real fee value, so a genuine booking flow isn't buildable right now without a real ticketing partner.

- `place-sheet.tsx` now shows a "예매하기" button for the ~27/300 places that are either paid (`fee` isn't "무료"/"정보 없음") or explicitly require reservation (`hours` contains "예약") — checked against the raw Korean place fields, not the per-locale translated ones, since the substring match only works on the original text.
- Clicking it shows an honest "예매 연동은 준비 중이에요" (booking isn't hooked up yet) toast — reusing the same `share-toast` animation class already used elsewhere — rather than faking a completed booking or navigating anywhere. No real transaction, no misleading confirmation.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough on a paid place (가회민화박물관, 5,000원) — confirmed the button appears only for reservation/fee-flagged places, and that clicking it renders the placeholder toast (verified by batching the click and a DOM read together, since the toast's 2.2s auto-dismiss was shorter than the round-trip of separate tool calls)
- Note: while testing this, the browser tab that had been open across this entire long session (many edits + HMR reloads) started throwing a stale `ReferenceError: derivePreference is not defined` from an unrelated earlier phase's compiled chunk. A brand-new tab against the same (even cache-cleared) dev server had zero errors, confirming it was leftover client-side HMR state in that one old tab, not a real code defect — worth knowing about if a future session sees a confusing error that a fresh tab makes disappear.

### Mobile Phase AA: Weather-Aware Recommendations

Status: Complete

Scope — fourth item off the feature-development brainstorm ("날씨/시간 연동 추천 강화"):

- `/api/recommend/route.ts` now checks current weather via Open-Meteo (`api.open-meteo.com`, no API key needed) at the request's anchor coordinate (or a fixed Seoul city-center fallback when the prompt named its own district, since the route sends `anchor: null` in that case and weather is roughly uniform across the city). Rain is detected either by `precipitation > 0` or a WMO `weather_code` matching drizzle/rain/showers/thunderstorm.
- When it's raining, "실내" is folded into `intent.preferredTags` — reusing the same scoring-nudge mechanism added for personalization in Phase Y, rather than adding a new bonus path — and a short note ("비 소식이 있어 실내 위주로 담아봤어요.") is appended to the response's `reason` text so the user sees *why*.
- Guarded so it never overrides what the user actually asked for: skipped entirely if the prompt's own parsed attributes already include "실내" or "실외". The weather lookup is best-effort (4s timeout, catches all errors) and never blocks or fails the recommendation.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: live-API walkthrough against the running dev server (today's Seoul weather is clear, so the branch couldn't be exercised locally) — confirmed the WMO rain-code classification against real current conditions in Singapore (drizzle, code 53) and Bangkok (rain showers, code 81) vs. clear conditions in Taipei/Tokyo, then called `/api/recommend` with the anchor set to Bangkok's real-time-rainy coordinates and confirmed the response's `reason` picked up the indoor note; a follow-up call with the same rainy anchor but an explicit "실외에서 야외 산책하고 싶어" prompt confirmed the note is correctly suppressed when the user asked for outdoor

### Mobile Phase Z: Shared Course Links Actually Resolve

Status: Complete

Scope — third item off the feature-development brainstorm ("공유 링크로 초대"), scoped down from real-time collaborative editing (which needs a backend the app doesn't have) to fixing what was actually broken: **every existing share button already claimed to share a specific course, but silently didn't.**

- Found while starting this item: `trip-detail-sheet.tsx`'s `shareTrip()` (Web Share/clipboard) and `shareToKakao()` both built their link as `${window.location.origin}/mobile` — the bare app URL, no reference to the trip at all. Opening a shared KakaoTalk card or copied link just landed on the empty home screen; the recipient never saw the course that was supposedly shared.
- Added `src/features/mobile/course-share.ts`: `buildCourseShareUrl()` encodes a course as `?course=<comma-joined place ids>&title=<title>`, and `decodeCourseFromLocation()` reverses it, validating every id against the live `places` list. Since place ids are static bundled data (not server-stored), the link is fully self-contained — it resolves correctly for anyone with the app, no backend required.
- Wired both share functions in `trip-detail-sheet.tsx` to use it. Added a mount effect in `mobile-app-shell.tsx` that decodes `?course=` on load, hydrates the course straight into the home view (skipping the first-run tutorial if one was pending), and strips the param via `history.replaceState` so a later refresh/radius change doesn't keep reloading the same shared course.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough — opened a seed trip ("고궁과 박물관을 잇는 하루"), captured the actual share URL via `다른 방법으로 공유` (`?course=heritage-11-...,tour-130285,...&title=...`), then loaded that exact URL in a fresh navigation and confirmed the course view rendered immediately with the correct title and all 4 original stops, with the query param cleanly stripped afterward

### Mobile Phase Y: Personalized Recommendation Scoring

Status: Complete

Scope — second item off the feature-development brainstorm ("개인화 추천 고도화"):

- Added `derivePreference(bookmarkedPlaceIds)` to `recommend-engine.ts`: a pure function turning a user's bookmarked places into a lightweight taste profile (their most-common category and up to 5 most-common tags among those bookmarks), capped so a handful of bookmarks can't dominate every future recommendation.
- `RecommendIntent` gained optional `preferredCategories`/`preferredTags`; `scorePlace` adds a modest bonus for a match (+12 category, +6/tag) — well below an explicit category/attribute match from the prompt itself (+50/+20), so this nudges scoring rather than overriding what the user actually typed or asked for.
- No backend needed: the non-AI course path (`startCourse` in `mobile-app-shell.tsx`) derives preference from the existing client-local `bookmarkedPlaceIds` state and passes it straight into `buildChain`. The AI path (`startCourseFromPrompt`) can't do that server-side (the `/api/recommend` route has no access to the browser's localStorage), so it sends `bookmarkedPlaceIds` in the request body instead; the route derives the same preference and folds it into the intent in `normalizeIntent`.
- `changeRadius` also carries the preference through, so a wider/narrower course stays personalized too.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: a scripted statistical check (temporary, not committed) confirmed `derivePreference` extracts the right category/tags from a sample bookmark set, and that a preference-aware `buildChain` call shifts its top-ranked place toward the bookmarked category in ~99% of trials (298/300) vs. a roughly even split with no preference (113/70/117) — the current live dataset's near-total lack of per-place tag variety within a category (a data-quality gap already tracked separately) meant the category-level signal, not tag-level, was the one with enough live data to demonstrate; the tag path is exercised by the same code and will show once place-level tagging improves
- Passed: browser walkthrough — bookmarked a place, then captured the actual `fetch` call to `/api/recommend` and confirmed its body carries `"bookmarkedPlaceIds":["tour-130938"]`

### Mobile Phase X: Real Kakao Map Walking Directions

Status: Complete

Scope — first item off the feature-development brainstorm (functional development, "실제 길찾기 연동"):

- Added `buildKakaoWalkingRouteUrl()` in `src/features/mobile/kakao-navigate.ts`, building Kakao Map's public "길찾기" web link (`https://map.kakao.com/link/by/walk/{name},{lat},{lng}/...`, confirmed against `apis.map.kakao.com/web/guide/`) — one path segment per course stop. This link is Kakao-hosted: it opens the installed Kakao Map app when present or falls back to their web map otherwise, so no app-scheme/install-detection logic was needed on our side. Supports up to 5 via points (7 stops total); `buildChain` already caps a course at 6, so no truncation is ever hit in practice.
- Added a `NavigationIcon` to `app-icons.tsx` (flat 2D stroke, matching the existing icon set) and a new circular icon button next to the radius/refresh controls in `mobile-app-shell.tsx`'s course card header, opening the route link in a new tab for the current `chainPlaces`.
- Added `navigateCourseAria`/`navigateCourseTitle` to all four locales in `translations.ts`.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough — captured the `window.open` call for a real 4-stop course and confirmed the decoded URL carries the exact stop names/coordinates in order (남산케이블카 → 환구단 → 공평도시유적전시관 → 모인화랑)

### Mobile Phase W: Fix `changeRadius` Dropping the District Constraint

Status: Complete

Scope — the one known-open item from the Phase V code review flagged as small:

- `/api/recommend`'s `POST` handler computed `intent.areaFilter` (a district the prompt named explicitly, e.g. "종로구") to build the chain but never returned it in the JSON response, so the client had no way to know a course was district-anchored. Added `areaFilter` to the response payload in `src/app/api/recommend/route.ts`.
- `mobile-app-shell.tsx` tracked only `courseAnchor` (a lat/lng point) for the current course, not the district. `changeRadius()` (the 반경 −/+ buttons) rebuilt the chain from `courseAnchor` alone, so a district-scoped AI course silently fell back to a plain radius pool around the anchor point on the first wider/narrower tap — able to pull in places from a neighboring district. Added `courseAreaFilter` state, set from the new `areaFilter` response field in `startCourseFromPrompt` (cleared on its fallback path and in the plain, non-AI `startCourse`), and passed into `buildChain()` inside `changeRadius`. `buildChain` already treated `areaFilter` as ground truth over any radius (`recommend-engine.ts`), so no engine change was needed — just plumbing the field through.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough — prompted "종로구에서 역사 탐방 코스", confirmed the `/api/recommend` response carries `"areaFilter":"종로구"` and the initial 4 stops are all in 종로구; tapped the 반경 + button (1km → 2km) and confirmed the resulting stops (경희궁 흥화문, 서울 운현궁, ...) stayed within 종로구 instead of spilling into a plain-radius pool

### Mobile Phase V: Overlapping Markers, Profile Icon Tabs, Trip Comments

Status: Complete

Scope — three items that came up live while reviewing Phase U's work in the browser:

- **Overlapping constellation-card markers**: a user screenshot showed a numbered map marker fully hidden behind another. Root cause: two seed places (경희궁공원 / 경희궁 흥화문) share byte-identical coordinates in the synced data, so their 24px `CustomOverlay` marker chips rendered exactly on top of each other regardless of the fixed `zIndex: 10` every marker used. Fixed in `constellation-card.tsx` with `spreadOverlappingMarkers()`: any stop within 20m of an earlier stop gets its *marker chip* (not the route line or map bounds, which still use real coordinates) fanned out by ~12m at a golden-angle offset, so 2+ clustered numbers stay legible. Verified by computing real haversine distances for the exact reported places (0m apart before, ~12m after).
- **Profile sub-tab row → icon buttons**: replaced the 4 text pills ("만든 체인" / "저장한 체인" / "좋아요한 체인" / "최근 본 체인") in `profile-tab.tsx` with an icon-only segmented control (matching the existing list/map and ranking-period toggle style already used elsewhere) — a "MY" monogram, `BookmarkIcon`, `HeartIcon` (filled when active), and a new `EyeIcon` (added to `app-icons.tsx`). `aria-label`/`title` keep the full text for accessibility. Verified all 4 states toggle correctly and independently via direct DOM assertions (the browser automation's ref/coordinate clicks were flaking against this session's rapid hot-reload churn, so verification switched to scripted `element.click()` + class checks instead of trusting screenshots alone).
- **Trip comments (new feature)**: the 💬 count on every trip card was pure decoration — no comment content, no way to read or post one. Added a real (still client-local, no backend) commenting feature: `TripComment` type and a deterministic `getSeedComments(tripId)` in `mobile-data.ts` (hash-based, no `Math.random`, only applies to generated `seed-*` trips — never to a user's own freshly published trip) drawing from a small pool of generic Korean comment templates/handles; `userComments` state in `mobile-app-shell.tsx` persisted in the existing `tripchain:profile` localStorage blob; a comment list + input form added to `TripDetailSheet`. The displayed comment count everywhere (feed cards, ranking, profile) now folds in the user's own additions via a single change to the `allTrips` memo, rather than threading a new prop through every `TripFeedList` call site.
- **KakaoTalk share folded into the generic share button**: the standalone brand-yellow "카카오톡 공유" button looked visually out of place next to the app's otherwise neutral icon-button footer. Removed it as its own button (and the now-unused `kakao` `Button` variant) and instead made the existing "공유하기" button open a small popover menu with two options — "카카오톡 공유" (yellow only on the small icon badge) and "다른 방법으로 공유" (the original Web Share/clipboard flow) — reusing the same dropdown-menu visual pattern already used for the trip-detail header's "⋯" delete menu. Footer is back to 5 evenly balanced buttons.
- **Comment count icon → flat 2D**: the 💬 count on feed/ranking cards used a colorful emoji glyph that clashed with the app's flat stroke-icon style (bookmark, heart, etc.). Added an outline `CommentIcon` to `app-icons.tsx` matching the existing icon convention and swapped it in.

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough — marker spread confirmed via exact-coordinate distance calculation, all 4 profile icon tabs toggle correctly, a posted comment appears immediately and increments the count consistently across the trip detail sheet and the explore feed card, comments persist across a reload via localStorage, share menu opens with both options and the feed comment icon renders as a flat outline glyph

### Mobile Phase U: Remaining Phase R Backlog (7, 10-13)

Status: Complete

Scope — closed out the last open items from Phase R's gap review, re-checked against the codebase after the intervening global-culture pivot (Phase "Pivot mobile app to global cultural tourism..."):

- **7 (코스가 지역 하나에 갇힘)**: already resolved by the pivot — `recommend-engine.ts`'s `buildChain` now pools candidates by a radius around an anchor (or a named district) across the full city-wide place set, with a user-facing 반경(radius) widen/narrow control, instead of being confined to one of the old fixed Seongsu/Hongdae/Gangnam areas. No code change needed, just re-verified.
- **10 (좋아요한 코스 목록 없음)**: added a `likedTrips` derived list (`mobile-app-shell.tsx`) and a "좋아요한 체인" sub-tab in `ProfileTab`, mirroring the existing "저장한 체인" pattern exactly.
- **11 (장소 자체 북마크 없음)**: added a separate `bookmarkedPlaceIds` set (persisted in the same `tripchain:profile` localStorage blob), a bookmark-ribbon toggle button in `PlaceSheet`'s header, and a "찜한 장소" horizontal-scroll section in `ProfileTab` for viewing/reopening them.
- **12 (카카오톡 공유 없음)**: added `src/features/mobile/kakao-share.ts`, a loader for Kakao's official JS "카카오톡 공유하기" SDK (`Kakao.Share.sendDefault`, Feed template) — separate product from the Kakao Maps SDK already loaded elsewhere, but same app JavaScript key (`NEXT_PUBLIC_KAKAO_MAP_APP_KEY`; documented in `.env.example`). Wired into `TripDetailSheet`'s footer as a new yellow "카카오톡 공유" button (new `kakao` `Button` variant, new `TalkBubbleIcon`). Verified end-to-end in-browser: the Kakao sharer popup opened and reported "공유 성공" with the correct trip title/description.
- **13 (AI 폴백 여부가 안 보임)**: the `/api/recommend` route already returned a `usedAI` flag, but the client silently dropped it — worse, the "AI 추천 체인" badge was hardcoded to show for every AI-path search regardless of whether the AI call actually succeeded. Added a `usedAI` state in `mobile-app-shell.tsx`; when `isAiCourse && !usedAI`, the badge now reads "기본 추천 체인" (neutral tone) instead of "AI 추천 체인" (blue), and a small notice line explains the fallback. Verified both states in-browser (real AI success, and a fetch-mocked `usedAI:false` fallback).

Verification:

- Passed: `pnpm exec tsc --noEmit`
- Passed: `pnpm lint`
- Passed: browser walkthrough of all five items on the actual project dev server (port 3002 per `.claude/launch.json`) — liked-trip round-trip through the new profile tab, place bookmark toggle + profile section, KakaoTalk share popup success, and both the AI-success and AI-fallback badge/notice states

Housekeeping: also removed a stale, fully-merged leftover git worktree (`.claude/worktrees/global-culture`, branch `worktree-global-culture`) from an earlier session — it was polluting `pnpm lint`/`tsc` with thousands of errors from its own generated `.next` type output, since neither `eslint.config.mjs`'s ignores nor `tsconfig.json`'s excludes accounted for a nested worktree directory.

### Mobile Phase S: Feature Backlog Items 1-4

Status: Complete

Scope — implemented the top 4 items from the Phase R backlog:

- 저장한 코스 목록: `ProfileTab`에 "만든 코스 / 저장한 코스" 서브탭 추가, `savedTrips` derived list를 `mobile-app-shell.tsx`에서 넘김
- 코스 공유: `TripDetailSheet`에 공유하기(`navigator.share` → 클립보드 폴백) + 이미지로 저장(SVG→canvas→PNG 다운로드) 버튼 추가
- 수동 코스 빌더 진입점: 이미 존재하던 `addToChain(!hasResult)` 경로 자체는 그대로 두고, 첫 화면 링크는 다시 "바로 살펴보기" 하나로 정리 (진입은 결과 화면 노출 후 탐색 탭을 통해)
- 지도 리셋 버튼: `ConstellationCard` 줌 컨트롤에 "전체 동선 보기" 버튼 추가, `setBounds` 재호출로 원래 뷰 복귀

Verification: `pnpm lint` / `tsc --noEmit` passed; each item click-tested live in the browser.

### Mobile Phase T: Backlog Items 5/6/8/9 + Per-Place Menu Likes

Status: Complete

Scope — implemented backlog items 5, 6, 8, 9, plus a new feature requested alongside them (menu-level likes per place):

- **로그인/내 데이터 영속화 (5)**: 실제 백엔드/OAuth는 아직 없음(범위 밖) — 대신 `isSignedIn`, `publishedTrips`, `likedIds`, `savedIds`, `likedMenuIds`, `recentSearches`를 `localStorage`(`tripchain:profile`)에 저장하고 마운트 시 복원. SSR과의 hydration mismatch를 피하려고 초기 렌더는 항상 빈 상태로 시작하고, 마운트 후 effect에서 복원 (`react-hooks/set-state-in-effect` 규칙은 이 1회성 hydration에 한해 명시적으로 disable).
- **크리에이터 프로필 (6)**: 새 `creator-profile-sheet.tsx` 추가. `TripDetailSheet`에서 작성자 이름을 누르면 그 사람이 만든 코스 전체 + 합산 좋아요 수를 보여주는 전체화면 시트가 뜸.
- **최근 검색어 (8)**: 검색 성공 시 `recentSearches`에 push(중복 제거, 최대 5개, localStorage 저장). 첫 화면에서 기록이 있으면 로테이팅 예시 문구 대신 "최근 검색" 칩으로 바뀌어 보여줌 — 기록이 없으면 기존 로테이팅 문구 그대로.
- **GPS 기반 내 주변 (9)**: 검색창 안에 위치 아이콘 버튼 추가. `navigator.geolocation`으로 좌표를 받아 `nearestAreaId()`(하버사인 거리 계산, `mobile-data.ts`)로 성수/홍대/강남 중 가장 가까운 지역을 골라 바로 코스를 생성. 권한 거부/미지원 시 조용히 실패(스피너 해제)하도록 처리.
- **장소별 메뉴 + 좋아요** (신규 요청): 카페 카테고리 장소에 한해 메뉴 4~6개를 결정론적으로 생성(`getCafeMenu()`, place id 해시 기반 — Math.random 없음, hydration-safe)하고, 장소 상세 시트에 메뉴 목록 + 하트 좋아요 버튼을 추가. 좋아요 수 기준 정렬, 1위 메뉴에 "인기" 배지. `likedMenuIds`는 `{placeId}:{menuName}` 키로 저장/영속화.

Verification: `pnpm lint` / `tsc --noEmit` passed. Browser-tested: recent-search chip persists across reload; sign-in state persists across reload; geolocation denial resets the spinner without hanging; creator profile shows correct aggregated trips/likes; menu heart toggle updates count and re-sorts, and the liked key round-trips through localStorage.

Known gaps not covered here: item 7 (코스가 지역 하나에 갇힘) and items 10-13 below remain open.

### Mobile Phase R: Feature Backlog (compared against the web app at `/`)

Status: Notes only — items 1-4 done in Phase S, 5/6/8/9 done in Phase T, 7 and 10-13 still open

Scope: reviewed the frozen web app (`/`, `interactive-map.tsx` and friends) against the current mobile app (`/mobile`) to find functional gaps worth developing next.

7. **코스가 지역 하나에만 갇혀 있음** — 성수/홍대/강남 중 한 곳으로만 코스가 만들어진다. 인접 지역을 넘나드는 하루 코스는 현재 구조상(카테고리 안에서만 장소 pool을 뽑음) 불가능.
10. **좋아요한 코스 목록도 없음** — Phase S에서 "저장한 코스"는 만들었지만, `likedIds`(하트)는 여전히 카운트로만 쓰이고 별도로 다시 볼 목록이 없다. 저장 탭과 같은 패턴으로 바로 추가 가능.
11. **장소 자체를 북마크하는 기능이 없음** — 장소 카드의 "담기" 라벨은 사실 클릭해도 상세 시트를 열 뿐, 코스에 넣기 전 장소만 따로 찜해두는 기능은 없다. "코스는 아직 안 정했지만 이 장소는 나중에 가보고 싶다" 케이스를 못 다룸.
12. **카카오톡 공유가 없음** — Phase S에서 넣은 공유는 Web Share API/클립보드 기반인데, 한국 사용자 앱이라 카카오톡 공유하기가 훨씬 자연스럽다. 이미 카카오 지도 SDK 키를 쓰고 있어서, 카카오 디벨로퍼스 콘솔에서 카카오톡 공유 API를 같은 앱에 활성화하면 붙일 수 있음.
13. **AI 추천 실패 시 폴백 여부가 사용자에게 안 보임** — `/api/recommend`가 이미 `usedAI` 플래그를 응답에 담아 보내는데, 프론트엔드에서 그 값을 아예 안 쓰고 버린다. AI가 실패해서 기본 추천으로 대체된 경우에도 사용자는 평소와 똑같이 보여서, 왜 이유(reason)가 안 보이는지 알 길이 없음 — 작은 신뢰성 개선 포인트.

### Mobile Phase Q: Home/Explore/Ranking Polish Batch

Status: Complete

Scope — a large batch of small UI fixes/additions requested together:

- **Real bug found and fixed**: the 성수/홍대/강남 selector chips (and the same pattern on the explore area chips, list/map toggle, and publish-sheet visibility options) went invisible when active — white text landed on a white background. Root cause: `cn()` was layering an "active" class (`bg-primary text-white`) on top of a "base" class (`bg-surface text-muted-strong`) that sets the *same* CSS properties; Tailwind's generated stylesheet order (not JSX class order) decided which one won, and `bg-surface` was winning. Fixed by making every such pair mutually exclusive via a ternary instead of `base + conditional-override`, everywhere this pattern appeared.
- **Home results header**: the "OO 중심 코스" heading now shows the user's actual submitted prompt in bold instead; the AI's `reason` text below it had its own box/padding removed so it lines up flush-left with everything else in the card (this was never a `text-align` bug — both were already `text-align: start`, the reason box's own `p-3` padding was just indenting it further than its neighbors).
- **Chain cards redesigned**: 위로/아래로/삭제 replaced with compact icon buttons (`ChevronUpIcon`/`ChevronDownIcon`/`TrashIcon`) sitting beside the place name instead of a full-width button row below — cuts each card from two rows to one. Added real drag-to-reorder via a grip handle (`GripIcon`) using Pointer Events + `setPointerCapture` (not native HTML5 `draggable`, which doesn't work reliably on touch) — works for both mouse and touch.
- **"OO의 다른 장소" capped**: was showing every remaining place in the area (up to 46); now shows the top 3 per category (by save count) instead, so at most ~12 instead of dozens.
- **Constellation card added to Home results** (`src/features/mobile/constellation-card.tsx`): a scaled-down inline version of the web app's SNS-share "별자리 카드" — same dark/glow aesthetic, place coordinates normalized into an SVG viewBox and connected with a glowing lime polyline, numbered stops as glowing dots. Inserted directly under the "OO 일대" coverage line, not a downloadable image like the web version — just a live visual.
- **Place detail sheet**: tapping the dark backdrop now closes it the same as the × button, with a slide-down + fade exit animation (new `sheet-panel-out`/`sheet-backdrop-out` keyframes) instead of an instant unmount.
- **"바로 살펴보기 >" link** added at the bottom of the pre-search hero, in `--success` green at low opacity — routes straight to the 탐색 (Explore) tab for people who'd rather browse existing courses than type a prompt. (Interpreted this as the intent behind "굳이 검색 안 하고 싶은 사람들" — flagging in case a literal "찾아보기 without typing" flow inside Home itself was actually meant instead.)
- **Ranking tab rebuilt**: added a 주간 랭� / 실시간 랭킹 toggle (weekly = existing `rankScore`; real-time = a mock "activity" sort by likes+saves+comments, since there's no real time-series data yet) and an area filter chip row (전체/성수/홍대/강남), matching the explore tab's pattern.
- **Ranking card width bug fixed**: cards were rendering 423px wide inside a 390px track (33px horizontal overflow, visible as cards bleeding off the right edge). Root cause: a classic CSS Grid gotcha — the `<article>` grid item had no `min-width: 0`, so unwrapped `truncate` title text forced the item's min-content size past its track width. Fixed by adding `min-w-0` to the grid item itself (not just descendants) — also applied proactively to the home chain cards and "다른 장소" list items, which had the same latent (if not yet visibly triggered) issue.
- **Card alignment fixed between Explore and Ranking**: ranking cards had an inline rank-number badge before the thumbnail that explore cards didn't, pushing all ranking-card content 40px further right than explore-card content even though each card was internally consistent. Moved the rank number onto the thumbnail as a small overlay badge (same pattern already used on the home chain cards) so both tabs' cards now start content at the identical x-position (verified: both at 91px from card edge).

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: browser checks for every item above — chip contrast (`background: rgb(79,141,247)`, `color: rgb(255,255,255)` when active), bold prompt heading, capped "다른 장소" count (12), constellation SVG rendering, backdrop-click-close (dialog fully removed after ~200ms), "바로 살펴보기" routing to Explore, ranking toggle + area filter text updating live, ranking card width (390px, matches its track) and title left-offset (91px, matches explore)

### Mobile Phase P: Real AI Recommendations (Gemini)

Status: Complete

Scope:

- Added `POST /api/recommend` (`src/app/api/recommend/route.ts`), a Next.js API route that calls Gemini server-side (key never exposed to the client) to turn the user's free-text sentence into structured intent, then hands that intent to a new local scoring engine to actually pick and order the chain — replacing the old `inferArea()`-only + fixed-first-4 logic for real submissions.
- New pure module `src/features/mobile/recommend-engine.ts`: defines the shared attribute taxonomy (mirrors Phase M's place tags), scores every place in the target area (category match +50, each attribute-tag overlap +20, popularity as a small tiebreaker), then greedily builds the chain by rotating through the requested categories so it doesn't return 4 cafes in a row.
- Model chosen: `gemini-flash-lite-latest`, not `gemini-flash-latest` — benchmarked both directly against the API first. The lite model responded in ~1.4s using ~270 tokens with equally good structured output, versus ~4.7s and ~1270 tokens (mostly an internal "thinking" pass) for the non-lite alias. `thinkingConfig.thinkingBudget: 0` was tried to speed up the non-lite model but returned `400 INVALID_ARGUMENT`, so lite was the right call rather than fighting that.
- Client (`mobile-app-shell.tsx`): `recommend()` and the rotating-example tap now both call the API via a new async `startCourseFromPrompt()`, with a spinner in place of the arrow/lightbulb icon while in flight. `chooseArea()` (the area chip on the results screen) intentionally still uses the old synchronous `startCourse()` — switching area tabs should feel instant, not wait on a network round trip.
- Robustness: if the Gemini call fails, times out (8s `AbortSignal.timeout`), returns malformed JSON, or `GEMINI_API_KEY` is unset, the API route itself falls back to the old `inferArea()` + local scoring (still runs through the same scoring engine, just with an empty intent) and always returns a valid 200 response — the client never has to distinguish AI vs fallback beyond an informational `usedAI` flag. The client also wraps the fetch in try/catch as a second safety net.
- Surfaced the AI's one-line `reason` text under the quoted prompt on the results screen, so the recommendation doesn't feel like a black box.

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build` (confirms `/api/recommend` registers as a dynamic server route)
- Passed: direct `curl` test against `/api/recommend` — correct area + 4 relevant, non-duplicate place ids + reason text, `usedAI: true`
- Passed: browser test — submitting "강남에서 쇼핑하고 분위기 좋은 저녁" correctly routed to Gangnam, picked a category-varied 4-place chain, and displayed the AI's reason line; no flash of an empty/incomplete results screen while the request was in flight (this was a real bug caught and fixed during this pass — `submittedPrompt` was originally set before the fetch resolved, flipping the layout to "results" before there were any results to show)

Known limitation (not fixed this pass): the scoring engine doesn't account for geographic proximity between picks within an area — a recommended chain can span sub-areas that aren't realistically walkable together in one outing (e.g., 건대 + 자양 + 서울숲 in one Seongsu chain). The original static "first 4 places" design had the same issue; worth revisiting once there's a reason to prioritize it.

### Mobile Phase O: 신사 → 신논현

Status: Complete

Scope:

- Follow-up to Phase N: moved all 15 places still labeled 신사 over to 신논현 (Sinnonhyeon), per explicit instruction to fully commit to the 강남역/신논현 side rather than keep a 신사 remnant.
- Relocated coordinates to real 신논현역/봉은사로 streets, renamed anything 신사/도산-specific (e.g. "프릳츠커피 도산" → "프릳츠커피 신논현", "세로수길 뒷골목" → "신논현 뒷골목길"), and updated descriptions that named 신사/도산 explicitly.
- Updated `areaMeta.gangnam.coverage` ("강남역 · 신사 · 역삼 · 논현" → "강남역 · 신논현 · 역삼 · 논현 일대") and recomputed `center`.
- Updated `inferArea()`'s Gangnam keyword regex: dropped the stale 압구정/청담 keywords (no place data has backed them since Phase N) and added 신논현/역삼/논현.
- Fixed the seed trip title/description again (now "강남역에서 신논현까지 잇는 프리미엄 데이트") since two more of its referenced places moved.

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: no duplicate ids, 150 places total
- Passed: browser check — sub-area distribution now 신논현 15 / 강남역 9 / 논현 8 / 가로수길 11 / 역삼 7 = 50; coverage text and default recommended course both reflect 신논현

### Mobile Phase N: Gangnam Re-centered on the 강남역~신사 Line

Status: Complete

Scope:

- Gangnam beta area was skewed toward 신사~압구정 (Sinsa-Apgujeong); re-centered it on the 강남역~신사 corridor per explicit product direction.
- Kept 신사 (15 places) and 가로수길 (11 places) as the northern anchor, unchanged.
- Replaced the 압구정 (12 places) and 청담 (12 places) clusters — the previous southern/eastern anchor — with three new sub-areas along real Gangnam-daero/Teheran-ro geography: 강남역 (9), 역삼 (7), 논현 (8), for the same 50-place total.
- Relocated coordinates to real Gangnam-station-district streets, renamed places where the old name was neighborhood-specific (e.g. "카페 온리 로데오" → "카페 온리 강남대로"), and rewrote descriptions that referenced 압구정/청담 by name.
- Updated `areaMeta.gangnam.coverage` ("신사 · 압구정 · 가로수길" → "강남역 · 신사 · 역삼 · 논현 일대") and `center` (shifted south toward the new midpoint).
- Fixed a consistency gap this surfaced: the `seed-gangnam-shopping` feed trip's title/description still said "신사 압구정" even though 2 of its 4 referenced places had moved — updated to match.

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: no duplicate ids, 150 places total, confirmed via grep count
- Passed: browser check — sub-area distribution confirmed (신사 15 / 강남역 9 / 논현 8 / 가로수길 11 / 역삼 7 = 50), coverage text and default recommended course both reflect the new corridor

### Mobile Phase M: Place Naming + Attribute Tags (prep for AI matching)

Status: Complete

Scope:

- Renamed all 150 places from generic "지역+장르" labels (e.g. "서울숲 브런치") to realistic-sounding business names, mixing invented independents with recognizable franchises for flavor (e.g. "프릳츠커피 뚝섬점", "나이키 라이즈 성수", "국제갤러리 신사") — explicitly mock/placeholder content per product direction, not factual claims about real locations.
- Added a structured attribute-tag layer on top of the existing 2 flavor tags per place (now 4 tags each), drawn from a fixed taxonomy so natural-language intent can actually match against them later:
  - 실내/외: 실내 · 실외 · 테라스
  - 상황: 데이트 · 혼자 · 친구모임 · 가족동반 · 반려동반
  - 분위기: 조용함 · 활기참 · 감성적 · 고급스러운 · 캐주얼 · 한적함
  - 목적: 포토존 · 휴식 · 체험형 · 쇼핑
- Tags assigned per-place based on each entry's actual description/category (e.g. outdoor-seating cafes got 실외, quiet work cafes got 혼자+조용함, pet popups got 반려동반), not applied uniformly.

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: no duplicate place ids; exactly 150 place entries confirmed via grep count
- Passed: browser check — new names render throughout (chain builder, "다른 장소" list, place detail sheet), and the detail sheet correctly shows all 4 tags per place

Architecture Notes:

- This directly unblocks the next phase (real AI recommendations): the plan is for the recommendation API to have Gemini extract structured intent from the user's sentence, then score/filter locally against these tags — mirroring `parseSearchIntent`/`scorePlaceForSearch` already proven out in the web app's `src/features/map/interactive-map.tsx`.
- `.env.local` now also holds `GEMINI_API_KEY` (validated working against the `gemini-flash-latest` model — `gemini-2.0-flash` returned a quota error on this key's project, so `gemini-flash-latest` is the one to use in the API route).

### Mobile Phase L: Place Catalog Expansion (5 → 50 per area)

Status: Complete

Scope:

- Expanded `placesByArea` from 5 to 50 places per area (성수/홍대/강남), 150 total, ahead of wiring up a real AI recommendation step.
- Seongsu: kept the original 5 curated places first (so the default auto-picked course and `seedFeedTrips` references stay stable), then added 45 more adapted from the web app's existing rich Seongsu dataset (`src/features/map/interactive-map.tsx`) — reused real content/coordinates rather than authoring from scratch, since that catalog already covers the same "건대·서울숲·뚝섬" footprint.
- Hongdae and Gangnam: 45 new places each, hand-authored across their sub-areas (합정/망원/연남/연희/상수 · 신사/가로수길/압구정/청담) with plausible real-world coordinates.
- Bumped the explore map's single-area zoom level (6 → 7) after noticing the map only shows pins inside its current viewport — Seongsu's real footprint now spans ~5km (Seoul Forest to Guui/Jayang), so a chunk of the far pins were being panned out of view at the old zoom.

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: no duplicate place ids (checked via grep across the whole file)
- Passed: browser check — home screen's "다른 장소" list shows all 46 non-default Seongsu places (46 + 4 in the default chain = 50); explore list/map correctly reflect the larger catalog

Note (not a bug, just an observation for later): the explore map only renders pins inside the current Kakao Maps viewport/zoom, so at the default zoom for a single area you won't see literally all 50 pins at once — same as any map app. Zoom bump above helps but doesn't fully solve it; worth revisiting once real AI recommendations reduce how much a user needs to browse the raw map.

### Mobile Phase K: Search Input Polish + Icon Revert

Status: Complete

Scope:

- Copy fix: "오늘은 어디를 갈까요?" → "오늘은 어디로 갈까요?"
- Reverted the submit-button icon for non-empty input from the magnifying-glass back to an arrow (`ArrowRightIcon`), because it visually duplicated the search icon already sitting on the left side of the same input. Empty-input state keeps the lightbulb icon from Phase H.
- Recolored the native search-input clear ("×") button to a neutral gray tone instead of its default OS/browser accent color, via `input[type="search"]::-webkit-search-cancel-button { filter: grayscale(1) opacity(0.55); }`.

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: confirmed the icon swap logic and the new CSS rule are present in the served stylesheet

Debugging note (important for future sessions): the first attempt at the clear-button fix used a `mask-image: url("data:image/svg+xml,...")` data URI. That version built fine with `next build` but was silently dropped by the Turbopack **dev**-mode CSS pipeline specifically — it never appeared in the dev-served stylesheet even after edits and dev-server restarts, while `next build`'s output had it correctly. Root cause suspected to be the mixed double/single-quote nesting inside the data URI tripping up Turbopack dev's CSS transform. Switched to a `filter`-based approach (no data URI) and it now appears correctly in both dev and production output. If a CSS/JS change ever "doesn't show up" despite the source file being correct, verify by fetching the actual served chunk (`fetch(url, {cache:'no-store'}).then(r=>r.text())`) rather than trusting the DOM/CSSOM — and don't assume a dev-server restart fixes it if the underlying rule itself may be the problem.

Separately, during this same investigation a real dev-server process-management bug was found and fixed: the restart script (`Stop-Process` by port lookup + immediately `Start-Process` on the same port) could silently fail to release port 3000 in time, leaving an old process serving stale content while later "restarts" no-op. Confirmed via `Get-NetTCPConnection -LocalPort 3000` before assuming a restart succeeded; a `Get-Process node` StartTime check across multiple "restarts" showed the same PID/StartTime still listening. Fix: kill by PID from `Get-NetTCPConnection`, wait, confirm the port is free, only then start, and confirm the "Ready" log line appears before trusting the new server.

### Mobile Phase J: Copy Update + Blue/Green Blobs Meeting

Status: Complete

Scope:

- Copy changes on the hero and results header: "원하는 하루를 말해보세요." → "오늘은 어디를 갈까요?"; "...코스를 추천합니다." → "...체인을 추천합니다."; search placeholder "예: 성수 팝업 보고 조용한 카페" → "원하는 체인을 말해보세요."
- Diagnosed why the blue (primary, top-left) and green (success, bottom-left) blobs never met after the Phase I containment fix: their vertical excursion was capped at ~70px while they sit roughly 470px apart vertically, so they could never reach each other.
- Gave blob-a (blue) and blob-c (green) much larger vertical reach (up to ~190-195px toward each other, timed to peak around the same point in their cycle) so they periodically overlap, while blob-b and blob-d also got noticeably more vertical travel (~120-175px) for the general "more up/down movement" ask.

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: browser check confirming updated copy text and placeholder render correctly, and the new blob keyframe rules (larger vertical translate values) are present in the served stylesheet

### Mobile Phase I: Blob Overlap + Beta Label Tweak

Status: Complete

Scope:

- Raised the "Beta" label closer to the logo (`-mt-3` instead of `mt-1`)
- Redesigned all 4 blob paths to stay closer to their own corner (amplitude reduced from up to 140px back to ~40-70px) instead of sweeping across the whole container, cutting down how often they visually overlap
- Added a springy/back-out `animation-timing-function` at each path's outer keyframe stops so the motion reads as bouncing outward and snapping back rather than a smooth drift
- Fixed the "겹치면 색이 너무 진해짐" (overlaps looking too dark/muddy) complaint at the root: added `isolation: isolate` on `.hero-blobs` and `mix-blend-mode: screen` on `.hero-blob` so any residual overlap lightens/blends instead of stacking opacity into a darker patch

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: browser check confirming `isolation: isolate` / `mix-blend-mode: screen` are applied and the Beta label now sits directly under the logo with a tight negative gap

### Mobile Phase H: Background Blobs + Recommend Icon

Status: Complete

Scope:

- Replaced the recommend/auto-generate icon (shown when the search input is empty) with a lightbulb icon (`LightbulbIcon`, `app-icons.tsx`); the search icon still shows once the user types something
- Gave each of the 4 background blobs its own distinct animation path (`blob-drift-a/b/c/d`, one new keyframe added) with 4-5 keyframe stops instead of 2-3, moving both horizontally and vertically (up to ~140px) and pulsing scale far more dramatically (0.6x-1.45x instead of 0.8x-1.28x)
- Staggered each blob's duration (12s-16s, all different) so their paths desync over time and cross paths in the middle of the container, reading as if they bump past each other rather than moving in lockstep
- Enlarged the blobs themselves (160-220px → 190-260px) for more visual presence

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: browser check on a fresh tab confirming all 4 blobs have unique `animationName`/`animationDuration` values and the new sizes, and the submit button renders the lightbulb icon when empty

### Mobile Phase G: Landing Screen Polish Round 2

Status: Complete

Scope:

- Bottom nav (홈/탐색/랭킹/프로필) is now hidden entirely on the pre-search hero screen; it mounts with a spring/bounce "pop up" entrance (`nav-pop-in` keyframe, back-out easing) the moment a course result appears
- Reworked hero layout to true full-height centering: header (logo/Beta/title/subtitle) is pinned near the top via `position: absolute`, and the search form + rotating example are independently centered at `top: 50%` of the full hero container — so the search bar's vertical position no longer shifts when the header's content (e.g. logo size) changes
- Logo enlarged 4x (32px → 128px) and placed above a standalone "Beta" label (replacing the "Trip Chain Beta" text on this screen only; the post-search screen still shows "Trip Chain Beta" as before); tightened the logo-to-label gap by making the image `block` (removes inline baseline whitespace) instead of relying on negative margin
- Made the rotating example line lighter (`text-muted`, `font-medium` instead of `text-muted-strong`/`font-semibold`) and gave it more breathing room from the search bar (`mt-7` instead of `mt-5`)
- Increased the background blob animation amplitude/speed (translate distance roughly doubled, duration cut from 16-20s to 10-13s, blur reduced 48px→40px, opacity raised slightly) so the movement is clearly visible instead of barely perceptible

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: browser check on a fresh tab — nav absent pre-search, `nav-pop-in` animation confirmed on the nav element right after a search is submitted, logo confirmed at 128px height, search form center measured at ~46% of hero height (vs ~55-61% before this fix), blob animation confirmed running at the new faster duration

Architecture Notes:

- Home tab now renders two structurally distinct layouts (pre-search hero vs post-search results) via a ternary at the top of the `activeTab === "home"` block, instead of one shared container with conditional classes — the two screens diverge enough (absolute-centered hero vs normal-flow list) that sharing one container was fighting the layout rather than helping.
- The shared search form JSX was extracted into a `searchForm` local variable so both branches render identical markup without duplication.

### Mobile Phase F: Landing Screen Refinement

Status: Complete

Scope:

- Fixed the background blob animation actually not rendering: the running dev server (Turbopack) had gotten stuck serving a stale CSS chunk after an earlier duplicate-variable compile error and never recovered on its own. Restarted the dev server (with a clean `.next` cache) to resolve it — confirmed by inspecting the served CSS chunk directly, not just the DOM.
- Added the `tripchain-logo.svg` wordmark above the "Trip Chain Beta" label on the pre-search hero screen
- Re-laid-out the pre-search hero: heading/subtitle/logo now sit near the top (`pt-10`), while the search bar + rotating example are wrapped in their own centered flex block so the search bar lands near the vertical middle of the screen regardless of header height
- Replaced the ambiguous circular arrow button with a state-aware icon: sparkles icon + "코스 자동 추천 받기" label when the input is empty, magnifying-glass icon + "이 문장으로 코스 검색" label once the user types something

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: browser check on a fresh tab confirming blob CSS is present in the served stylesheet and animating (`getComputedStyle().animationName`), logo renders, submit icon/aria-label swap correctly between empty and non-empty input, and search bar sits near the vertical center (~55% of screen height)

Architecture Notes:

- New icons (`SparklesIcon`) added to `src/components/layout/app-icons.tsx` alongside the existing icon set.
- If a future edit to `globals.css` or a component stops showing up despite the file being correct on disk, suspect a stuck Turbopack dev process (check the served asset directly with `fetch(...).then(t => t.text())` before assuming the code is wrong) and restart the dev server as done here.

### Mobile Phase E: Landing Screen Redesign

Status: Complete

Scope:

- Rewrote the pre-search hero copy: "원하는 하루를 말해보세요." / "성수, 홍대, 강남 중심으로 코스를 추천합니다."
- Added an animated gradient-blob background (4 soft blurred circles using the brand palette: `--primary` #4f8df7, `--primary-strong` #2f6fe4, `--warning` #b7e86b, `--success` #8fbf45) that drifts slowly via CSS keyframes, shown only on the pre-search hero screen
- Replaced the static 3-button example list with a single rotating suggestion line (no background box) that cycles through 5 example prompts every 5 seconds with a fade/slide-up transition; tapping it still starts a course with that example
- Made the prompt submit button circular with an arrow icon instead of a rectangular "추천" label

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: manual browser check — hero text, blob elements, circular button, and rotating example line all confirmed present and advancing on a fresh tab with a clean console

Architecture Notes:

- Blob and rotator animations live in `globals.css` (`.hero-blob*`, `.example-rotator`) and respect `prefers-reduced-motion`.
- The blob layer only mounts pre-search (`!hasResult`) to keep the post-search list screens focused; content siblings use `relative z-10` to stack above it.

### Mobile Phase D: Explore Map + Visual Polish

Status: Complete

Scope:

- Added a real Kakao Maps embed to the 탐색 (explore) tab, reusing the app's existing `NEXT_PUBLIC_KAKAO_MAP_APP_KEY`, with a self-contained loader (`kakao-loader.ts`) kept independent from the web-only loader in `src/features/map/interactive-map.tsx`
- Added lat/lng to every mobile place (`mobile-data.ts`) using approximate real-world coordinates for each Seongsu/Hongdae/Gangnam sub-area, plus an area center/coverage lookup used to recenter the map
- Added list/map toggle, a search box, and area filter chips (전체/성수/홍대/강남) to the explore tab
- Tapping a map marker opens the same `PlaceSheet` used elsewhere; adding a place to the chain from outside an active home course now auto-starts a course context (fixes a gap where "담기" from explore had nowhere to land)
- Design polish pass to address the "투박한" feedback: added a category-colored icon thumbnail (`place-thumb.tsx`, `place-icons.tsx`) used consistently across chain stops, other-place rows, feed cards, and trip itineraries instead of plain text rows; added slide-up/fade-in animation for both bottom sheets and a slide-in for the trip detail page (`globals.css`)

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: manual browser walkthrough — explore map renders 15 markers across all areas, Kakao SDK loads with the existing app key, marker tap opens place detail with thumbnail, area/search filters narrow the list correctly

Architecture Notes:

- Kakao SDK types/loader are duplicated (not imported) between `src/features/map` (web, frozen) and `src/features/mobile` (mobile, active) by design, per the earlier decision to keep the two surfaces decoupled.
- Category color/icon system now lives in `mobile-data.ts` (`categoryTone`) and `place-icons.tsx`, shared by the map markers and the `PlaceThumb` component so visuals stay consistent.
- Next candidates: category filter chips on the explore list (not just the map), a real AI-driven recommendation instead of keyword-based area inference, and backend persistence.

### Mobile Phase C: Full Mock Product Loop

Status: Complete

Scope:

- Ported the web product's direction into `/mobile` as a simplified single-screen mock, per explicit product decision to keep data fake for now and prioritize showing the intended experience
- Added a self-contained mobile data layer at `src/features/mobile/mobile-data.ts` (place seed data per beta area, feed trip seed data) so mobile stays decoupled from the web-only `src/features/map` code
- Added a mobile place detail bottom sheet (`place-sheet.tsx`) reachable by tapping any course stop or "다른 장소" item, with an add-to-chain action
- Added a mobile publish flow (`publish-sheet.tsx`) with title/description/visibility and minimum-place validation
- Added a full-screen trip detail view (`trip-detail-sheet.tsx`) with itinerary, stats, like, and save actions
- Added bottom tab navigation: 홈 (prompt + builder), 탐색 (feed), 랭킹 (sorted by score), 프로필 (mock auth + my trips)
- Added a shared feed list component (`trip-feed-list.tsx`) reused by explore, ranking, and profile
- Intentionally left out of this mobile mockup: a real interactive map surface and an admin dashboard, since the product ask was to keep this simple and consumer-facing
- All data remains client-local/session-only; no backend or persistence yet

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: manual browser walkthrough on a 375x812 viewport — prompt submit, area switch, place detail sheet, add-to-chain, publish with validation, trip detail, explore feed (shows new + seed trips), ranking sort order, profile stats and my-trips list

Architecture Notes:

- Mobile feature code lives under `src/features/mobile`, independent from `src/features/map` (web-only, frozen).
- `MobileAppShell` owns all cross-tab state (chain, published trips, likes, saves, auth) and passes it down; child components stay presentation-focused.
- Next phase should be decided by the user: candidates include a simplified mobile map view, real AI-driven recommendations, or backend persistence.

### Mobile Pivot Preview

Status: Complete

Scope:

- Stop extending the desktop web surface from this point forward
- Preserve the existing web home at `/` without further product changes
- Recompose the current product into a single mobile-sized screen
- Add the mobile/app preview at `/mobile`
- Keep local preview available through the existing Next.js dev server
- Treat this as a mobile web/PWA prototype before choosing a native app stack

### Mobile-Only Direction

Status: In progress

Scope:

- Continue product work only under `/mobile`
- Make the mobile first screen a blank AI-prompt style entry point
- Recommend beta courses for three regions: Seongsu, Hongdae, and Gangnam
- Define Seongsu coverage as Geondae, Seoul Forest, and Ttukseom
- Define Hongdae coverage as Hapjeong, Mangwon, Yeonnam, Yeonhui, and Sangsu
- Define Gangnam coverage as Sinsa, Apgujeong, Garosu-gil, and nearby premium areas
- Keep recommendations local/mock until real AI and persistence are introduced

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `/mobile` responds with 200

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`
- Passed: `/` web home responds with 200
- Passed: `/mobile` mobile preview responds with 200

### Phase 1: Initialize Project

Status: Complete

Scope:

- Next.js app with App Router
- TypeScript
- Tailwind CSS
- ESLint
- pnpm package manager
- Git repository initialized on `main`

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Keep application code under `src`.
- Future phases should use feature-based folders under `src/features`.
- Shared UI primitives should live under `src/components`.
- External integrations should be isolated under `src/services` or `src/lib`.
- Next phase should establish design tokens, theme primitives, and base reusable components before app screens are implemented.

### Phase 2: Design System

Status: Complete

Scope:

- Korean-first metadata and page language
- Global color, radius, shadow, typography, and dark mode tokens
- Shared utility helper: `cn`
- Base UI primitives: `Button`, `Card`, `Badge`
- Browser-visible design system board replacing the default English template

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Design primitives live under `src/components/ui`.
- Non-visual shared helpers live under `src/lib`.
- The home screen is still a Phase 2 preview board, not the final product home.
- Next phase should compose the global app layout shell without implementing the map yet.

### Phase 3: Global Layout

Status: Complete

Scope:

- Korean-first application shell for the home surface
- Top search area
- Left discovery panel
- Right quick actions
- Bottom navigation
- Placeholder map canvas reserved for Phase 4
- Shared icon button primitive

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Global shell lives under `src/components/layout`.
- Page route stays thin and only renders the shell.
- Map implementation is intentionally deferred to Phase 4.
- Marker and place-card logic remain deferred to Phase 5 and Phase 6.

### Phase 4: Fullscreen Interactive Map

Status: Complete

Scope:

- Replaced the central placeholder with a fullscreen-style Kakao Map canvas
- Added automatic Kakao Maps JavaScript SDK loading
- Added environment-based app key setup through `NEXT_PUBLIC_KAKAO_MAP_APP_KEY`
- Added custom zoom in, zoom out, and reset controls
- Hid Kakao native map type, skyview, scale, and zoom controls to avoid duplicate UI
- Kept the marker system and place detail cards deferred to Phase 5 and Phase 6

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Map behavior lives in `src/features/map/interactive-map.tsx`.
- `AppShell` remains responsible for global layout and only composes the map feature.
- The map currently uses Kakao Maps JavaScript SDK and requires a Kakao JavaScript app key.
- `.env.example` documents the required `NEXT_PUBLIC_KAKAO_MAP_APP_KEY` variable.
- Kakao app key issuance still requires the user's Kakao Developers account and registered Web platform domain.
- Next phase should introduce a marker data model and marker interactions without mixing place-card state into the map canvas.

### Phase 5: Marker System

Status: Complete

Scope:

- Added a typed place marker data model
- Rendered Kakao custom overlays as category-colored map markers
- Added category filters for all, exhibition, cafe, popup, and walk markers
- Added selected marker state and map recentering from marker/list interactions
- Kept rich place detail cards deferred to Phase 6

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Marker data currently lives beside the map component as seed MVP data.
- Marker rendering uses Kakao `CustomOverlay` so the visual system can be branded without relying on default pin assets.
- Phase 6 should move selected marker details into a dedicated place-card component rather than expanding the map component further.

### Phase 6: Place Detail Cards

Status: Complete

Scope:

- Added a dedicated `PlaceDetailCard` component
- Extended seed marker data with address, description, distance, duration, price, tags, hours, and save count
- Opened the detail card from marker and place-list interactions
- Added close and reopen behavior for the selected place card
- Kept actual Trip Chain candidate mutation deferred to Phase 7

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Place detail display is separated from Kakao map setup in `place-detail-card.tsx`.
- The map component still owns selection and focus state until Phase 7 introduces builder state.
- The "candidate add" button is a UI affordance only; Phase 7 should wire it to Trip Chain builder state.

### Phase 7: Trip Chain Builder

Status: Complete

Scope:

- Added a dedicated `TripChainBuilder` component
- Wired the place detail card's candidate action to real chain state
- Prevented duplicate place additions and showed added state in the detail card
- Added ordered chain display with focus, move up, move down, remove, clear, and preview affordances
- Added Kakao map polyline preview that connects chain places in the selected order
- Added estimated total dwell-time summary for the current chain

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Builder state currently lives in `InteractiveMap` because publishing and persistence are deferred.
- `TripChainBuilder` is presentation-focused and receives all mutation handlers as props.
- Chain preview uses Kakao `Polyline` and is cleared when the chain has fewer than two places.
- Phase 8 should convert the in-memory builder state into a publishable draft with title, description, visibility, and validation rules.

### Phase 8: Trip Publishing

Status: Complete

Scope:

- Added a dedicated `TripPublishPanel` component
- Added publish preparation from the current in-memory Trip Chain
- Added title, description, and visibility fields
- Added validation rules for minimum places, title length, and description length
- Added a publish-ready confirmation state without writing to a backend

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Publishing is still client-local and does not persist data.
- The panel receives the current chain as props and does not mutate map state.
- Phase 9 should use the publish draft shape to render a Trip detail page preview or route.

### Phase 9: Trip Detail Page

Status: Complete

Scope:

- Added a shared `TripDraft` shape for publish output
- Added a dedicated `TripDetailPreview` component
- Connected publish draft submission to a full-page detail preview
- Rendered title, description, visibility, place count, total duration, ordered itinerary, and summary rail
- Kept permanent route, sharing URL, comments, likes, and persistence deferred to later phases

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Trip detail is currently an overlay preview rather than a Next.js route.
- Draft creation is still client-local and suitable for UI validation only.
- Phase 10 should introduce an Explore feed using seed/published trip cards without requiring backend persistence yet.

### Phase 10: Explore Feed

Status: Complete

Scope:

- Added `CommunityHub` overlay
- Added feed cards for seed Trip Chains
- Surfaced the latest locally published draft at the top of the feed
- Added like and save actions as local UI state

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Phase 11: User Authentication

Status: Complete

Scope:

- Added mock guest/signed-in state
- Added a Kakao-style sign-in action placeholder
- Kept real OAuth, token handling, and session persistence deferred

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Phase 12: User Profiles

Status: Complete

Scope:

- Added profile summary surface
- Added local stats for published trips, saves, likes, and following
- Connected profile state to local social actions

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Phase 13: Social Features

Status: Complete

Scope:

- Added local like, save, and follow interactions
- Added social summary cards with comments, likes, and saves
- Kept real comments, notifications, and backend counters deferred

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Phase 14: Ranking

Status: Complete

Scope:

- Added weekly ranking tab
- Added seed ranking scores
- Sorted local and seed trips by ranking score

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

Architecture Notes:

- Phases 10-14 are implemented as client-local MVP surfaces inside `CommunityHub`.
- These phases intentionally avoid persistence and server identity until database integration.
- Phase 15 should introduce a data model and persistence boundary for users, trips, social actions, and ranking inputs.

### Phase 15: Database Integration

Status: Complete

Scope:

- Added `local-database.ts` as the MVP data boundary
- Centralized seed trips, seed users, admin metrics, draft-to-feed conversion, and ranking helpers
- Kept real backend reads/writes deferred behind the new boundary

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Phase 16: Admin Dashboard

Status: Complete

Scope:

- Added an Admin tab to `CommunityHub`
- Added local metrics for trips, users, saves, comments, and reports
- Added a review queue placeholder for moderation operations

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Phase 17: Optimization

Status: Complete

Scope:

- Kept Kakao SDK loading behind a shared promise
- Preserved cleanup for custom overlays and chain polylines
- Added `performance-notes.ts` with optimization checkpoints
- Reduced fixture duplication by centralizing local seed data

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Phase 18: Refactoring

Status: Complete

Scope:

- Refactored feed seed data out of `CommunityHub`
- Split local database helpers from presentation components
- Kept typed draft and feed conversion boundaries stable

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Phase 19: Documentation

Status: Complete

Scope:

- Added `docs/MVP_STATUS.md`
- Documented current MVP scope, data boundary, persistence status, future backend entities, and verification commands

Verification:

- Passed: `pnpm lint`
- Passed: `pnpm build`

### Mobile Phase X: User-journey fixes (2026-11-24)

Status: Complete

Scope (from a walk through the app as a first-time user at 375 px):

- First screen: the language button is gone; a blue menu icon (no circle) at the top left opens a left side menu (frosted, see-through panel, a white card per category): "바로 탐색하기" (explore feed), the language (named "Language", or "언어" when English is set; the four languages fold open under it), and the profile at the bottom. Back button closes the menu (`side-menu.tsx`, history layer). `language-menu-button.tsx` removed.
- Radius step on an AI course asks the AI again with the new radius (answers cached per radius and restored whole), so title, introduction and stops stay one answer and the requested place is not lost; the log is not written again for it (`radiusStep`).
- "코스 확정하기": the AI's title and introduction are filled in, each with a "전체 삭제" button (clears and focuses the field).
- A woven-in (mixed) course gets a fresh introduction from its final stops, never the editor's note; the editor's own note is worded for the person ("~했어요", no "사용자").
- Location denied or failed: a short red message under the search box (home) and on the map screen, instead of silence.
- Requests the app cannot honour now say so in a note box under the introduction (and are logged as `unmet`): another city, unreadable text, opening hours at night, wheelchair/stroller, pets, budget; the writing prompts no longer claim such conditions are met.
- Default course length: kept to about six hours (nine for a whole day, none when the sentence names a stop count); an explicit limit still gets its own note.

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors)
- Checked by hand in the browser pane: menu open/close/back, language folding, explore from the menu, radius step and restore, publish sheet prefill and clear-all, location-denied notices; request notices through `/api/recommend`.

Side menu additions (same day): "화면 모드" (자동 / 라이트 / 다크; kept in `localStorage` `tripchain:theme`, put on `<html data-theme>` before first paint by a small script in `layout.tsx`; every dark block in `globals.css` now has an auto version and a chosen-dark version, and the browser toolbar colour follows), "사용법 다시 보기" (starts the tutorial again), "의견 보내기" (opens the Google Form in a new tab), and the terms / privacy links in small type under the profile. The signed-in profile shows the name only (the small "프로필" caption was removed). Verified in the browser: dark / light / auto switching and its persistence across a reload, the tutorial restart, the layout of all rows.

Side menu, round 3 (same day): changing the language cross-fades the screen; changing the screen mode washes the new colours over the screen as a soft-edged circle spreading from the tapped button (`screen-transition.ts`: View Transitions API plus an animated radial mask, `--wash-r` registered with `@property`; browsers without it ease the colours; nothing moves under reduced motion). "사용법 다시 보기" and "의견 보내기" first ask in the app's own dialog style (texts in four languages). The menu list hides its scrollbar and cannot be pushed sideways (a scrollbar could flash in while rows fold open; it could not be caught by measuring, so this is a safeguard). The terms / privacy links were taken out of the menu again: they stay on the home screen, where Google's sign-in verification looks for them. The language icon's white parts are cut out (see-through) instead of painted white, so it looks right in dark mode. Verified in the browser pane: the transitions fire (the wash runs as a mask animation), both dialogs open and cancel, the icon in dark mode.

Fix after testing (same day): the spreading-colour wash for the screen mode caused an error, so the screen mode now changes with the same cross-fade as the language (the wash code and its CSS are gone). The screen-mode init script in `layout.tsx` is now a `next/script` (React warned about a bare script tag rendered like a component); a freshly opened tab shows no console errors, and the chosen mode still holds across a reload.

Fix after a phone report (same day): on iPhone Safari, changing the language or the screen mode showed the old and the new screen on top of each other (double text, a panel without its blur): that is the browser's View Transitions snapshot, so it is no longer used at all (`screen-transition.ts`). Now the whole app dips to a faint veil and comes back while the change is made (the language: down to 0.12 and up in about 0.4 s; the screen mode: down to 0.55, and every colour also eases for about 0.5 s through `.screen-fade`, which leaves `<main>` alone so the dip keeps its own transition). Checked in the browser pane: the dip and recovery, the class on and off, the mode and language really change; it could not be checked on a real iPhone here, so please look at it there.

Speed of `/api/recommend` (same day; each step is now timed and logged as `[recommend] N ms total, steps: {...}`): the weather lookup runs beside the intent read (about 0.7 s); the intent read is kept for 15 minutes per sentence and language in the server instance, so the refresh button, a radius step or the same sentence again skips its 2.5-4.5 s (a repeat now takes about 2 s in all); the time cut now happens before the review, and the introduction is written beside the review instead of after it (about 1 s when the course was woven, cut or had no pick-step line); and the eating-course anchor search for a request with no place and no location (for example "강아지랑 갈 수 있는 카페 위주 코스") no longer compares all 14,000 dining places with each other (about 13 s): it uses a grid and keeps the answer, so that request went from about 17 s to about 4 s. A first-time sentence still takes about 4.5-6 s, because the intent read itself (2.5-3.5 s on the model chosen until 2026-12-31) is the floor. The writing prompts also stop using the word "사용자" in introductions. Not done: the position wait before the request (up to 4 s on a slow fix) and merging the review into the pick step.

### Mobile Phase DA: Database (Supabase, Seoul) and Account Sync (2026-12-02)

Status: Complete and live (the four environment variables were added in Vercel on 2026-12-02; trip-chain.com /api/feed answers enabled, the keep-alive cron is Active)

Why: reviews and a real community need one shared store; until now everything lived only in each phone's localStorage.

- [x] Supabase project `trip-chain` (organisation "Trip Chain", Free plan, Northeast Asia (Seoul) `ap-northeast-2`). Tables in `supabase/schema.sql` (applied with `node scripts/db-apply-schema.mjs`): `profiles`, `courses`, `course_likes`, `course_saves`, `place_bookmarks`, `course_reviews`, `place_reviews`, `comments`, `reports`. Review/comment/report tables are ready for phases 3-4; `hidden` columns implement "reported content is hidden, not deleted".
- [x] Security: the repo is public, so the browser never talks to the database. All access goes through our API routes (`src/lib/server/db.ts`, `pg` through Supabase's transaction pooler, port 6543). RLS is on for every table and anon/authenticated have no grants: the public Data API answers "permission denied" (checked with the publishable key).
- [x] Sign-in: `/api/auth/google` (still checks the Google token with Google) now upserts a `profiles` row (Google account id, name, photo; no email) and sets a signed httpOnly cookie `tc_session` (HMAC with `SESSION_SECRET`, 180 days, `src/lib/server/session.ts`). `/api/auth/signout` clears it.
- [x] Account data: `GET/PUT /api/me/state` (liked / saved course ids, bookmarked place ids; `merge: true` adds instead of replacing) and `PUT/DELETE /api/me/courses` (one confirmed course; ids must be `mine-<digits>`, at most 300 per person, cover ≤ 400 KB, someone else's id is refused). Input is checked in `src/lib/server/account-data.ts`.
- [x] App side (`src/features/mobile/account-sync.ts`, wired into `mobile-app-shell.tsx`): localStorage stays the working copy. When signed in with a session, the account is read; the first time an account is linked on a device the device's likes/saves/bookmarks/courses are added to it (nothing lost), after that the account is the source of truth. Id lists are sent whole about 1 s after a change; courses one by one when added, changed or removed. No database, no session (signed in before this change) or offline: nothing changes for the person. Comments and recently viewed stay on the device for now (comments move in phase 4).
- [x] Keep-alive: Vercel cron (`vercel.json`, every 3 days at 03:00 UTC) calls `/api/cron/keepalive` (Bearer `CRON_SECRET`), which counts profiles so the free project is never paused for a week of inactivity.
- [x] Weekly backup: `scripts/db-backup.mjs` writes every table as JSON to `backups/<date>/` (gitignored, newest 12 kept, log in `backups/backup.log`); Windows scheduled task "TripChain DB Backup", Sundays 11:00, runs late if the PC was off. First run done.
- [x] Rate limits for `/api/me/state` and `/api/me/courses` (60 per minute) in `src/proxy.ts`.

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors, the 2 old warnings).
- API round trip on the local dev server with a temporary test profile (removed afterwards): 401 without a cookie and with a forged one; empty state; merge and replace of the id lists; course create, bad id refused, delete; keep-alive 401 without the secret and 200 with it.
- Real Google sign-in on localhost (done by the user): profile row created; a like and a save in the explore feed reached `course_likes` / `course_saves` within about 2 s; after wiping them from localStorage and reloading, both came back from the account.
- Not yet checked: a confirmed course syncing from the UI (the API path is tested), and anything on the live site (needs `SUPABASE_URL`, `SUPABASE_DB_PASSWORD`, `SESSION_SECRET`, `CRON_SECRET` in Vercel).

### Mobile Phase DB: Real Numbers, Shared Feed, Comments in the Database, TEST Badge (2026-12-02)

Status: Complete locally; live with the Phase DA environment variables

- [x] No more made-up numbers. The sample courses start at 0 likes / saves / comments (the fame-based fake counts and rank are gone) and the fake sample comments (`getSeedComments`, comment templates and authors) are removed.
- [x] `GET /api/feed` (`src/lib/server/community.ts`): other people's public, not hidden courses (newest 150; the viewer's own come from their account) and real numbers per course id (sample `seed-*` and people's `mine-*`): likes, saves, visible comments, and `weekly` (all three in the last 7 days). The viewer's own likes/saves are left out of the server numbers because the list adds them from the device, so a tap shows at once. Authors appear as a hashed handle (`u-…`), never the profile id.
- [x] `GET /api/course-cover/<id>`: a person's uploaded cover for public / link courses as an image with long cache headers (`?v=<last change>`), so covers are not sent inside the feed and the database is read once per picture version.
- [x] Comments in the database: `GET/POST/DELETE /api/comments` (reading open to all; writing and deleting need a signed-in account; 500 characters; a person's course must be public/link or their own; deleting keeps the row with `deleted_at`). The course screen shows "로그인하면 댓글을 남길 수 있어요" instead of the box when signed out, a "삭제" button on one's own comments, and an error line when posting fails. Without a database the old on-device comments work as before. Place comments (place sheet) are unchanged (phase 3).
- [x] Rankings use the real numbers: 실시간 = likes + saves + comments; 주간 = activity in the last 7 days; the taste order's popularity nudge now comes from real reactions (saturating at 20).
- [x] Sample courses carry `isSample` and a small amber "TEST" tag where the "my course" badge sits, on the cards and the course screen (four languages for its spoken label).
- [x] Profile: the fixed "팔로워 12" is replaced by "좋아요" (the number of liked courses; tapping opens that tab). There is no follow feature yet.

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- Browser (signed in, localhost): TEST tags on the sample cards; the earlier like and save show as 1 on their cards, everything else 0; a comment posted on a sample course appeared with "삭제", reached the `comments` table, and "삭제" marked it deleted (the test row was removed afterwards). Fresh tab: no console errors. Morph (scripted drag, 812 px screen): halfway between peek (540) and half (325) the photos were 111 px wide (between 128 and 96); at half they sat at x 37, 155 px below the sheet's top, i.e. on their list spots; letting go there settled on half with no photos left over; dragging the list face up from half opened explore on 실시간 랭킹. Round trips (scripted): 주간 → expand → explore on 주간 랭킹 → back → the sheet folds with 3 photos into 주간, peek, nothing left over; the same for 실시간; no errors.
- API with temporary rows (removed afterwards): another person's public course appears in the feed with author name, hashed handle and a cover URL that serves `image/jpeg` with cache headers; a private course and its cover stay hidden (404); a signed-out comment POST gets 401; signed-out numbers include everyone's likes.

### Mobile Phase DC: Alpha Feedback Fixes (short links, refresh, map, first-screen return) (2026-12-02)

Status: Complete locally

- [x] Short share links: `POST /api/share` stores the stops, title, language and map-found places in a new `share_links` table and answers an 8-character code derived from the course (the same course always gives the same code); `/s/<code>` redirects to the full course address, so chat-app previews still work (they follow the redirect). The course screen asks for the short link as soon as the share menu opens (the share call itself stays inside the tap) and falls back to the long link when the server cannot make one. Example length: `https://trip-chain.com/s/QLAK1Xj5` instead of several hundred characters.
- [x] A refresh keeps the screen: `view-restore.ts` keeps the open tab, the open course, the map screen, the explore sort/search and the current course (stops, pins, request, title, introduction, notes, radius, anchor) in `sessionStorage` (this tab only, gone when the tab closes, ignored after 6 hours); it is restored on start-up unless a shared link was opened.
- [x] Map screen: "코스 보기" now scrolls to the course's stops (centred) instead of leaving the person at the top of the home screen. A real return to the first screen could not be reproduced from the map (opened from the first screen or from the course).
- [x] Map screen: opened without a course, it asks for the position and glides to it, then zooms in (also used for search results: pan, then an animated zoom to level 4); no position → stays on Seoul; a search or drag before the position arrives wins. Reduced motion → jumps.
- [x] Coming back to the first screen (from the profile, explore or a course) no longer replays the staggered entrance (logo, then title, subtitle, search, buttons each 0.1 s later), which looked like lag; it plays only on the first visit.

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- API: a short link is created, the same course gives the same code, `/s/<code>` redirects (307) to the full course address with the title intact, an unknown code goes to `/mobile`; test rows removed. In the browser the share menu fetched a code and "링크 복사" copied the short link, which resolves to the course.
- Browser (375 px): a course made from the map and a course opened on top of explore both came back after a reload; a map search glides and ends centred at level 4; returning from the profile shows every first-screen element at full opacity within 0.12 s. Fresh tab: no console errors.
- Not checked: the glide to the real current position (location is blocked in the test browser) and anything on a real phone.

### Mobile Phase DD: Own Nickname and Picture, Public Profiles, Follow (2026-12-02)

Status: Complete locally (step 1 of the community plan)

- [x] Database (`supabase/schema.sql`): `profiles.display_name`, `avatar_image` (256 px JPEG data URL), `avatar_updated_at`, `handle` (`u-` + 10 hex of the sha256 of the profile id, stored and unique; existing rows filled); new `follows` table (follower, followee, no self-follow), RLS on, server-only.
- [x] Server (`src/lib/server/profiles.ts`): `GET/PUT /api/me/profile` (nickname up to 20 characters, empty = Google name, no `<>`; own picture or back to the Google photo), `GET /api/profiles/<handle>` (name, picture, follower / following counts, whether the viewer follows, public courses with real numbers), `POST /api/follows` and `DELETE /api/follows?handle=` (signed-in only, self refused), `GET /api/avatar/<handle>` (own picture, long cache with `?v=`). Sign-in answers the profile too; the feed, comments and own courses use the chosen name, the stored handle and the chosen picture; the feed answers `followingHandles`.
- [x] App: "프로필 편집" on the profile (`profile-edit-sheet.tsx`: photo cropped to a square 256 px, "구글 사진으로", nickname with the Google name as placeholder); the profile's numbers are 만든 코스 / 팔로워 / 팔로잉 when the account is linked (else the old 저장 / 좋아요); the chosen name and picture show everywhere the app shows "me" (side menu, profile, my-course badge, new courses). The author screen (`creator-profile-sheet.tsx`) reads a real account's profile from the server: picture, three numbers, a 팔로우 / 팔로잉 button (signed out: "로그인하면 팔로우할 수 있어요"), their public courses; sample-course authors keep the simple view. A comment's author name opens their profile. Explore gets a fourth tab "팔로잉" (newest courses of the people you follow) when signed in.
- [x] Texts in four languages (`statFollowers`, `statFollowing`, `editProfile`, `nicknameLabel`, `nicknameHint`, `profilePhotoLabel`, `changePhoto`, `useGooglePhoto`, `profileSave`, `profileSaveFailed`, `followButton`, `followingButton`, `followSignInHint`, `exploreSortFollowing`, `followingFeedEmpty`).

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- API with two temporary accounts (removed afterwards): the stored handle matches the server's own; nickname trimmed and saved, `<script>` refused; own picture served as `image/jpeg`; follow → 1 follower, self-follow 400, signed-out 401; the feed lists the followed handle and their public course; unfollow → 0; a comment shows the nickname, handle and picture.
- Browser (signed in, localhost): the profile shows 만든 코스 / 팔로워 / 팔로잉 and "프로필 편집"; a test nickname saved and showed on the profile and in the side menu (put back to the Google name afterwards). No console errors.
- Not yet checked in the browser: following someone from their profile screen and the 팔로잉 tab with real people (there is only one real account so far).

### Mobile Phase DE: First Screen "실시간 트렌드 코스" Sheet (redesign plan C) (2026-12-02)

Status: Complete locally

The user picked plan C of the three first-screen mockups (design canvas https://claude.ai/artifact/EtYHsFG76GdfGoCxAej7mt), then asked for the first screen to stay exactly as before with the trend box popping up from the bottom.

- [x] The first screen is back to its old layout (logo, title, subtitle, search box, rotating example). "지도에서 찾기" left it for the side menu (second row, under "바로 탐색하기").
- [x] `home-browse-panel.tsx` (`HomeTrendSheet`): "실시간 트렌드 코스" slides up from the bottom once the first screen has appeared (after the intro on the first visit, quickly on later ones) and shows as much of itself as fits under the first screen's content (`--trend-peek`, 76-300 px from the screen height). Compact text tabs 실시간 / 주간 / 팔로잉 (bold label with a short blue bar; 팔로잉 only when linked) instead of a segmented control; a sideways row of up to 10 cards (cover, rank, title, real 좋아요 · 저장); terms / privacy at its bottom (Google looks for them on the home page). While the search box has focus it slides back down.
- [x] Four resting states (rebuilt sheet): tucked (handle + title, 84 px) → peek (title, tabs, the row) → half (top at 40% of the screen, already showing the explore list: handle, "탐색", the sheet's tabs, vertical cards with rank circles; cards can be opened) → open (explore's own top: back button, explore's segmented tabs), after which the real explore tab takes over with no motion of its own. Back from explore folds the sheet down to peek.
- [x] Finger-driven morph: between peek and half each visible row photo (up to 4), with its rank circle, travels from its spot in the sideways row to its spot in the vertical list in proportion to how far the handle is pulled (size 128 → 96 px, the circle from the photo's top-left to its bottom-left), the row face fading out as the list face fades in; above half the photos ride with the sheet. On letting go the sheet goes to the nearest state (a flick is projected 180 ms ahead) and the photos finish the trip or go back with the same easing. The expand icon plays the same trip by itself to the explore tab. The list face is always rendered (hidden) so landing places can be measured; while photos travel, the copies at both ends are hidden.
- [x] Fixes after the user's phone check: the expand icon did nothing because the hidden list face (opacity 0, stacked over the row face) caught the tap with its own handle, so the tap tucked the sheet instead; the hidden face now has `pointer-events: none`. Dragging down from peek no longer starts the photo morph (only an upward pull does), and settling on tucked moves any photos down with the row instead of back to peek (they used to float over the screen for a moment). The expand trip now starts from the layout effect once the photos exist (it waited on two animation frames before).
- [x] Back from explore: the sheet no longer drops away, vanishes and slides in again (the entrance delay prop changed when the "folding" flag cleared, which re-applied the entrance animation; the sheet now reads it once, when it appears). The way back is the opening played backwards: the sheet mounts open and folds to peek while the photos fly from their list places back into the row.
- [x] The "탐색" title morphs too: it travels with the photos from the sheet's heading (22 px, beside the compass) to the list face's heading (24 px), and above half slides right into explore's place beside the back button (lands at x 76, y 18, where the explore tab's title sits).
- [x] The ranking survives the round trip: it lives in the shell (`trendSort`); coming back from explore the sheet folds into whatever ranking explore ended on (실시간 / 주간 / 팔로잉; 전체 keeps the sheet's own). Before, the remounted sheet reset to 실시간 while explore was on 주간, so the fold showed the wrong list.
- [x] The first screen blurs and dims behind the sheet as it rises (`.trend-backdrop`: 10 px blur, slate at 14%), in step with the finger while dragging, 60% at half (a tap there folds back to peek), full when open.
- [x] Terms / privacy links: in a strip of their own at the very bottom (34 px, page background, hairline on top), apart from the sheet, which rests above it in tucked and peek (both heights include the strip); the strip slides away at half / open and while the search box is in use.
- [x] No expand icon: the handle is the only way up (the icon, its label and the `ExpandIcon` were removed).
- [x] The sheet's tabs are the explore tab's own segmented control (`SlidingTabs`: same glass track and gliding highlight; short labels 실시간 / 주간 / 팔로잉, per the user) in a small size (`size="sm"`, 13 px); the sheet lost its permanent `will-change: transform`, which drew its text soft at rest. The tabs morph with the title and the photos.
- [x] Smoother morph: every travelling piece is drawn once at its landing size and only translated and scaled (photos, title, tabs; the rank circles counter-scaled inside the photos), the drag writes at most one update per animation frame, and settling eases transforms only. Before, widths, heights and font sizes changed on every finger move, so the page was laid out again each time.
- [x] Title "탐색" larger (22 px), line under it "지금 인기 있는 코스" (en "Popular right now", ja "いま人気のコース", zh "当前热门路线").
- [x] Tab switch motion: cards that change place glide to their new places, newcomers rise in one after another, cards that stay make a small wave along the row, and the rank circles pop.
- [x] Draggable handle (same look as the place / share sheets): the sheet follows the finger with no easing (the earlier drag lagged because the sheet still eased while held); the list face's top is a handle too.
- [x] Smoother motion: the sheet is as tall as the screen and is moved with `transform: translateY(var(--trend-y))` per state instead of animating its `top` (which laid the page out on every frame); the entrance uses `translate` so it never pins the transform; no backdrop blur on the moving layer.
- [x] Roomier header: compass badge, "탐색" and its line, then equal-width tabs on a hairline (실시간 / 주간, and 팔로잉 when signed in) with an underline that glides to the chosen one.
- [x] Cards in the row no longer sit at different heights (the row stretched every card to the tallest and a button centres its content: `self-start`, a two-line title box); the terms row flows under the cards instead of over them on short screens.
- [x] Map transitions: opened from the side menu, the green grows out of that row's map icon (it used to fall back to where the old first-screen map button was); leaving it on the first screen draws back into the menu button (`data-map-home-anchor`); with a course it still uses the top-bar map button.
- [x] Tutorial: step 2 points at the trend sheet ("다른 사람들의 코스"), a new step 3 at the menu ("메뉴": the map search, browsing, screen mode and language live there), in four languages.
- [x] Named like the explore tab (user's choice from a second round of four alternatives on the design canvas: ① same name and look, ② two rows, ③ big rank numerals with swiping, ④ cards folding into the list; they kept the sheet's layout and picked the name and ④): the sheet's title is "탐색" with the compass icon and a line "지금 사람들이 많이 보는 코스"; tutorial step 2 is titled "탐색" too.
- [x] Transition ④: on opening, the photos of the row's visible cards (up to 4) fly from the sideways row to their places in the explore list (FLIP with the Web Animations API, a small turn halfway, 45 ms apart, 520 ms each) while the sheet grows and its face turns into explore's top; the copy's own photos wait until they land, then explore takes over (`TREND_HANDOVER_MS`). The copy uses explore's exact comparators so the cards do not shuffle at the hand-over. Reduced motion: no flight.
- [x] Phone feedback (2026-12-03): the first screen loses its subtitle ("서울의 매력적인 장소와 경험을 잇고, …") and moves up (top padding 60 → 40 px, the search box closer to the title), so the sheet rests higher: it now takes what is left under `100dvh - 450px` (was 540) and shows the course photos on a phone.
- [x] From half on the list wears the explore screen's top exactly (user's request after a phone check): the title already sits where explore has it (beside the back button, x 76) and the tabs are explore's own, word for word and at its size and place (실시간 랭킹 / 전체 / 주간 랭킹 / 팔로잉, 320 × 53), so nothing moves between half and the full screen and the title no longer went left and then right. 전체 works in the sheet too (explore's taste order, passed in from the shell as `tasteOrder`; the sorting is shared through `orderByTaste`), and the sheet goes back to 실시간 when it is lowered to the row, which has the rankings only. On the way up from the row the travelling tabs change shape into explore's (built from pieces: glass track, blue highlight, one label per option): the track grows, the highlight narrows to its place, 전체 grows out from between 실시간 and 주간, and the labels turn into the long ones (short text out first, long text in after, never overlapping). Before, opening fully faded the small two-option tabs out while explore's faded in at the same place, which read as a doubled pill. The travelling glass track no longer drops in from the top of the screen: `.ios-glass` eases transforms (for pressed buttons), so it glided from the frame's corner to the row's bar whenever it appeared; it now starts on the row's bar and grows from there.
- [x] The screen behind the sheet frosts over like the side menu's glass (`--panel-frost` tint, blur 28 px, saturation 1.6) and is fully frosted by half: the old 10 px blur at 60% showed the sharp screen and its blurred copy at once.
- [x] Explore reached through the sheet: its search box and the gradient under it rise in after the hand-over (`.explore-dock--rise`: gradient fades in over 420 ms, the box rises from below the screen over 560 ms) instead of popping up.
- [x] In half the list itself moves the sheet, as if scrolled: a swipe up opens the full screen (then explore's own list scrolls on), a swipe down folds it; a mouse wheel does the same (down opens, up folds). A tap on a card still opens the course (the pointer is captured only once the finger moves, and a tap does not fold the sheet).
- [x] In peek the lower part (the row of cards) moves the sheet too: a swipe up opens the full screen with the photo morph, a mouse wheel down does the same; sideways swipes still scroll the row and a tap still opens the course.
- [x] Course-making loader (`course-skeleton.tsx`): instead of five dots that appear and stop, the dots pop in one by one with a line drawn from each to the next (a constellation), the finished figure rests and fades, and the next of five figures begins, for as long as the course is being made. Reduced motion shows the lines already drawn. Not yet watched in a browser.
- [x] Loader redone after the user's look ("못생김"): the dots come first and, as each one lands, a green line (the dots' own green, a thin white halo) runs to it from the dot before; the lines used to be white, started before the dot they ran to and were drawn short (the SVG was stretched with `preserveAspectRatio="none"`, which broke `pathLength`); the ends are now given in % of the box, with no viewBox.
- [ ] Not done (privacy): "지금 많이 찾는 문장" from real requests; what people type is not shown to others.

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- Browser (375 × 812): the first screen in its old layout with the sheet peeking and the cards level; scripted drags: down → tucked, up → peek, up again → explore (sheet gone); Back → the first screen with the sheet folding to peek; 주간 → expand → explore on 주간 랭킹. The test browser paints too few frames to watch the motion itself: check it on a phone. Map from the menu grows from (42, 168), the menu row's icon; leaving draws back to (38, 34), the menu button. Fresh tab: no console errors.

### Mobile Phase DF: Courses Reach the Database, Visibility Menu, Comment Button (2026-12-03)

Status: Complete locally

- [x] Public courses did not show on other phones: devices that had signed in before the database existed had no server session (`tc_session`), so `/api/me/state` answered 401 and the app quietly stayed device-only; nothing was uploaded (the database had 0 courses). Now a 401 while signed in signs the device out with a message (`sessionSignInAgain`) asking for a fresh sign-in; after it, the device’s own courses are uploaded. On every link (not only the first) courses that exist only on the device are sent; failed uploads are retried instead of counted as sent. `/api/me/state` GET answers 503 without a database and 401 only without a session.
- [x] Visibility of one’s own course from a ⋯ menu (`visibility-menu.tsx`): on the course cards in the explore and profile lists, and inside the course screen’s ⋯ menu above "코스 삭제"; 전체 공개 / 링크 공유 / 비공개 with the current one ticked. The account sync sends the change.
- [x] The visibility menu made smaller after the user’s look ("너무 장황함, 테마에도 안 맞음"; they picked C of three drawn alternatives): one row "공개 범위 · 전체 공개 ⌄" with the current choice’s icon, folding open in place into the three choices (globe / link / lock icon and the name, the current one ticked in blue); no heading or hint lines. New `GlobeIcon`, `LockIcon` in `app-icons.tsx`.
- [x] Your own course shows exactly as you wrote it: an English title ("test test") was shown as its Korean translation ("테스트 테스트") in the Korean app, because `localizeTrip` used the stored ko translation; it now skips translations for `isMine` courses. Other people still see the translation for their language.
- [x] The course ⋯ menu restyled after the user’s look ("간격 어색, 테마와 안 맞음"): its own `.action-menu` look in the side menu’s manner (its blur and saturation, a softer 28 px radius and shadow, blue icons, bold labels), every row one height (48 px rows, 44 px choices) and lined up on one edge instead of the indented choices, the choices folded out in a faint well, the delete row the same height in red. The tint is the near-opaque reading glass: inside a course card (itself blurred) a thin frost showed the card through it. In a course card the menu starts folded open (nothing else is in it), opens downward when the card is near the top (upward it slid under the list’s sticky tabs), and the card with the open menu sits above the next card.
- [x] Picking a visibility no longer closes the menu on the tap ("변경된지도 모르게"): the change is made at once, the tick jumps to the new choice with a pop (and a tick under the finger where supported), the row shows the new value, and the menu closes 0.7 s later; in the course screen a toast says "공개 범위를 바꿨어요 · 비공개" (four languages, `visibilityChanged`). Tapping the current choice just closes it.
- [x] One look for the short floating messages (`toast.tsx`, `.toast-glass`; the user found the wide white bar over the map awkward): a small frosted-glass pill, centred, 12 px above the round buttons, with a blue tick for something done or an (i) for a notice (link copy failed, image failed, needs 2 places, KakaoTalk failed, reservation coming soon). Used by the course screen (shared, link copied, image saved, visibility changed, added to course, and the failures) and the place screen (reservation coming soon).
- [x] One look for every action list (user: "글꼴 크기, 형식 다 다름"; `menu-styles.ts`: `MENU_ROW`, `menuIcon`, `menuRowTone`): 48 px rows, a 20 px blue line icon with no circle, the label at 15 px semibold, destructive rows red icon included. Applied to the course screen’s ⋯ menu (공개 범위, 코스 삭제), the course card ⋯ menu, the stop ⋯ menu while editing a course (고정 / 삭제: now the same glass as the other menus, its pin icon blue), and the share sheet’s 링크 복사 / 이미지 저장 / 더보기 (were bold, in blue circles, with dividers). Left as they are on purpose: the side menu (the main navigation, larger rows) and the map search results (two-line results with category colours).
- [x] 팔로잉 taken off the explore tabs and the 탐색 sheet (user: four tabs felt cramped, back to 실시간 랭킹 / 전체 / 주간 랭킹); the following feed code stays for later.
- [x] Tutorial step 2 ("탐색") no longer mentions the removed top-right icon: "위로 쓸어 올리면 전체 목록이 펼쳐져요" (en, ja, zh too).
- [x] Comment button in the course screen’s floating bar: scrolls to the comments. Order of the bar (user’s request): 지도 · 좋아요 · 댓글 · 저장 · 공유.
- [x] Nickname at the first sign-in (`NicknameSetupSheet` in `profile-edit-sheet.tsx`): a sheet asks for the name others see on one’s courses and comments; "구글 이름 그대로 쓰기" keeps the sign-up (Google) name. Asked once per account: the server tells `nicknameChosen` (`profiles.display_name` not null), and keeping the Google name now stores an empty nickname instead of null. Accounts made before this are asked once too. Changed later under 프로필 편집. A nickname change reaches every course already made: the server reads the name from the account, and the app shows its own courses under the current name (`ownTrips`). Texts in four languages (`nicknameSetup*`).

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- Browser (390 × 700): a test course (own, public) in localStorage: the card’s ⋯ menu showed 전체 공개 ticked, choosing 비공개 stored `private` and closed the menu; the course screen’s ⋯ menu shows the three choices and delete. The comment button scrolled to "댓글 0". An old sign-in faked in localStorage was signed out with the message and kept its course. localStorage restored afterwards.
- Loader: the same markup and styles drawn on the page: green lines from dot centre to dot centre, each starting after its dot. Detail bar order checked.
- Not checked in the browser: the nickname sheet (needs a real Google sign-in); check it on a phone at the next sign-in.
- Each phone must sign in once more for its courses to reach the database.

### Mobile Phase DG: Live Opening Hours on Opening a Place (2026-12-09)

Status: Done, committed 2026-12-09. Key `GOOGLE_PLACES_API_KEY` ("TripChain Places (server)", Places API (New) only) added to `.env.local`; Vercel still needs it.

Most stored hours are empty (sights 1,307 of 1,484; restaurants all 14,129) and stored hours go stale, so hours are read live when someone opens a place (user’s choice: "둘 다 쓰기").

- [x] `GET /api/place-live?name=&lat=&lng=&lang=` (Google Places API (New)): a Text Search that returns IDs only (free tier), restricted to a box of about 330 m around our pin, then Place Details for `regularOpeningHours.weekdayDescriptions`, `currentOpeningHours.openNow`, `location`, `googleMapsUri`; the match must be within 300 m. Only the Google place ID is kept (in memory; Google’s terms allow it), never the hours. 4 s timeout, `Server-Timing` header (search / details), rate limit 30 a minute / 300 an hour. Without `GOOGLE_PLACES_API_KEY` it answers 503 `not_configured`.
- [x] `place-live-hours.tsx` in the place sheet (sights and restaurants): "오늘 …" with an 영업 중 / 영업 종료 badge and the week on a tap, "Google 지도 정보 · 실시간" linking to the place on Google Maps; while loading a small shimmer (or our stored hours if we have them); when Google has nothing: our stored hours, else "네이버지도에서 영업시간 보기". Answers kept for the visit only. Texts in four languages (`live*`).
- [x] Name check besides the 300 m distance (`displayName` from Place Details, no extra cost): one name inside the other, or two-letter pieces at least 60% alike, so a different shop next door ("쌍문동부대찌개" vs "착한 부대찌개" 185 m away) is never shown.
- [x] Failed calls (429, outage) are not remembered for the visit; only real answers are.
- [x] One card, one map link (user: Naver and Kakao showed as two separate things): the hours cell ends in a single hairline link row — a restaurant’s Kakao page ("카카오맵에서 영업시간·메뉴 보기") always, otherwise "네이버지도에서 영업시간 보기" only when no hours could be shown (the cell then says "확인된 정보 없음"). The separate full-width Kakao button is gone.
- [x] Less busy (user: "너무 조잡해"): a restaurant’s stay time is a small pill ("약 45분", `stayAbout`) at the start of its tag line, out of the hours card; today’s line is itself the week toggle (no chevron); "Google 지도 정보 · 실시간" is small and muted at the right. Link colours sit on an inner span, because the unlayered global `a { color: inherit }` beats a colour utility on the link.
- [x] Measured on 20 places (10 sights, 10 restaurants spread over the districts): hours found for 13 (sights 5/10, restaurants 8/10); first open about 0.3 s (median 310 ms: search ~190 ms + details ~85 ms), with the cached place ID about 0.1 s. Misses are places Google has no hours for (parks, royal tombs, plazas, some markets) and they get the Naver Map link.

Verification so far:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- Browser without a key: the route answers 503 `not_configured` (400 for a bad request); a restaurant’s sheet shows 운영 시간 with the Naver Map link.

### Mobile Phase DH: Easier Choosing — Visible Alternatives, Choice Log, "둘 중 어디?" (2026-12-09)

Status: Done, committed 2026-12-09. The `course_duel_votes` table is already created in the Supabase database (additive; `supabase/schema.sql`).

User’s idea: let people pick one of two, for easy participation and ranking data, without getting in the way.

- [x] A course stop’s alternatives: the panel offers 3 instead of 5 (`SWAP_CANDIDATES`). The button first became a labelled pill "⇄ 대안"; the user found it too loud ("노골적이고 못생김"), so it is back to the round button like the ⋯ beside it, now with the swap arrows in blue (instead of a grey map-search icon) as the quiet cue.
- [x] Every pick in that panel is logged (`choice-log.ts` → `/api/log` `type: "choice"` → the log sheet, kind `choice`, rating `swap` / `add`): the picked place first, then the stop it was chosen over and the alternatives left.
- [x] "둘 중 어디?" card in the explore feed’s 전체 list (explore tab and the home sheet), after the 6th and 14th course: two courses side by side (same district first, "성동구, 어디 갈래요?"), one tap picks, and the card turns into share bars with percentages and "N명이 골랐어요"; tapping again opens the course. Pairs change by day, never two with the same cover photo, never a pair this device already answered (`tripchain:duels`), no course in two cards.
- [x] `POST /api/duels` stores one vote per account, or per device (`tripchain:deviceId`, `d-<uuid>`) when not signed in; changing your mind overwrites; answers with the pair’s counts and logs the pick (rating `duel`).
- [x] The duel card stands apart from the course cards (user: "너무 똑같아보여"): `.ios-row-duel` gives it a blue edge and a faint blue wash over the card background (last in globals.css, works in both themes). (A "VS" circle between the pictures was tried and removed: the user found it ugly.)
- [x] "비슷한 코스" on the course screen, below the comments (first placed above them; the user moved it) (`similar-courses.tsx`): up to 6 other non-private courses as a swipeable row of small cards (photo, title, district · N곳), scored by shared places (×3), same cover district (×2), shared districts and overlapping kinds of places. Tapping one opens it in place of the current one (the sheet is keyed by course, so it starts at the top).

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- Browser: the pills read 대안 in blue, the panel lists 3; `/api/log` choice → 200, a bad duel → 400; the duel card voted once (100% / 0%, 1명이 골랐어요), then that test vote was deleted from the database and the device.
- Not done: ranking does not use the duel or choice data yet (needs some votes first). The log sheet’s Apps Script receives a new kind `choice`; check that it lands in the sheet as expected.

### Mobile Phase DI: No Closed Stops in a Recommendation (2026-12-09)

Status: Done, committed 2026-12-10

User: "애초에 휴무면 추천을 안 하면 좋을텐데". Checking every candidate would cost hundreds of lookups per recommendation, so only the final stops are checked (user chose this).

- [x] `src/lib/server/google-places.ts`: the Google lookup shared by `/api/place-live` (refactored onto it) and the new `/api/place-open`; also reads `regularOpeningHours.periods`, and `opensOnDay()` (a period without a close = around the clock). A daily budget of Details calls per server instance (`GOOGLE_PLACES_DAILY_BUDGET`, default 1500): past it the answer is "unknown".
- [x] `POST /api/place-open { day, places }` (≤12, day 0 = Sunday) → `{ status: { id: open | closed | unknown } }`, all looked up at once.
- [x] After a recommendation (`open-check.ts`): the day comes from the sentence (모레, 내일/tomorrow, 월~일요일, 토욜/주말/weekend → Saturday; else today in Seoul). Stops closed that day are swapped, before the course shows, for the first of 3 nearby alternatives (`rankReplacementStops`) not known to be closed; one more batched check. 3.5 s timeout: a slow or failed check changes nothing. A box under the introduction says "오늘 쉬는 곳이 있어서 바꿨어요" (or the weekday), lists "A → B" and offers "원래대로 되돌리기".
- [x] Your own and saved courses: each stop is checked against today when the course opens, and a closed one shows "오늘 휴무 ·" in red before its details. Other people’s courses are not checked (no lookups while browsing).

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- `/api/place-open`: 서울 숭례문 closed on Monday and open on Wednesday, 여의도한강공원 open, a place without hours unknown; 480 ms cold, 84 ms with cached IDs.
- End to end ("월요일에 숭례문이랑 남대문시장 둘러보는 코스"): 덕수궁 → 서울 한국은행 본관, 서울 숭례문 → 환구단 before the course showed (two /api/place-open calls, ~0.5 s each); the introduction was rewritten for the new stops (one /api/describe-course call); "원래대로 되돌리기" brought back the original five stops and the box went away.
- [x] After a swap the introduction is written again for the new stops (it named the closed places otherwise).
- [x] The notice sits under the introduction, aligned with it (no box): "월요일 휴무라 변경했어요." with "되돌리기" at the right, then one "덕수궁 → 서울 한국은행 본관" line per swap (user wording).
- [x] Course heading: the "서울 전역 · 예상 N분" line is gone; the time joins the sentence line ("숭례문 코스 · 예상 342분", the sentence truncates first). Without an AI title the sentence is the heading and "예상 N분" sits under it.
- [x] First-screen sheet: the frosted backdrop blurs half as much (28px → 14px, saturate 1.6 → 1.3), and letting go at half opens it all the way (half is no longer a resting place when dragged).
- [x] The small logo at the top (shown once the title scrolls away) is a button, "첫 화면으로": from a course it closes the course the same way Back does (cancels a generation in flight; the history entry pops), then scrolls to the top. Picked over a separate home button (user).

### Mobile Phase DJ: 내 취향 찾기 (2026-12-11)

Status: Done

User: "프로필에서 내 취향 찾기… 몇 개의 선택지들을 고르면 그걸 토대로 나를 위한 알고리즘 세팅" (instead of a taste summary learned only after many courses). A first version for the user to judge.

- [x] `taste-picks.ts`: picks = kinds (전시·미술관, 궁·역사, 골목 산책, 공원·한강, 야경, 체험, 시장, 카페, 맛집), moods (조용한, 활기찬, 감성적인, 이색적인), pace (여유롭게/적당히/알차게), time (오전/오후/저녁/상관없어요); each kind and mood maps to place categories and attribute tags. `normalizeTastePicks` keeps only known values.
- [x] `taste-sheet.tsx`: four questions, one screen each, progress bars, 건너뛰기/다음/완료, back steps back; "나의 취향 초기화" when picks exist. Profile: a "내 취향 찾기" row under the stats; once set it reads "내 취향" with one summary line ("전시·미술관, 골목 산책 좋아하는 조용한 여행자") and a chip per pick.
- [x] Stored in `tripchain:profile` (`tastePicks`) and, signed in, on the account (`profiles.taste jsonb`, applied to the live DB; PUT `/api/me/profile { taste }`, GET returns it). The account’s picks win on sign-in; an account without picks takes the device’s.
- [x] Used by: AI recommendations (sent as `taste`; picked categories and tags come before the bookmark-learned ones; pace stands in for the read’s default "balanced", time fills an unsaid start time), plain courses (same preference merge) and the explore order (picks vote like saved places, weight 3). Dining kinds (카페, 맛집) show in the profile but do not steer recommendations (meals and cafés are woven in anyway).

Verification:

- Passed: `tsc --noEmit`, `pnpm lint` (0 errors).
- Browser (local sign-in state set by hand, restored after): profile row → four questions → saved; the profile shows the summary and chips; `tripchain:profile.tastePicks` holds the picks; no console errors.
- `/api/recommend "종로구 코스"`: none → 북촌, 창덕궁, a restaurant, 익선동; 전시+골목·조용·여유 → 삼청동길, 북촌, 창덕궁, 낙산공원; 궁·야경·활기·알차게 → 이화동 벽화마을, 창덕궁, two restaurants. A nudge, not a filter.
- Account sync checked with the user’s real sign-in: the picks reached `profiles.taste`.

Follow-ups the same day (user):

- [x] Renamed 나의 취향 / 나의 취향 찾기; a light-bulb icon (`BulbIcon`; the sparkle was the constellation-card button’s); the row uses the duel card’s blue border and tint (참여하는 상자). Profile header: no box or dividers, the numbers one small line ("3 만든 코스 0 팔로워 0 팔로잉") above 프로필 편집.
- [x] Your own picture in the top-right corner of your course opens your profile.
- [x] Questions are now this-or-that cards (6): 요즘 뜨는 핫플 / 아는 사람만 아는 로컬, 새로운 경험에 도전 / 검증된 곳으로 안전하게, 북적이는 활기 / 한적한 여유, 옛 서울의 역사·전통 / 지금 서울의 트렌드, 바깥 공기 마시며 / 실내에서 편하게, 몇 곳만 여유롭게 / 최대한 알차게 (the time-of-day question is gone). Drag the card toward a side or tap it; 둘 다 좋아요 and 건너뛰기 go on without a lean; the card flies off and the next one (peeking behind) comes up. Picks are `{ answers: { question: a | b | both } }`; the first version’s shape is dropped. Summary: the first three leanings ("로컬·한적·역사 여행자"). 핫플 vs 로컬 maps only to tags for now (no popularity signal in the data).
- [x] Quiz screen: the top-left button is ✕ and closes the questions (nothing saved); "이전 질문" sits at the bottom left from the second question. The hint ("좌우로 밀거나 눌러서 골라요") is above the question, both left-aligned. Each side shows a light pictogram in a white circle (불꽃/가게, 로켓/방패, 사람들/잎, 궁궐 지붕/빌딩, 나무와 해/소파, 찻잔/번개); the left and right arrows sit in small circles at the card’s bottom.

Deployment note (2026-12-02): Vercel did not pick up the push of 27a440f (no status on the commit after 10+ minutes, while earlier commits got "Deployment has completed" within minutes); an empty commit (d94511e) re-triggered it and it deployed.
- [x] A vote can be taken back or changed: tapping the picked course again cancels it (`DELETE /api/duels`, and the pair is forgotten on the device), tapping the other one moves the vote (the POST overwrites). Opening a course is now a small "코스 보기 ›" link under each side, so the picture is always the vote; the footer says "N명이 골랐어요 · 다시 누르면 취소, 다른 쪽을 누르면 바꿔요".
- [x] Small map inside a stop’s alternatives panel (`swap-mini-map.tsx`; user: list and the big map at the top could not be seen together, and the big map did not zoom to the area): 176 px, fitted to the stop and its alternatives, with the stop’s number, the stops before and after it faded with the walk dashed, and A/B/C. Tapping a letter (or the row’s name) picks it out: the letter turns blue, the place’s name shows above it in a dark pill, and its row in the list is tinted; tapping the pill, or the row again, opens the place. Fixed map (no drag/zoom) since it sits in the scrolling page.

### Mobile Phase DK: 설정, 프로필 공유, picture flight (2026-12-11)

Status: Done

- [x] Taste quiz polish: the next card shows blurred behind and sharpens as the top one flies off; 건너뛰기 | 둘 다 좋아요 order; English "Both"; 둘 다 좋아요 lights both halves and ticks its button; a skipped question shows "건너뛰었어요" (ticked) when you step back to it.
- [x] 설정 (`settings-sheet.tsx`), the gear at the profile’s top right (the hidden slider tab is gone): 계정 (picture, name, Google account), 새 코스 공개 범위 (device setting, `settings-prefs.ts`; the publish sheet starts on it), 화면 (Language, 화면 모드), 도움 (사용법 다시 보기, 의견 보내기; the side menu’s confirm dialog is shared as `MenuConfirmDialog`), 정보 (이용약관, 개인정보처리방침, 버전). At the bottom, one line of text buttons: 로그아웃 (blue, new `LogoutIcon`) and 회원 탈퇴 (red), which asks first and calls `DELETE /api/me/profile` (deletes the profile row; everything else of theirs cascades; the session ends; the device copy stays). 로그아웃 left the profile header.
- [x] 프로필 공유 (`profile-share-sheet.tsx`): a share button beside 프로필 편집 opens an Instagram-style blue screen with a card (picture, name, @handle, QR from the `qrcode` package) and 공유하기 / 링크 복사. The link is `/mobile?profile=<handle>`; opening it shows that person’s profile once and then drops the parameter.
- [x] Tapping your picture on your own course flies it ("받아주기": the landing spot, a soft disc, swells to catch the copy, which comes in on a low arc; then both settle with a springy size pulse; the circle never changes shape, no ripple) to the profile’s picture (`avatar-flight.tsx`, portalled to the page, target re-measured every frame).
- [x] Empty-list messages wrap by word (break-keep, balanced).
- [x] 프로필 공유 reworked: the card pops up (small overshoot) over the blurred, dimmed profile; smaller; the Trip Chain logo under the QR; theme blues only (the QR in `--primary-strong`; the off-theme Tailwind blues are gone); an X at the bottom centre (tapping the blur closes too).
- [x] 나의 취향 asks who you travel with in two steps: 혼자서 자유롭게 / 누군가와 함께, and only after 함께, a tap card 친구 / 연인 / 가족 (with the same faint dividers). Stored as `answers.company` + `companion`; leans: 혼자→혼자·조용함, 친구→친구모임·활기참, 연인→커플·로맨틱·야경, 가족→가족동반·도보코스. The summary chip shows 혼자 / 친구 / 연인 / 가족 (or 함께).
- [x] Scroll: the main screens remember their place. Going forward to explore or the profile starts at the top; coming back to the first screen or course returns to where it was; a new course starts at its top; a course opened in place (비슷한 코스) starts at its top; switching profile sub-tabs while scrolled past the tab bar brings the bar back under the header. Overlays (course, place, settings, taste, share) keep the screen under them as it was.
- [x] Trend sheet handle: a tap opens it a step (tucked → peek → explore; open → peek) through the same path as a drag, so it hands over to the real explore screen (before, a tap stopped on a look-alike list that would not scroll and whose Back did nothing). Tucked height 84 → 102 px for room under the title.
- [x] Other people’s courses show the author’s picture (their upload or Google photo, now sent with the feed) where “my course” sits, on cards and the course screen; on the course screen it opens their profile, the picture flying to it. Not on their own profile’s list (every card there is theirs).

### Mobile Phase DL: 알림, screens slide away on close (2026-12-11)

Status: Done

- [x] Full screens (someone's profile, profile edit, settings, 나의 취향) slide away on close, also when the phone's back closes them (`use-exit-presence.ts`; `.detail-page-out` no longer takes taps). Not yet for the course screen on the phone's back (its own Back and edge swipe already animate).
- [x] 알림: a bell at the top right of the first screen (across from the menu) and on the profile (left of the gear), with a red dot for unread. The screen has 전체 / 팔로우 / 반응 / 댓글 (the sliding segmented control) and 오늘 / 이번 주 / 이전. Likes or saves of one course on one day, and a day's new followers, merge into one row ("A님 외 n명"). A row opens the person (follow) or the course. Rows new since the last visit are tinted while the screen is open.
- [x] Not stored: `/api/me/notifications` reads the last 60 days from follows, course_likes, course_saves and comments (comments on your courses, replies to your comments; not your own actions). `profiles.notifications_seen_at` (applied) marks what was read; opening the screen sets it (POST).
- [x] No popup on sign-in: when the app opens with unread notifications, a tappable "새 알림 n개" pill shows once per visit (sessionStorage). Refreshed every 2 minutes and when the app comes back to the front.
- [x] 설정 > 알림: 팔로우 / 반응 / 댓글 chips (device setting `tripchain:notifyPrefs`); turned-off kinds leave the list and the dot.
- [ ] Later: phone push notifications (ask at a meaningful moment, e.g. after the first publish; iPhone needs the app added to the home screen), "someone you follow posted a course", jump to the exact comment.
- [x] First screen's 탐색 sheet: the 실시간 / 주간 tabs are gone (the row is the live ranking; it goes back to live when the sheet comes down). Peek is at least tall enough for the row's photos to show whole (`--trend-peek` min 76 → 236 px, and `peekPx()`); the row now includes your own courses, so its 1-2-3 match the list's.
- [x] Opening the sheet, the photos flew to the author's round picture on each card (added this phase) instead of the course photo: the card's photo is now marked `data-trip-cover` and both the morph and the course-open zoom look for it.
- [x] 탐색 sheet row: photos only (title and counts gone); peek is a fixed 234 px + strip, ending just under the photos. A tap on the handle at peek now plays the photo morph (measured, drawn, then flown, like a wheel turn).
- [x] 알림 polish: the unread dot is theme blue; 모두 읽음 (text button) clears the tint, as does tapping a row; the tabs and the 설정 chips use category icons (person-plus, heart, speech bubble) instead of ticks.
- [x] Coming back to the first screen, the search box flashed: the tab slid in with a fade, and under a see-through parent its frosted glass (backdrop-filter) had nothing to blur. The first screen now slides in without the fade.
- [x] Sheet → explore: with no tabs in the photo row, the 실시간 / 전체 / 주간 bar used to appear only at the end. It now grows out of the gap under the title (a 72 % wide copy, fading in) and travels to explore's place with the photos. Not yet checked by eye.
- [x] The "새 알림 n개" pill sits in the top bar, between the menu and the bell (no longer over the logo).
- [x] First screen: the menu icon is a size up (22 → 26 px) so it reads the same as the bell across from it.
