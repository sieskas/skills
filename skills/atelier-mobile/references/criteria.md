# Mobile interface quality criteria: thresholds and sources

Research done on 2026-12-07. Raw material for an automated grading grid (a measurement script run in a browser, plus a judge who looks at the screen).

Marks: `[READ]` = source page opened and the figure found in it; `[SUMMARY]` = figure taken from a secondary source; `[NOT READ]` = source not opened or unreadable (reason given). No figure is given from memory.

"Check" column: **S** = measurable by script in a browser; **J** = judgment by eye; **S+J** = the script flags, the judge decides.

Reading notes:
- The Apple HIG pages are rendered in JavaScript. They were read through the JSON feed that the site publishes itself (`https://developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`), which contains the page text. The original page is given as the source.
- The `m3.material.io` pages return only their title without a browser (JavaScript shell). The Material figures therefore come from the Android documentation (`developer.android.com`, `support.google.com`) and from the Material component documentation (`material-components-android` repository), which are Google sources. What could only be read on m3.material.io is listed at the end of the document.
- Units: px = CSS pixel (web); pt = Apple point; dp/sp = density-independent / scaled pixel (Android). No px/pt/dp/mm conversion was read in any source; none should be invented.

---

## 1. Touch targets, gestures

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| A1 | WCAG 2.5.8 Target Size (Minimum), level AA | every pointer target: at least 24 x 24 CSS px. Exceptions: spacing (a 24 px circle centered on the target intersects no other target or circle), equivalent (same function elsewhere on the page, compliant), inline in a sentence, user-agent-controlled control, essential/legal presentation | S (getBoundingClientRect of each interactive element; circle test for targets that are too small) | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | [READ] |
| A2 | WCAG 2.5.5 Target Size (Enhanced), level AAA | at least 44 x 44 CSS px (exceptions: equivalent, inline, user-agent control, essential). A link that forms a sentence on its own outside a block of text does not get the "inline" exception | S | https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html | [READ] |
| A3 | Apple: size of an iOS/iPadOS control | default 44 x 44 pt; minimum 28 x 28 pt. "Spacing between controls matters as much as size" | S (on the web: 44 px as a proxy) | https://developer.apple.com/design/human-interface-guidelines/accessibility | [READ] |
| A4 | Apple: touch area of a button | at least 44 x 44 pt (60 x 60 pt in visionOS). Full-width buttons are easier to tap | S | https://developer.apple.com/design/human-interface-guidelines/buttons | [READ] |
| A5 | Apple: margin around elements | about 12 pt around an element with a background (bezel); about 24 pt around an element without a background | S+J | https://developer.apple.com/design/human-interface-guidelines/accessibility | [READ] |
| A6 | Android/Material: touch target | at least 48 x 48 dp (about 9 mm whatever the screen size); recommended range for touch objects 7 to 10 mm; a 24 dp icon visible with padding up to 48 dp | S | https://support.google.com/accessibility/android/answer/7101858 | [READ] |
| A7 | Android/Material: spacing between targets | at least 8 dp | S | https://support.google.com/accessibility/android/answer/7101858 | [READ] |
| A8 | Google Play Core app quality `Touch_Target_Size` | targets of at least 48 dp, consistent size and position across screen sizes | S | https://developer.android.com/docs/quality-guidelines/core-app-quality | [READ] |
| A9 | Material components: default minimum target | 48 dp (chip: `chipMinTouchTargetSize` = 48dp; slider: thumb 48 dp; icon button: default dimensions allowing 48 dp) | S | https://raw.githubusercontent.com/material-components/material-components-android/master/docs/components/Chip.md (same for `Slider.md`, `IconButton.md`) | [READ] |
| A10 | web.dev: touch target on the web | about 48 CSS px, about 8 px between targets; a 24 px icon can have a 48 px target through padding | S | https://web.dev/articles/accessible-tap-targets | [READ] |
| A11 | NN/g: minimum physical size | 1 cm x 1 cm; main targets larger (example cited: 2 cm x 2 cm); about 2 mm of spacing often recommended, not enough if the target is too small | S (in px depending on density) + J | https://www.nngroup.com/articles/touch-target-size/ | [READ] |
| A12 | Hoober: size by screen zone | about 7 mm in the center of the screen, about 12 mm in the corners; sizes based on 95% of observed taps; the ISO standard of 22 x 22 mm is judged obsolete; sizes in pixels "are not useful" | S+J | https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php | [READ] |
| A13 | W3C 2015 (informative note): minimum size | 9 mm x 9 mm, independent of the screen; some inactive space around targets close to the minimum, not quantified; do not rely on the magnifier | S+J | https://www.w3.org/TR/mobile-accessibility-mapping/ | [READ] |
| A14 | WCAG 2.5.1 Pointer Gestures (level A) | every function that uses a multipoint gesture (pinch) or a path-based gesture (swipe) has a single-pointer alternative without a path (tap). Exceptions: essential gesture (signature), drag and drop (covered by 2.5.7), standard sliders, system gestures | J (the script lists the touch/pointer listeners, the judge checks the alternative) | https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html | [READ] |
| A15 | WCAG 2.5.7 Dragging Movements (level AA) | every function that uses dragging has a single-pointer alternative without dragging. Exceptions: essential drag, browser behavior (scrolling, pull to refresh), CSS `overflow` scrolling | J | https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html | [READ] |
| A16 | Apple: alternatives to gestures | provide an on-screen way to do any gesture (e.g. a button in addition to the swipe to dismiss); a custom gesture is never the only way to do an important action; simple gestures for frequent actions | J | https://developer.apple.com/design/human-interface-guidelines/gestures ; .../accessibility | [READ] |
| A17 | NN/g: touch input | targets larger than for a mouse; undo available; discoverable gestures; reduce keyboard input | J | https://www.nngroup.com/articles/mobile-ux/ | [READ] |
| A18 | Android: accessible alternative to gestures | expose drag/swipe as an accessibility action (`customActions`) | J | https://developer.android.com/guide/topics/ui/accessibility/principles | [READ] |

