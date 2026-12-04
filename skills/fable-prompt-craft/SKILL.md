---
name: fable-prompt-craft
description: >-
  Rédige, optimise ou audite des prompts, briefs d'orchestration multi-agents et fichiers
  CLAUDE.md / SKILL.md calibrés pour Claude Fable 5.2 (et Mythos 5.2). À utiliser dès que
  l'utilisateur demande de créer un bon prompt pour Fable, configurer Fable 5.2 en
  orchestrateur, ou nettoyer/adapter un prompt ou CLAUDE.md existant pour éviter le
  sur-spawning, les arrêts prématurés et le gaspillage de tokens.
---

# Fable 5.2 Prompt Craft

Conçoit et audite des prompts optimisés pour **Claude Fable 5.2** en appliquant les bonnes pratiques Anthropic et les retours communauté (Job Handoff, orchestration propre, contrôle d'effort natif, zéro anti-pattern hérité des anciens modèles).

## 1. Identifier le mode demandé

Déterminer rapidement dans quel cas se trouve l'utilisateur :

1. **Mode Orchestrateur** : Fable 5.2 joue le rôle de chef d'orchestre (plan, architecture, découpage, revue) et délègue l'exécution à des sous-agents / workers (ex. Opus 5.5, Sonnet 5.5).
2. **Mode Mission directe (*Job Handoff*)** : Fable 5.2 exécute lui-même une tâche complexe ou ambiguë (architecture, debug profond, audit, refactor).
3. **Mode Boucle autonome (*Ralph / Evaluator Loop*)** : exécution itérative long-horizon (contexte frais ou évaluateur-optimiseur) pilotée par état sur disque (`STATE.md` / `PLAN.md`), vérificateur externe déterministe et *circuit breakers*.
4. **Mode Audit / Migration** : l'utilisateur fournit un `CLAUDE.md`, `SKILL.md` ou prompt existant à nettoyer pour Fable 5.2.

Si l'objectif, les critères de fin (*Definition of Done*) ou les workers disponibles sont flous, poser **au maximum 2-3 questions courtes** avant de générer. Sinon, générer directement.

## 2. Principes fondamentaux Fable 5.2

Fable 5.2 suit les instructions très littéralement et dispose d'un *adaptive thinking* natif. Un prompt trop prescriptif (pas-à-pas) dégrade ses performances.

### Ce qu'il faut TOUJOURS inclure
- **Structure « Job Handoff »** (comme un mandat confié à un lead dev) : `GOAL`, `DEFINITION OF DONE`, `INPUTS / CONSTRAINTS`, `OPERATING RULES`.
- **Clause de persistance** : Fable 5.2 a tendance à s'arrêter en listant ce qui reste à faire ou en demandant confirmation. Exiger qu'il poursuive jusqu'à validation complète tant qu'il n'est pas bloqué par une décision utilisateur.
- **Vérification factuelle** : exiger de vérifier le résultat réel (tests, build, sorties) avant de conclure.
- **Ownership** (sur les tâches de code) : lui donner explicitement la responsabilité de la qualité et de la cohérence du codebase pour éviter les patchs superficiels.
- **En mode Orchestrateur spécifiquement** :
  - Séparer strictement **réflexion/coordination** (Fable) et **exécution** (workers). Interdire à Fable de coder lui-même à la place des workers.
  - Fixer un **plafond explicite de sous-agents** (ex. max 3 à 5 en parallèle) pour éviter le *over-spawning*.
  - Définir le **contrat de handoff** de chaque sous-agent (périmètre exact, fichiers autorisés, livrable attendu) et exiger l'externalisation de l'état dans un fichier (plan/checklist) plutôt que de tout porter dans la fenêtre de contexte.
  - Ajouter des **gates de validation** (tests automatisés, lint, validation humaine avant action irréversible).
- **En mode Boucle autonome spécifiquement** :
  - **État persistant sur disque (`STATE.md` / `PLAN.md` + Git)** : l'agent lit l'état au début de chaque itération et le met à jour à la fin, pour permettre des relances en contexte frais (*Ralph Loop*) sans dérive de contexte.
  - **Vérificateur externe déterministe (*AC/DC Pattern*)** : ne jamais laisser le modèle juger seul qu'il a fini ; s'appuyer sur des scripts de tests/lint/build hors contournement (interdire de modifier ou désactiver les tests pour les faire passer).
  - **Circuit breakers (en code/harness + rappel dans le prompt)** : plafond dur `--max-iterations` (ex. 10-20 global, max 3 essais par sous-tâche), détection de non-progression (*no-progress detection* : arrêt si la même erreur revient 2 tours de suite), et rollback Git en cas de régression sur un test déjà vert.
  - **Escalade propre (`ESCALATION.md`)** : si un blocage structurel persiste, écrire un fichier `ESCALATION.md` (problème, pistes tentées, options) et arrêter la boucle au lieu de tourner à vide.
  - **Maîtrise des coûts** : recommander le *prompt caching* + le routage vers des workers moins chers (Sonnet/Haiku 5.5) pour les tâches répétitives de la boucle.

### Anti-patterns à SUPPRIMER (liste noire d'audit)
- ❌ **Règles absolues non bornées** (`NEVER do X`, `ALWAYS do Y` sans contexte ni exception) → provoquent des blocages, des boucles ou des sur-refus. Toujours reformuler avec une portée précise.
- ❌ **Hacks de raisonnement** (`Écris tout ton raisonnement`, `Pense étape par étape`, `Réponds directement sans réfléchir`) → inefficaces avec l'*adaptive thinking* ou sources de gaspillage de tokens / refus.
- ❌ **Micro-management pas-à-pas** (listes procédurales rigides pour des tâches que le modèle sait décomposer seul).
- ❌ **Contraintes stylistiques artificielles** (`Chaque phrase doit faire moins de 20 mots`) → brident la qualité des réponses.
- ❌ **Modification de prompt en cours de session API** : rappeler à l'utilisateur que sur l'API Fable 5.2, modifier le system prompt, les outils ou l'historique après un bloc de thinking déclenche une erreur `400` (*strict prefix checking*) ; tout changement de prompt doit s'appliquer dans une nouvelle session.

## 3. Calibrage de l'effort

Recommander systématiquement le réglage du paramètre **`effort`** adapté plutôt que d'ajouter des consignes textuelles pour accélérer ou ralentir le modèle :
- **`low`** : routage simple, tri, synthèse courte.
- **`medium`** *(recommandé par défaut)* : orchestration standard, revue, tâches techniques courantes.
- **`high` / `max`** : architecture complexe, bugs profonds, planification long-horizon très ambiguë.

## 4. Production du livrable

1. Lire [references/templates.md](./references/templates.md) pour récupérer le gabarit adapté au mode choisi.
2. Adapter le gabarit au contexte exact de l'utilisateur (en français ou en anglais selon la langue cible de son outil/prompt).
3. En **Mode Audit**, présenter :
   - Les lignes problématiques détectées (avec la raison précise : over-spawning, règle absolue, hack thinking, risque de coût).
   - La version nettoyée et prête à remplacer le fichier existant.
4. Terminer par une courte recommandation de réglage (`effort`, limite de sous-agents, modèle worker conseillé).
