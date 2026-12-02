---
name: cross-ai-check
description: >-
  Gets a second opinion from other AIs (Gemini, Codex, ChatGPT, another Claude) on an analysis
  you produced: writes a self-contained, very detailed prompt that gives them the same inputs but
  none of your conclusions, then, when the user pastes their answers, compares them point by
  point, verifies every divergence at the source, and lists the corrections and new ideas to bring
  back into the original work. Use when the user says "give me a prompt for Gemini / Codex", "ask
  another AI the same thing", "see if another model reaches the same ideas", "here is Gemini's
  answer", "compare with Codex", "second opinion" (in French: "donne-moi un prompt pour Gemini",
  "demande la même chose à Codex", "voici la réponse de Gemini", "compare avec Codex").
---

# Cross-AI check: same question, other models, verified differences

Works for any research-style deliverable (market study, architecture review, audit). The point is
to find what you missed and what they got wrong, not to vote. Prompt skeleton:
[references/prompt-template.md](references/prompt-template.md).

## Part A: write the prompt

1. **Same inputs, none of your conclusions.** Give the role, the objective, the sources (URLs,
   repository paths and branch), the method and the rules. Leave out your findings, your lists
   (competitors, themes, angles) and your recommendation, or the comparison means nothing.
2. **Mirror your document's structure.** Impose the exact section headings of your own
   deliverable so the answers can be compared section by section.
3. **Carry over the rules that keep answers honest**: never invent; every fact has an opened URL
   or a file path; paraphrase reviews; mark thin evidence; say what could not be verified; a
   self-check list at the end.
4. **One variant per kind of model**:
   - an agent with repository access (Codex or another coding agent run locally in the repo):
     the prompt asks it to read the code itself, read only, on the integration branch;
   - a web-only model (Gemini Deep Research, ChatGPT): add an annex that summarizes what the code
     shows, at product level only. Leave out secrets, production flags, billing internals and
     unconfirmed deductions, and warn the user that the annex is internal information they are
     about to send to a third party.
   - A cloud coding agent may not have the local repositories: tell the user to run it inside the
     repository if code reading matters.
5. **Write down any input asymmetry** (for example, you gave your own subagents a candidate list
   the prompt does not give): it explains some divergences later.
6. Deliver the prompt as a Markdown file in the working folder, with a short "how to compare"
   section at the end marked as not to be pasted.

## Part B: compare the answers

1. **Point-by-point table**: Point | you | model A | model B | verdict. Cover the factual points
   (prices, lists, statuses, counts), the method (sources read, sample sizes, access), the main
   findings and the recommendations.
2. **Verify every divergence yourself** at the source (open the page, run the search, read the
   code). Typical errors seen in practice: prices taken from stale search snippets; an invented
   acquisition that removed a key competitor; "no site blocked" while citing reviews from a site
   that blocks agents; numbers of reviews "read" that are only counts displayed by the site.
   Classify each point: you were right, they were right, or unverifiable.
3. **Credit what they found.** List the corrections to bring back into your deliverable as a
   checklist, and the new ideas with who proposed them.
4. **Compare the recommendations**: one row per model (angle, evidence, weakness), then a short
   synthesis. Different recommendations are often complementary (different moments of the
   customer journey) rather than contradictory.
5. **Ask before applying** the corrections to the original deliverable; then apply them, mark
   which rows come from other models without re-verification, and tick the checklist.