## 2. Text, typography, zoom

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| B1 | Apple: iOS/iPadOS text size | default 17 pt, minimum 11 pt (macOS 13/10, visionOS 17/12, watchOS 16/12). Thin typeface: aim larger | S (smallest computed font-size of readable text) | https://developer.apple.com/design/human-interface-guidelines/typography ; .../accessibility | [READ] |
| B2 | Apple: Dynamic Type | use the system text styles; allow text to be enlarged by at least 200% (140% on watchOS); limit truncation as the size increases | S (text zoom at 200%, then search for clipped text) + J | https://developer.apple.com/design/human-interface-guidelines/accessibility ; .../typography | [READ] |
| B3 | Material 3 type scale (sp) | Display 57/45/36; Headline 32/28/24; Title 22/16/14; Body 16/14/12; Label 14/12/11 | S (compare the sizes in use with the scale) | https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Typography.md | [READ] |
| B4 | WCAG 1.4.4 Resize Text (AA) | text can be enlarged up to 200% without loss of content or function (except captions and images of text) | S+J | https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html | [READ] |
| B5 | WCAG 1.4.10 Reflow (AA) | vertically scrolling content usable at 320 CSS px wide (equivalent to 1280 px at 400%); horizontally scrolling content 256 px tall; no two-dimensional scrolling. Exceptions: maps, diagrams, video, games, presentations, data tables, toolbars that must stay visible | S (320 px viewport: `scrollWidth <= clientWidth`) | https://www.w3.org/WAI/WCAG22/Understanding/reflow.html | [READ] |
| B6 | WCAG 1.4.12 Text Spacing (AA) | content survives: line height 1.5 x, paragraph spacing 2 x, letter spacing 0.12 x, word spacing 0.16 x the font size | S (inject the CSS, then look for overflows/clipping) | https://www.w3.org/TR/wcag2mobile-22/ (section 1.4.12) | [READ] |
| B7 | Viewport: do not block zoom | no `user-scalable=no` and no low `maximum-scale`. WCAG requires at least 2 x; MDN recommends allowing 5 x; iOS 10+ ignores these settings by default | S (read the viewport meta) | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport | [READ] |
| B8 | Line length | 45 to 75 characters per line (spaces included), for every language | S (block width / average character width) + J | https://developer.android.com/docs/quality-guidelines/core-app-quality (`Line_Length`) | [READ] |
| B9 | Field font size in iOS Safari | 16 px or more; below that (reports: 15 px or less), iOS Safari zooms on the field at focus. No Apple documentation found | S (computed font-size of input/select/textarea) | https://css-tricks.com/?p=339455 ; https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing (seen in search results, pages not opened) | [SUMMARY] |
| B10 | Graphics and text without distortion | text, images and interface elements displayed without visible distortion | J | https://developer.android.com/docs/quality-guidelines/core-app-quality (`Graphic_Quality`) | [READ] |

