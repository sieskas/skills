# Grid template: a phone screen

Copy into the loop's `GRID.md`, fill the scope, strike what does not apply,
then freeze. Bar: 8 on every criterion for every screen and state, no open
defect of severity 3 or 4. IDs in brackets point to `criteria.md`.

## Scope
Screens and states: ...   Tiers: ...   Languages: ...
Phone: 390×844, touch, mobile user agent. Reflow: 320, 360, 430 and landscape.
Mock-up or running application: ...

## Measured criteria (`measure-mobile.mjs` decides)
| id | criterion | 10 | 8 | 5 | 2 |
| --- | --- | --- | --- | --- | --- |
| p1 | sideways scroll [B5, D3, D7] | none from 320 to 430 nor in landscape | none from 320 to 430 | at 320 only | at a common width (360 to 430) |
| p2 | touch targets [A1 to A10] | all 48 px and more, 8 px apart | all 44 px and more; at most 2 secondary ones between 24 and 44; none under 24 | several under 44, or a main action under 44 | one under 24 that is not spaced |
| p3 | text size [B1, B3] | running text 16 px, nothing under 12 | at most 2 labels at 11 px | running text under 14, or several texts under 12 | a key piece of information under 11 |
| p4 | text contrast [C1, C2] | everything passes | at most 2 secondary texts under the threshold | several, one of them useful | a key piece of information unreadable |
| p5 | fields [B9, G1 to G3] | all 16 px, named, with keyboard hint and autocomplete | all 16 px and named; at most 2 without a hint | one field under 16 px or without a label | several |
| p6 | viewport and zoom [B7, D2, D8, D9] | device width, zoom free, safe areas handled on fixed bars, no `100vh` | device width, zoom free | zoom limited between 2× and 5× | zoom blocked, or no viewport meta |
| p7 | layout shift and errors [H3, H10] | CLS under 0.02, no console error | CLS under 0.1, no console error | CLS under 0.25 | CLS 0.25 and more, or an error that breaks the screen |
| p8 | text spacing and names [B6, K1] | nothing clips under WCAG text spacing; every control has a name | at most 1 secondary label clips; every control has a name | several clip, or controls without a name | an action's label clips or is missing |
| p9 | chrome [E1, E3, E5] | fixed bars take 20 % of the height or less; bottom navigation of 3 to 5 | 25 % or less; 3 to 5 | 35 % or less, or 6 destinations | more, or the content is a strip between two bars |

p9's shares are a house anchor: the source gives the principle (content
before chrome), not a number.

## Judged criteria (a person would have to look)
| id | criterion | 10 | 8 | 5 | 2 |
| --- | --- | --- | --- | --- | --- |
| q1 | understood in five seconds on a phone: where am I, what matters now, what do I do | all three without scrolling or reading twice | all three on the first screen, one needs a second look | one of the three needs scrolling or guessing | the screen does not say what it is for |
| q2 | one-hand reach [F1 to F8]: the main action in the lower half or the centre, frequent actions low, a destructive action apart, nothing needed every time in a top corner | the whole main task without leaving the lower two thirds | the main action low; one frequent control high | the main action in the top third, or a destructive action next to a frequent one | the task cannot be done with one hand |
| q3 | hierarchy and finish at phone size: one main thing per screen, rhythm, alignment, type, nothing cramped | at the level of the best paid apps of the category | clean and consistent, two or three details | several things compete, or uneven spacing, or truncated labels | rough |
| q4 | feedback and states [A17, C7, H4, K4]: each tap answers, a destructive action can be undone, loading, empty and error states exist, colour is never alone | all of it | the task is clear; one or two controls without a visible state | a tap without an answer on the main task, or a meaning carried by colour alone | no way to tell what happened |
| q5 | navigation and gestures [A14 to A16, E2 to E8]: where am I, how do I get back, destinations visible, every gesture has a visible alternative | all of it, and back lands where the reader was | all of it, one detail | a destination hidden that is used often, or a gesture without alternative | the reader gets lost |
| q6 | parity with the desktop: the same information and actions, reorganised, not removed | everything is there and better suited to the phone | everything needed for the task is there | one action of the main task is missing | a reduced, read-only copy without saying so |
| q7 | the moment that makes people stop | one clear moment that no comparable app shows this way | one clear moment | pleasant, nothing that stops | nothing |

## Personas
<who uses it on a phone, where, with which hand free; played in turn>

## Could not be tested
<fill per round: reach on a real hand, iOS field zoom, real safe areas, the keyboard over a field, haptics, system font scale, screen readers, speed on a mid-range phone>
