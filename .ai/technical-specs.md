# [SPEC] Technical Specifications

## [DOCS] Internal AI Documentation

Optimized for context injection. Reference files in `.ai/docs/`:

- `architecture.md`: [MAP] Tech stack & Module Map.
- `patterns.md`: [PAT] Coding patterns & UI logic.
- `data-model.md`: [DAT] RTDB schema & Normalization.
- `ux-system.md`: [UX] Tailwind v4 & UxService.
- `list-feature.md`: [FEAT] Gift list complex logic.
- `home-feature.md`: [FEAT] Home page & creation flow.
- `firebase.md`: [FB] Emulators & RTDB Rules.

## [STACK] Core Technologies

- **Framework**: Angular 19+ (Signals, Standalone).
- **Database**: Firebase Realtime Database.
- **Styling**: TailwindCSS v4.
- **Drag & drop**: `@angular/cdk/drag-drop` (20.2.x : pas de 20.3 côté CDK, compatible core 20.3). Liste de dépôt + `cdkDrag` + `cdkDragHandle` déclarés dans le même `ng-template` (`#giftList`) : une vue insérée par `ngTemplateOutlet` résout l'injection depuis son lieu de déclaration, donc un `cdkDrag` dans le modèle ne trouverait pas une liste de dépôt placée autour de l'outlet. Listes de cadeaux reliées par `cdkDropListConnectedTo` (ids `gift-drop-<groupId|__uncategorized__>`), pas `cdkDropListGroup` (même raison). Styles `.cdk-drag-*` dans `src/styles.css`.
- **Réordonnancement optimiste**: `ListService.reorderGifts/reorderGroups` appliquent les positions au flux `watchList` suivi (registre `localPlacers` par id de liste) avant l'appel, et restaurent en cas d'échec. Les événements SSE suivants portent les mêmes valeurs, d'où aucun saut visuel. `POST /api/custom/lists/{id}/reorder` accepte `groupId` facultatif (null = sans catégorie, validé sur la liste) pour déplacer entre catégories dans la même transaction.
- **Icons**: Material Symbols Outlined. Chaque `<span class="material-symbols-outlined">` porte `translate="no"`, sinon la traduction automatique du navigateur traduit le nom de ligature et l'icône s'affiche en texte. La page est déclarée `<html lang="fr">`.

## [RULES] Optimization Rules

- **OPT-01**: Use Markdown tables for state/config.
- **OPT-02**: Use `[TAG]` headers for quick indexing.
- **OPT-03**: Keep descriptions telegraphic and data-dense.
- **OPT-04**: Prefer ID-based rules (e.g., ARCH-01).
