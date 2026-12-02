# Prompt template for a second-opinion run

Fill the `[brackets]`, delete what does not apply, and keep the headings of the output section
identical to your own deliverable. Everything between `PROMPT` and `END OF PROMPT` is pasted as is.

---

## PROMPT

### Role

You are a senior [product / market / technical] analyst. You work for the product team of
**[company]**, which sells [one-line description of the offer].

Today is [date]. Information must be current at that date; date every price and every review.

### Objective

Produce, in [number] parts, [what the deliverable is for]. The result will be used to decide
[decision]. It must be factual, sourced and honest about its limits.

### Non-negotiable rules

1. **Never invent anything**: no price, review, rating, count, customer name, source or quote.
   If a page does not open or a site blocks you, write it down and move on.
2. **Every fact comes from a page you actually opened**, with its URL. A search-result snippet
   is not a source. For code, cite the file path.
3. **Reviews: paraphrase, do not copy.** One sentence in your own words (25 words max) and the
   link; at most a 6-word fragment in quotation marks.
4. **Read, do not scrape.** Official public feeds are allowed (Apple App Store reviews RSS,
   Hacker News Algolia API).
5. **No fake reviews**, for anyone.
6. **Thin evidence is labelled thin**: fewer than 3 reviews or a single source.
7. **Always separate** what is verified, what is inferred and what you could not verify.
8. **Code, if you have access: read only.** No build, no change, no commit, no push. Read the
   `[integration branch]` branch without switching branches.

### Language and vocabulary

Write in **[language]**. Keep the product's domain terms as the product names them: [list].

### Sources

- Public website: [URL], then follow its navigation (pricing, products, integrations, shop,
  case studies, industries, FAQ). Pricing pages may default to one currency and billing mode:
  switch them and record every combination.
- Help center: [URL], home page only.
- Code (only if you have access): [repositories with paths and roles]. Starting hints, not a
  complete list: [where the enums, plan gates, integrations and reports live].
- Reviews: G2, Capterra, GetApp, SourceForge, Trustpilot, Amazon, App Store, Google Play,
  Reddit, Hacker News, [industry forums or mailing lists]. Aim for 100+ reviews over 3+ sources.

### Method

[Copy the steps of your own analysis here: inventory, competitor identification (6 to 8 direct,
2 to 3 indirect, found by yourself), profiles, prices, feature matrix, review collection,
weighting (1 star 1.0 ... 5 stars 0.2, unrated 0.6, older than 18 months half), three lists
(hate / missing / unsolved), fix plan (5 to 8 items, size S/M/L, evidence), 2x2 map, three
positioning angles in the format "For {who} who {pain}, {product} {does this instead}. Evidence:
{theme}, {n} reviews across {n} sources", and a recommendation.]

### Expected output

One Markdown document, in this exact order and with these exact headings:

```
[Copy your own deliverable's headings here]
```

Each section starts with a sentence that gives its conclusion with a number. Use tables for
comparisons, one row per item, units and currencies in the headers. End with "What I could not
verify".

### Before answering, check

- [ ] Every price has a currency, a period and a URL.
- [ ] Every complaint has a review count, a source count and at least one link.
- [ ] Thin themes are marked thin.
- [ ] No quotation longer than 6 words; nothing invented.
- [ ] Sections and headings are exactly the ones requested.

## END OF PROMPT

---

## Annex A: what the code shows (web-only models only)

[Product-level facts from the code: modules and their state, plan gating, devices supported,
integrations and their state. No secrets, no production flags, no billing internals, no
unconfirmed deductions.]

---

## How to compare (for you, do not paste)

| Point | Question to ask |
| --- | --- |
| Lists (competitors, themes) | Same names? Who found one the others missed? |
| Prices | Same amounts? Is a difference a currency, a billing mode or a stale snippet? |
| Gaps found | Same contradictions spotted? |
| Top complaints | Same themes on top? With how many reviews each? |
| Recommendation | Same angle? If not, which one has the better evidence? |
| Honesty | Who reports blocked sites and thin themes? Who cites reviews without links? |