## 3. Contrast, color, dark theme

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| C1 | WCAG 1.4.3 Contrast (Minimum), AA | normal text 4.5:1; large text 3:1 (large = 18 pt, about 24 px, or 14 pt bold, about 18.5 px). No rounding (4.499 fails). Exceptions: inactive component, decorative, logo | S (computed color vs background) | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html | [READ] |
| C2 | WCAG 1.4.11 Non-text Contrast, AA | 3:1 for interface components (whatever is needed to identify them, selected/focus states) and useful graphical objects. Exempt: inactive, logos, borders redundant with a text | S+J | https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html | [READ] |
| C3 | WCAG AAA (read in the mobile note) | 7:1 normal text, 4.5:1 large text; on mobile, "large text" should count only from about 1.2 x bold or 1.5 x the platform default size | S | https://www.w3.org/TR/mobile-accessibility-mapping/ | [READ] |
| C4 | Apple: minimum contrast by size | up to 17 pt: 4.5:1; 18 pt: 3:1; bold: 3:1. Otherwise provide a high-contrast scheme when "Increase Contrast" is on | S | https://developer.apple.com/design/human-interface-guidelines/accessibility | [READ] |
| C5 | Apple dark mode | at least 4.5:1 between colors; aim for 7:1 for custom colors, especially small text | S (in dark mode) | https://developer.apple.com/design/human-interface-guidelines/dark-mode | [READ] |
| C6 | Google Play `Visual_Contrast` | 3:1 large text and graphics; 4.5:1 small text (under 18 pt, or under 14 pt bold) | S | https://developer.android.com/docs/quality-guidelines/core-app-quality | [READ] |
| C7 | Information never carried by color alone | add shape, text, pattern or haptic feedback | J | https://developer.android.com/guide/topics/ui/accessibility/principles ; https://developer.apple.com/design/human-interface-guidelines/accessibility | [READ] |
| C8 | Light and dark theme | content (including internal web content) supports both themes (Google); no app-specific appearance setting, follow the system setting (Apple); test legibility in both modes, with high contrast | S (`prefers-color-scheme` emulation) + J | https://developer.android.com/docs/quality-guidelines/core-app-quality (`Theme_Support`) ; https://developer.apple.com/design/human-interface-guidelines/dark-mode | [READ] |

## 4. Layout, safe areas, orientation, screen sizes

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| D1 | Apple: safe areas | content and controls stay inside the safe area (outside the status bar, Dynamic Island, bars); only backgrounds/decoration extend beyond it. Respect system margins and guides | S (interactive elements outside `env(safe-area-inset-*)`) + J | https://developer.apple.com/design/human-interface-guidelines/layout | [READ] |
| D2 | Web: `safe-area-inset-*` | values 0 if the screen is rectangular and has no bar; otherwise px > 0; with `viewport-fit=cover`, MDN strongly recommends using `env()` so that nothing is hidden under the notches | S (viewport meta + `env(safe-area-inset-bottom)` on fixed bars) | https://developer.mozilla.org/en-US/docs/Web/CSS/env ; .../meta/name/viewport | [READ] |
| D3 | WCAG 1.3.4 Orientation (AA) | do not restrict to portrait or landscape, except where orientation is essential (check to photograph, piano, slides) | S (rotation 390x844 to 844x390, content still usable) | https://www.w3.org/WAI/WCAG22/Understanding/orientation.html | [READ] |
| D4 | Google Play: orientation and windows | the app fills the window in both orientations (no letterboxing), same functions across states/orientations, fast orientation transitions handled | S+J | https://developer.android.com/docs/quality-guidelines/core-app-quality (`Display_State_Parity`, `Fullscreen_Display`, `Orientation_Transitions`) | [READ] |
| D5 | Android: window size classes (width) | compact < 600 dp; medium 600 to < 840; expanded 840 to < 1200; large 1200 to < 1600; extra-large >= 1600. Height: compact < 480, medium 480 to < 900, expanded >= 900 | S (test 360, 600, 840) | https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes | [READ] |
| D6 | Apple: layout by size classes, not by device or orientation | design for portrait and landscape, resizable windows | J | https://developer.apple.com/design/human-interface-guidelines/layout | [READ] |
| D7 | No horizontal page scrolling | `document.documentElement.scrollWidth <= window.innerWidth` at 320, 360, 390 px | S | https://www.w3.org/WAI/WCAG22/Understanding/reflow.html (320 px threshold) | [READ] |
| D8 | Viewport meta | `width=device-width`; without it the browser uses a virtual viewport (example: 980 px on a 640 px screen) and narrow media queries do not apply | S | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport | [READ] |
| D9 | Screen height: `100vh` | `vh` does not follow the mobile browser bars: `100vh` overflows at the bottom on load. Use `svh` (always fits on screen), `lvh` or `dvh` (follows the bars, with limited updates); the virtual keyboard has no effect by default | S (grep the CSS for `100vh`; measure the overflow) | https://web.dev/blog/viewport-units | [READ] |
| D10 | Virtual keyboard and viewport | `interactive-widget`: `resizes-visual` (default), `resizes-content`, `overlays-content` | S+J | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport | [READ] |
| D11 | Reading hierarchy | the most important elements at the top and on the reading-start side | J | https://developer.apple.com/design/human-interface-guidelines/layout | [READ] |

