# Recipe: a reports feature

Reports a reader can preview, download, print and receive by e-mail on a
schedule. Built as one engine and many definitions.

## Shape

- **One engine, many definitions.** A report is a definition: its key, its
  title per language, its parameters, the plan that unlocks it, and a
  function from parameters to a document model. Adding a report adds a
  definition, not a page.
- **The server draws the PDF** (PDFBox or equivalent) from the document
  model. The preview on screen shows that same document, so preview and
  download cannot disagree.
- **One page, readable printed in black and white**, with source,
  publication date and licence. What is not published says "not published";
  a report never estimates.
- **Every language is loaded for a report**, because a reader may ask for a
  report in a language other than the interface's.

## The workshop screen

No list page. Opening reports opens the workshop on the first available
report.

```
┌ left pane ───────────────┬ right pane ──────────────────────────────┐
│ search                   │ report title            Download Open Print │
│ report list (plan badge) │ ───────────────────────────────────────── │
│ parameters of the        │                                           │
│ selected report          │        the document, at page scale        │
│ schedule                 │                                           │
└──────────────────────────┴───────────────────────────────────────────┘
```

- Everything that selects or configures lives in the left pane: the
  searchable list, the parameters, the schedule.
- The actions on the document (download, open, print, zoom) sit in a bar
  above the preview, on the right.
- Search finds a report from three letters, with or without accents, with
  the keyboard alone. An empty result says so.
- Parameters change with the report. Shared ones (period, market, language)
  keep their value when the report changes. No parameter is without effect.
- The address bar follows the state; a link reopens the same report with
  the same parameters; Back is coherent.
- The preview updates without a layout jump: its container has the page's
  aspect ratio before the document arrives, and the title never wraps in a
  way that moves it.
- The left pane scrolls on its own when it is taller than the window.
- A locked report shows its plan badge in the list; selecting it opens the
  locked notice and a sample, not an error.
- On a phone the panes stack: parameters, then actions, then the document.

## Scheduling

- A schedule belongs to one definition and one set of parameters, per
  account. Saving twice does not create two.
- The screen says when the next e-mail goes out, in the reader's words.
- Pause and delete exist, name the report they act on, and delete asks
  first.
- The e-mail carries the PDF and an unsubscribe link that works without
  signing in.
- Locally, mail goes to a catcher (Mailpit); the test opens the caught
  message and checks the attachment.

## Tests

- Per definition: the document model for fixed parameters matches a
  snapshot; a plan that lacks it is refused by the server.
- The PDF has one page and contains the source and the date.
- End-to-end: find by search, change a parameter, the address changes,
  download returns a PDF, schedule then receive the e-mail, unsubscribe.
- Layout shift under 0.1 on the workshop at phone, tablet and desktop, in
  each language.

## Grid for a loop on this feature

Finish of the workshop · understood in five seconds · searchable list ·
dynamic parameters · preview equals the PDF · scheduling · the PDF itself ·
plans and privacy · readability · keyboard and names · responsive · speed.
Bar 8 on each.

## Defects that come back

- The action bar wraps to two or three lines at 1024 px in the longer
  languages: design it with the longest labels.
- The preview is taller than a page, or not reachable with the keyboard.
- The preview shifts the layout when the title wraps or the document
  arrives.
- Pause and delete buttons without the report's name in their accessible
  label.
- A round graded before the fixes were deployed.
