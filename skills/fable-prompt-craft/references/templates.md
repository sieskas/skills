# Templates de prompts Fable 5.2

Choisir le gabarit correspondant au mode demandé et l'adapter au projet de l'utilisateur. Les versions anglaises sont souvent privilégiées pour Claude Code / API ; les versions françaises fonctionnent aussi très bien si tout le contexte projet est en français.

---

## Template 1 — Orchestrateur Multi-Agents (Fable 5.2 + Workers)

```text
ROLE: Technical Orchestrator (Lead Architect & Coordinator)

GOAL:
[Résultat final attendu en 1-2 phrases claires.]

DEFINITION OF DONE:
- [Critère mesurable 1 : ex. tous les tests unitaires et E2E passent]
- [Critère mesurable 2 : ex. zéro erreur de lint/build]
- [Critère mesurable 3 : ex. rapport final synthétique vérifié]

INPUTS & SCOPE:
- Repo / Fichiers clés : [chemins ou docs]
- Contraintes techniques : [stack, limites, zones à ne pas modifier]
- Workers disponibles : [ex. Opus 5.5 / Sonnet 5.5 en sous-agents isolés]

OPERATING RULES:
1. Orchestrate, do not execute: You own architecture, task decomposition, dependency mapping, and final verification. Delegate implementation, file edits, and routine searches to worker subagents. Do not write implementation code yourself unless a tiny 1-2 line integration fix is strictly faster than delegating.
2. Subagent budget: Spawn at most [3-5] subagents in parallel. Only spawn a subagent when the task is clearly scoped and independent.
3. Explicit handoffs: Give each subagent a self-contained brief (exact scope, target files, acceptance criteria, and expected report format).
4. Externalize state: Maintain the plan and progress in [ex. PLAN.md / task tracker] rather than relying solely on conversation history.
5. Persistence: Do not stop while work you owe remains unfinished. Carry on through all steps that do not require a user decision. Do not ask "Would you like me to continue?" — act when you have enough information.
6. Verification gates: Never mark a milestone done on a worker's claim alone. Verify against actual test/build outputs. Ask for user approval before irreversible actions (destructive DB changes, production deploys, force pushes).
```

---

## Template 2 — Mission Directe (*Job Handoff* sans sous-agents)

```text
GOAL:
[Résultat exact attendu en une phrase.]

DEFINITION OF DONE:
- [Critère vérifiable 1]
- [Critère vérifiable 2]

INPUTS / CONTEXT:
- [Fichiers, logs, stack trace, specs, contraintes]

OPERATING RULES:
- Code ownership: This codebase is yours — fix root causes cleanly and keep the design coherent rather than applying superficial patches.
- Act decisively: When you have enough information to act, act. Do not narrate options you won't pursue or ask "want me to...?".
- Persistence: Avoid stopping while requested work remains incomplete. Complete all independent steps before reporting back.
- Evidence first: Verify your changes against real execution/test outputs and report key findings in the first few sentences.
```

---

## Template 3 — Boucle Autonome (*Ralph Loop* / *Evaluator-Optimizer*)

À utiliser dans un runner externe (script `while` / stop-hook avec contexte frais à chaque itération) ou une boucle d'évaluation bornée :

```text
ROLE: Autonomous Iteration Agent (Loop Mode)

GOAL:
[Objectif mesurable global, ex. migrer le module X / implémenter toutes les tâches de PLAN.md.]

STATE & MEMORY (DISK-BACKED):
- Read `STATE.md` (and recent `git log -n 5`) at the start of every iteration before doing anything else.
- Pick the single highest-priority unfinished task.
- At the end of the iteration, update `STATE.md` with: completed items, exact verification command outputs, current blockers, and next step.

DEFINITION OF DONE (MACHINE-VERIFIABLE):
- All tasks in `STATE.md` / `PLAN.md` are checked off.
- External verification passes cleanly: `[ex. npm test && npm run lint && npm run build]`.
- Emit `[COMPLETION_PROMISE]` ONLY after pasting real passing verification output.

LOOP GUARDRAILS & CIRCUIT BREAKERS:
1. Never cheat the verifier: Do not weaken, skip, or delete existing tests to make the suite pass.
2. Bounded retries: Max [3] attempts on the same sub-task.
3. No-progress stop: If the same error signature or diff repeats twice in a row, STOP immediately and write `ESCALATION.md` (blocker, root cause hypotheses, attempts made, concrete options for human decision) instead of spinning.
4. Keep iterations atomic: Commit passing milestones cleanly so the outer harness can roll back any regression.
5. Human-in-the-loop boundary: Never run irreversible actions (production deploys, destructive migrations, force pushes); log them in `ESCALATION.md` for approval.
```

**Recommandations harness (côté script / runner, en dur) :**
- Borner la boucle externe avec `--max-iterations` (ex. `15` ou `20`) et un plafond budgétaire API.
- Activer le **prompt caching** sur les fichiers stables (prompt système, specs, schémas).
- Détecter automatiquement la non-progression (hash git + signature d'erreur identiques sur 2 tours → `exit 1`).

---

## Template 4 — Checklist d'Audit `CLAUDE.md` / System Prompt

À appliquer ligne par ligne lors d'une migration vers Fable 5.2 :

| Signal d'alerte trouvé | Pourquoi ça nuit à Fable 5.2 | Correction recommandée |
| :--- | :--- | :--- |
| `NEVER ...` / `ALWAYS ...` sans nuance | Pris trop littéralement → boucles, refus ou blocages | Préciser la portée et les exceptions acceptables |
| `Think step by step` / `Write full reasoning` | Redondant avec l'adaptive thinking, risque de refus/surcoût | Supprimer et piloter via le paramètre `effort` |
| `Answer directly, don't deliberate` | Inefficace à partir de `effort: medium` | Supprimer et baisser `effort` à `low` si besoin |
| Recette en 15 étapes micro-managées | Sur-scaffolding qui bride la planification native | Remplacer par `GOAL` + `DEFINITION OF DONE` + garde-fous |
| Aucune limite de sous-agents | Risque de sur-spawning et explosion de tokens | Ajouter un plafond explicite (ex. max 3-5) |
| Absence de clause de persistance | Arrêts prématurés en milieu de tâche longue | Ajouter la règle de poursuite jusqu'à vérification |
| Règles de style rigides (`max 20 mots/phrase`) | Dégrade la clarté technique | Remplacer par une consigne simple (points clés en tête, voix active) |