## 5. Navigation and structural elements

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| E1 | Material: navigation bar | 3 to 5 destinations, icon + label, label on 1 line (`labelMaxLines` = 1 by default); height 64 dp, active indicator 32 dp tall (previously 80 dp) | S (count the destinations; height) | https://raw.githubusercontent.com/material-components/material-components-android/master/docs/components/BottomNavigation.md | [READ] |
| E2 | Apple: tab bar | avoid overflow tabs (a "More" tab in iOS/iPadOS when space runs out); do not disable or hide a tab even if it has no content; bar visible in all sections; labels with the icons; navigation, not actions. User-customizable list: aim for 5 or fewer by default. No fixed number for iPhone in the page read | S (count) + J | https://developer.apple.com/design/human-interface-guidelines/tab-bars | [READ] |
| E3 | NN/g: tabs vs menu | tab bar for few options; beyond about 5 options, hard to keep targets large enough; 4 to 5 options can all stay visible | S (count) | https://www.nngroup.com/articles/mobile-navigation-patterns/ | [READ] |
| E4 | NN/g: hidden navigation (hamburger) | study of 179 participants, 6 sites: navigation use on mobile 57% (hidden) vs 86% (combined); content discoverability down by more than 20%; perceived difficulty 2.6 (hidden) vs 2.1 (visible) out of 7; mobile task time about +15% vs combined | S (visible link to the main sections) + J | https://www.nngroup.com/articles/hamburger-menus/ | [READ] |
| E5 | NN/g: content before interface | keep a high content/chrome ratio; every addition pushes something else below the fold | S (share of the height taken by fixed bars) + J | https://www.nngroup.com/articles/mobile-ux/ | [READ] |
| E6 | NN/g: interruptions and single window | save state continuously, allow resuming; short sessions (about 72 s on average on mobile vs about 150 s on desktop in this study); journey completable without leaving the app, without copy-paste between apps | J | https://www.nngroup.com/articles/mobile-ux/ | [READ] |
| E7 | Google Play: back | the system back button/gesture works everywhere, state preserved | J | https://developer.android.com/docs/quality-guidelines/core-app-quality (`Back_Button_Nav`, `Back_Gesture_Nav`, `State_Preservation`) | [READ] |
| E8 | Apple: shortcut gesture | a shortcut gesture (swipe from the edge) complements the Back button, it does not replace it | J | https://developer.apple.com/design/human-interface-guidelines/gestures | [READ] |
| E9 | Floating action button (FAB) | Material sizes: 56 dp (default), 96 dp (large), 40 dp (small, deprecated); represents the main action of the screen | S (size) + J | https://raw.githubusercontent.com/material-components/material-components-android/master/docs/components/FloatingActionButton.md | [READ] |
| E10 | Apple: badges | reserve for critical information | J | https://developer.apple.com/design/human-interface-guidelines/tab-bars | [READ] |
| E11 | Consistency with the platform | use Material components (Android); consistent experience across all use cases and form factors | J | https://developer.android.com/docs/quality-guidelines/core-app-quality (`Consistent_UX`) | [READ] |

## 6. Thumb and one-handed use

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| F1 | Grip (1,333 observations, 780 with contact) | one hand 49%; one hand holding and the other touching ("cradled") 36%; two hands 15% | context, not measurable | https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php | [READ] |
| F2 | Grip: detail | one hand: right thumb 67%; two hands: 90% in portrait; grip changes sometimes every few seconds | context | https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php | [READ] |
| F3 | Touch (2017 article) | 75% touch with a single thumb; fewer than 50% hold with one hand; 36% "cradled"; 10% hold with one hand and touch with a finger of the other | context | https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php | [READ] |
| F4 | Accuracy by zone | maximum accuracy at the center of the screen, minimum in the corners; the reach area depends on the grip; the author judges the classic thumb sweep diagram to be wrong; no distances given | J | https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php | [READ] |
| F5 | Placement of the main action | frequent actions in the easy thumb zone (bottom/center); rare or passive actions in the hard zone; avoid "close" in a top corner (place it at the bottom); fixed menu at the top or bottom for few links. Secondary article that cites Hoober's studies | S (vertical position of the main CTA) + J | https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users/ | [READ] (secondary reading) |
| F6 | Swipe zone | swipe zones at least 45 px tall and wide; a swipe can start anywhere in a block (figure given without a cited study) | S | https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users/ | [SUMMARY] |
| F7 | Dangerous or unrelated actions | keep them away from other elements to limit the cost of an accidental tap | J | https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php | [READ] |
| F8 | Paired actions | side by side rather than stacked (more margin for error in width); limit the elements on screen to enlarge the targets | S+J | https://www.nngroup.com/articles/touch-target-size/ | [READ] |

## 7. Forms and input

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| G1 | Visible label | one label per field, linked by `for`/`id`; above the field; never the placeholder alone; mark required/optional | S (each input has an associated `label` or `aria-label`; label above) | https://www.nngroup.com/articles/mobile-input-checklist/ ; https://web.dev/articles/payment-and-address-form-best-practices | [READ] |
| G2 | Keyboard type | `type="email"`, `type="tel"`; `inputmode="numeric"` for numbers that are not phone numbers; for a bank card `type="text"` + `inputmode="numeric"` (not `type="number"`) | S | https://web.dev/articles/payment-and-address-form-best-practices | [READ] |
| G3 | `autocomplete` | suitable values: `cc-number`, `cc-name`, `cc-exp`, `cc-csc`, `name`, `given-name`, `family-name`, `address-line1`, `address-line2`, `street-address`; `billing`/`shipping` prefix; stable `name`/`id` | S (identity/address/payment fields without autocomplete) | https://web.dev/articles/payment-and-address-form-best-practices | [READ] |
| G4 | Field visible with the keyboard open | in both orientations; field wide enough for the likely values | S+J | https://www.nngroup.com/articles/mobile-input-checklist/ | [READ] |
| G5 | Less typing | default values, sensors (camera, GPS, voice, contacts), computation from other data (city from postal code), free formats reformatted automatically | J | https://www.nngroup.com/articles/mobile-input-checklist/ | [READ] |
| G6 | Autocorrect | avoid autocorrect for names, addresses, e-mails; accept copy-paste; suggestions from the first letters | S (`autocorrect`/`autocapitalize`/`spellcheck` attributes) + J | https://www.nngroup.com/articles/mobile-input-checklist/ | [READ] |
| G7 | Inline validation | validate on leaving the field (blur) or at the expected length, not before typing is finished; clear the error as soon as the value becomes valid (on each keystroke); positive confirmation; server-side validation remains. Finding: 31% of the e-commerce sites tested have none (32% in the video summary) | S+J | https://baymard.com/blog/inline-form-validation | [READ] |
| G8 | Accessible authentication (WCAG 3.3.8, AA) | no cognitive test (memorizing a password, puzzle) without an alternative: another method, assistance (password manager, copy-paste), object recognition or personal content; do not block pasting; every affected step of 2FA | S (the password field accepts pasting; `autocomplete` present) + J | https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html | [READ] |
| G9 | Focus not obscured (WCAG 2.4.11, AA) | a component that receives focus is not entirely hidden by author-created content (fixed bar, banner); partially visible is enough at this level | S (keyboard focus on each field, then `elementFromPoint`) | https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html | [READ] |
| G10 | Single column and field order | Baymard page on single-column mobile forms: only a promotional banner returned; no figure read | J | https://baymard.com/blog/mobile-form-usability-single-column | [NOT READ] (closed/promotional content) |

## 8. Perceived performance and robustness

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| H1 | Core Web Vitals: LCP | good <= 2.5 s; needs improvement 2.5 to 4.0 s; poor > 4.0 s; 75th percentile of page loads, segmented mobile/desktop | S (PerformanceObserver `largest-contentful-paint`, mobile emulation + throttled network) | https://web.dev/articles/lcp ; https://web.dev/articles/vitals | [READ] |
| H2 | INP | good <= 200 ms; needs improvement 200 to 500 ms; poor > 500 ms; 75th percentile | S (Event Timing) | https://web.dev/articles/inp | [READ] |
| H3 | CLS | good <= 0.1; needs improvement 0.1 to 0.25; poor > 0.25; 75th percentile | S (observe `layout-shift`) | https://web.dev/articles/cls | [READ] |
| H4 | Response times (NN/g) | 0.1 s: feels instantaneous; 1 s: the flow of thought stays intact, show that the system is working beyond that; 10 s: attention limit, progress indicator and ability to interrupt | S (measure tap-to-response) | https://www.nngroup.com/articles/response-times-3-important-limits/ | [READ] |
| H5 | Google Play: startup | progress indicator or other feedback if loading takes more than 2 s | S (time to first useful render) | https://developer.android.com/docs/quality-guidelines/core-app-quality (`App_Startup_Time`) | [READ] |
| H6 | Android vitals: excessive startup | flagged when cold start >= 5 s, warm >= 2 s, hot >= 1.5 s | S (native) | https://developer.android.com/google/play/vitals/launch-time | [READ] |
| H7 | Android vitals: crashes and ANRs | user-perceived crash rate: overall threshold 1.09%, per device model 8%; user-perceived ANR rate: 0.47% overall, 8% per device model; evaluated over 28 days | field data | https://developer.android.com/topic/performance/vitals ; https://developer.android.com/google/play/vitals/anr | [READ] |
| H8 | Smoothness | slow frame > 16 ms; frozen frame > 700 ms; ANR after 5 s without a response to an input event; 60 fps = 16 ms (11 ms at 90, 8 ms at 120 Hz) | S (Long Animation Frames / `requestAnimationFrame`) | https://developer.android.com/google/play/vitals/render ; https://developer.android.com/topic/performance/issues/render | [READ] |
| H9 | Material motion (durations) | short 50/100/150/200 ms; medium 250/300/350/400 ms; long 450/500/550/600 ms; extra long 700/800/900/1000 ms; duration grows with the distance traveled; standard curve cubic-bezier(0.2, 0, 0, 1) | S (computed `transition-duration`, `animation-duration`) | https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md | [READ] |
| H10 | No crash, state kept | no crash or freeze in a journey; resume after sleep/lock | J + S (console errors) | https://developer.android.com/docs/quality-guidelines/core-app-quality (`Stability_ANR`, `Sleep_Resume`, `Lock_Resume`) | [READ] |
| H11 | Variable connection | light pages, fewer round trips; the app is self-sufficient | S (page weight, number of requests) | https://www.nngroup.com/articles/mobile-ux/ | [READ] |
| H12 | Launch thresholds published by Apple | no numeric launch threshold found in the Apple pages opened | - | - | [NOT READ] (nothing read; none should be assumed) |

## 9. Web app on a phone

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| I1 | No hover | `@media (hover: none)`: the primary input cannot hover (or only poorly); no information or action may depend on `:hover` | S (`:hover` rules that reveal content) + J | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover | [READ] |
| I2 | `any-hover` and `pointer: coarse` | definitions not read (page truncated) | - | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover | [NOT READ] |
| I3 | Installable PWA (Chrome) | HTTPS; manifest with `name` or `short_name`, `icons` including 192 px and 512 px, `start_url`, `display` among `fullscreen`/`standalone`/`minimal-ui`/`window-controls-overlay`, `prefer_related_applications` absent or false; engagement: at least one click and 30 s on the page; the page cites no service worker requirement | S (read the manifest; installability errors) | https://web.dev/articles/install-criteria | [READ] |
| I4 | Offline / weak network | not read (web.dev offline guide not opened); only NN/g guideline H11 was read | S (offline emulation, fallback screen) | - | [NOT READ] |
| I5 | App that is only a dressed-up website | Apple 4.2: an app must offer features, content and UI beyond a repackaged website, be "app-like" | J | https://developer.apple.com/app-store/review/guidelines/ | [READ] |
| I6 | Completeness | no dummy text or placeholder content; tested on a device | S (search for "lorem", "TODO", "placeholder") + J | https://developer.apple.com/app-store/review/guidelines/ (2.1) | [READ] |

## 10. Basic accessibility and feedback

| ID | Criterion | Threshold | Check | Source | Mark |
|---|---|---|---|---|---|
| K1 | Accessible name of every control | every interactive element has a label understandable by a screen reader; decorative images are ignored; unique labels within a collection | S (non-empty accessible name, accessibility tree) | https://developer.android.com/guide/topics/ui/accessibility/principles ; https://developer.apple.com/design/human-interface-guidelines/accessibility | [READ] |
| K2 | Google Play: content description | describe every interface element | S | https://developer.android.com/docs/quality-guidelines/core-app-quality (`Content_Description`) | [READ] |
| K3 | Haptic feedback (Apple) | consistent (one pattern = one meaning), complementary to other feedback, short, never essential, can be turned off; do not overuse | J (not measurable in a desktop browser) | https://developer.apple.com/design/human-interface-guidelines/playing-haptics | [READ] |
| K4 | Visible states | pressed, focus, disabled, selected states distinct; 3:1 for a component state (see C2) | S+J | https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html | [READ] |
| K5 | Material state layer opacities (hover, focus, press, disabled) | not read (m3.material.io unreadable) | - | https://m3.material.io | [NOT READ] |

## 11. Existing evaluation grids

| ID | Criterion | Threshold / structure | Check | Source | Mark |
|---|---|---|---|---|---|
| L1 | Nielsen's heuristics (10) | 1 visibility of system status; 2 match between the system and the real world; 3 user control and freedom; 4 consistency and standards; 5 error prevention; 6 recognition rather than recall; 7 flexibility and efficiency of use; 8 aesthetic and minimalist design; 9 help users recognize, diagnose and recover from errors; 10 help and documentation | J | https://www.nngroup.com/articles/ten-usability-heuristics/ | [READ] |
| L2 | NN/g severity scale | 0 not a problem; 1 cosmetic; 2 minor; 3 major; 4 catastrophe (to fix before release). Three factors: frequency, impact, persistence | J | https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/ | [READ] |
| L3 | SUS | 10 statements; points converted from 0-40 to 0-100 by multiplying by 2.5; this is not a percentage; above 68: above average, below: under average; better: percentile rank | user questionnaire, not automatable | https://web.archive.org/web/2022/https://www.usability.gov/how-to-and-tools/methods/system-usability-scale.html (the current page redirects to digital.gov without the content) | [READ] |
| L4 | MARS (Mobile App Rating Scale) | 23 items rated 1 to 5 (1 inadequate, 2 poor, 3 acceptable, 4 good, 5 excellent, or N/A). 4 objective sections: engagement (5 items: entertainment, interest, customization, interactivity, target group), functionality (4: performance, ease of use, navigation, gestural design), aesthetics (3: layout, graphics, visual appeal), information (7), plus 1 subjective quality section (4). Reliability: Cronbach's alpha 0.90; ICC 0.79. Designed for health apps | J (1-5 scale reusable for functionality + aesthetics) | https://www.ebi.ac.uk/europepmc/webservices/rest/PMC4376132/fullTextXML (full text of the article, JMIR mHealth uHealth 2015) | [READ] |
| L5 | Google Play "Core app quality" | identified criteria (`Touch_Target_Size`, `Visual_Contrast`, `Line_Length`, `Theme_Support`, `App_Startup_Time`, `Rendering_Performance`, `Back_*`, `Content_Description`) with an associated test | J + S | https://developer.android.com/docs/quality-guidelines/core-app-quality | [READ] |
| L6 | App Store Review Guidelines (design) | 2.1 completeness: final versions, no placeholder text; 4.2 minimum functionality: beyond a repackaged website; 4.1 no copying of another app; no numeric visual threshold | J | https://developer.apple.com/app-store/review/guidelines/ | [READ] |
| L7 | WCAG applied to mobile | W3C has no separate mobile guidelines: WCAG applies to mobile web, web apps, native and hybrid apps. "WCAG2Mobile": group note, draft of 6 May 2025, 56 A and AA criteria of WCAG 2.2; the 2015 note is presented as the previous resource, for WCAG 2.0 | J | https://www.w3.org/WAI/standards-guidelines/mobile/ ; https://www.w3.org/TR/wcag2mobile-22/ | [READ] |
| L8 | HEART (Happiness, Engagement, Adoption, Retention, Task success) | the Google Research page gives only the abstract (a framework of user-centered metrics + a process linking product goals and metrics); the PDF was downloaded but is unreadable (compressed stream); the 5 categories were not read at the source | production indicators, outside the scope of an automatic evaluator | https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/ | [NOT READ] (PDF unreadable) |

---

## What is measured by script

1. Target size: every visible interactive element >= 24 x 24 px (AA floor, A1); flag < 44 x 44 px (A2-A4); spacing >= 8 px (A7, A10); 24 px circle test for targets that are too small.
2. No horizontal scrolling at 320, 360 and 390 px wide (D7, B5).
3. Viewport meta: `width=device-width`, no `user-scalable=no` and no `maximum-scale` < 2 (D8, B7); if `viewport-fit=cover`, `env(safe-area-inset-*)` on fixed bars (D2).
4. No `100vh` on full-height elements without a `dvh/svh` fallback (D9).
5. Smallest readable text: Apple 11 pt / Material 11-12 sp reference (B1, B3), in practice flag below 12 px; input fields >= 16 px (B9); line length 45-75 characters (B8).
6. Computed contrast: text 4.5:1 (3:1 if large), components and icons 3:1 (C1, C2), in light and dark (C8).
7. 200% text zoom and WCAG text spacing (B4, B6) without clipping or overlap.
8. Number of navigation bar destinations: 3 to 5 (E1, E3); share of the height taken by fixed bars (E5).
9. Forms: label associated with each field, suitable `type`/`inputmode`/`autocomplete` (G1-G3), pasting allowed (G8), focus not obscured by a fixed bar (G9).
10. Performance under throttled mobile emulation: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 (H1-H3); response to a tap <= 0.1 s feels instantaneous, indicator beyond 1 s (H4, H5); frames > 16 ms counted, > 700 ms forbidden (H8).
11. Computed transition durations (H9); console errors and failed requests (H10).
12. Rotation 390x844 to 844x390: content still usable (D3, D4).
13. Accessible name of every control (K1); no placeholder text ("lorem", "TODO") (I6).
14. `:hover` rules that hide content (I1); installable manifest if the app presents itself as a PWA (I3).

## What a judge should look at

1. Is the main action reachable by thumb, at the bottom or center of the screen, and are dangerous actions kept away from the others (F5, F7, F8)?
2. Does the interface leave room for content, with little fixed chrome (E5, E6)?
3. Hierarchy: the essentials at the top and at the start of reading (D11); a single main action per screen (E9).
4. Do gestures have a visible alternative (A14, A15, A16, A18)?
5. Content clipped or overlapped with enlarged text (B2, B4); truncated labels.
6. Nothing is hidden under the notch, the status bar or the bottom bar (D1); landscape orientation remains usable (D3).
7. Color is not the only carrier of information (C7); pressed, focus, disabled and selected states are distinct (K4).
8. Navigation: visible destinations rather than hidden ones (E4), explicit labels, predictable back (E7); no hidden or grayed-out tab (E2).
9. Forms: visible labels, errors close to the field and clear, suitable keyboard, no superfluous input (G1-G7).
10. Consistency with the platform and between screens (E11); no placeholder text or empty screen (I6).
11. Feedback: visible loading state when the wait exceeds about 1 s (H4); cancellation possible (A17).
12. Severity of defects on the NN/g 0 to 4 scale (L2); MARS 1 to 5 scale for functionality and aesthetics when per-dimension scores are wanted (L4).

## Disagreements between sources

| Topic | Values in play | Status of each | Advice for the grid |
|---|---|---|---|
| Target size | 24 px (WCAG 2.5.8); 28 pt min / 44 pt default (Apple); 44 px (WCAG 2.5.5); 48 dp (Material, Google Play); 9 mm (W3C 2015); 7-10 mm (Android); 1 cm (NN/g); 7 mm center / 12 mm corner (Hoober) | 24 px = the only normative minimum (AA, with exceptions). 44 px = AAA, so a recommendation. 28 pt = Apple floor, 44 pt = recommended default size. 48 dp = Material recommendation, but written "at least 48 dp" in the Google Play quality list. 9 mm, 1 cm, 7/12 mm = informative note or research | fail < 24 px; warning < 44 px; good >= 44-48 px |
| Units | CSS px, pt, dp, mm | no conversion read in the sources; Hoober judges pixel sizes irrelevant | measure in CSS px for the web, do not convert |
| Spacing between targets | 8 dp (Android), 8 px (web.dev), 24 px circle (WCAG), about 2 mm (NN/g), 12 pt / 24 pt margin (Apple) | 24 px = the only normative figure; the others are recommendations | script: 24 px circle; judge: 8 px |
| Number of tabs | 3 to 5 (Material); about 5 maximum (NN/g); Apple: no fixed number, "avoid overflow", 5 or fewer for a customizable list | Material = component rule; NN/g = advice; Apple = principle | 3 to 5 passes; 6 and more fails unless a deliberate "More" menu |
| Small text | min 11 pt (Apple); Label Small 11 sp (Material); Safari zoom below 16 px in fields | platform minimums for the first two; browser behavior for the third | body text >= 14-16 px; fields >= 16 px |
| Text zoom | WCAG 200%; Apple 200% "ideally"; MDN 5 x "good practice" | WCAG = normative minimum; Apple and MDN = recommendations | test at 200% |
| Test width | 320 CSS px (WCAG Reflow); compact < 600 dp (Android) | 320 px = normative criterion; 600 dp = size class breakpoint | test 320 in addition to the usual phones |
| Large text contrast | WCAG: 18 pt or 14 pt bold; Apple: 3:1 from 18 pt or bold; W3C mobile note: do not apply 3:1 to sizes close to the platform defaults | aligned on 3:1 with similar definitions | 4.5:1 by default; 3:1 if >= 24 px (or >= 18.5 px bold) |
| Dark mode | Apple: 4.5:1 minimum, aim for 7:1; WCAG: 4.5:1 | 7:1 is an Apple goal, not a minimum | 4.5:1 minimum |
| Share of one-handed grip | 49% (2013); fewer than 50% (2017); 75% touch with a single thumb (2017); 75% of interactions with the thumb (Smashing, citing another author) | different measures (grip vs touching finger); do not mix them | cite 49% for the grip, 75% for the thumb |
| Startup | indicator beyond 2 s (Google Play, quality); excessive cold start >= 5 s (vitals); 1 s / 10 s (NN/g) | 2 s = quality rule; 5 s = "bad behavior" threshold; NN/g = cognitive principles | indicator from 1 s; fail beyond 5 s |
| iOS field zoom | 16 px (most); "15 px or less" (CSS-Tricks) | same fact worded differently; no Apple documentation | >= 16 px |
| Hidden navigation | NN/g: less discoverable (57% vs 86% usage on mobile); Material and Apple: visible bar | consistent; NN/g accepts the menu for browsing sites | visible bar for the main destinations |
| W3C mobile note | 2015 for WCAG 2.0 (9 mm); 2025 draft for WCAG 2.2 (no target figure read in the excerpt) | the 9 mm figure is not carried over by WCAG 2.2 | 24 px normative |

## Sources not opened or unreadable

- `m3.material.io` (foundations, navigation bar, states, grid and margins): only the title is returned (JavaScript shell). Not read: Material grid margins and columns, state layer opacities, text of the m3 "Navigation bar" page (the 3 to 5 rule comes from the component documentation).
- Baymard, article on single-column mobile forms: promotional banner only. The article on inline validation was read.
- HEART PDF (Google Research): downloaded, compressed stream unreadable; only the abstract page was read.
- usability.gov (SUS): redirects to digital.gov without the content; read through a 2022 web.archive.org copy.
- PMC (web page of the MARS article): browser check screen; full text read through Europe PMC.
- MDN `any-hover` / `pointer`: truncated page.
- Apple: no page read gives the Dynamic Type size table by category, nor a launch time threshold.
- web.dev offline guide and Lighthouse audits: not opened.
- CSS-Tricks and West-Wind pages (iOS field zoom): seen only in search results, hence the `[SUMMARY]` mark.
